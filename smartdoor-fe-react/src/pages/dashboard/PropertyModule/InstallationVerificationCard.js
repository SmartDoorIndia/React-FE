/** @format */

import { useCallback, useEffect, useState } from "react";
import { Alert, Badge, Col, Form, Modal, Row } from "react-bootstrap";
import Buttons from "../../../shared/Buttons/Buttons";
import Text from "../../../shared/Text/Text";
import MapComponent from "../../../shared/Map/MapComponent";
import { formateDateTime, showErrorToast } from "../../../common/helpers/Utils";
import {
   getInstallationVerification,
   reviewInstallationVerification,
} from "../../../common/redux/actions";

// A pin moved further than this from the device's own GPS fix is flagged for Ops.
const PIN_DISTANCE_WARNING_METERS = 50;
const REJECT_REASON_MAX_LENGTH = 500;

const STATUS_BADGE_VARIANT = {
   PENDING: "warning",
   APPROVED: "success",
   REJECTED: "danger",
};

const formatCoordinate = (value) =>
   value === null || value === undefined ? "-" : Number(value).toFixed(6);

const formatMeters = (value) => {
   if (value === null || value === undefined) return "-";
   const meters = Number(value);
   return meters >= 1000 ? `${(meters / 1000).toFixed(2)} km` : `${Math.round(meters)} m`;
};

/**
 * Installation verification submitted by the installation executive (GPS pin + building photo),
 * with Approve / Reject for Ops while it is PENDING.
 *
 * props:
 *  - propertyId
 *  - canReview: whether the logged-in admin may approve / reject
 *  - showEmptyNote: show a "No installation verification" note instead of nothing when there is none
 *  - onReviewed: called after a successful review (e.g. to reload the property details)
 */
const InstallationVerificationCard = ({ propertyId, canReview, showEmptyNote, onReviewed }) => {
   const [verification, setVerification] = useState(null);
   const [loading, setLoading] = useState(true);
   const [saving, setSaving] = useState(false);
   const [showPhoto, setShowPhoto] = useState(false);
   const [showRejectModal, setShowRejectModal] = useState(false);
   const [rejectReason, setRejectReason] = useState("");

   const fetchVerification = useCallback(async () => {
      if (!propertyId) return;
      setLoading(true);
      try {
         const response = await getInstallationVerification({ propertyId });
         if (response?.status === 200) {
            setVerification(response?.data?.resourceData || null);
         } else {
            setVerification(null);
         }
      } finally {
         setLoading(false);
      }
   }, [propertyId]);

   useEffect(() => {
      fetchVerification();
   }, [fetchVerification]);

   const submitReview = async (status, reason) => {
      if (!verification?.id || saving) return;
      setSaving(true);
      try {
         const response = await reviewInstallationVerification({
            id: verification.id,
            status,
            rejectReason: reason,
         });
         if (response?.data && response.status === 200) {
            setShowRejectModal(false);
            setRejectReason("");
            await fetchVerification();
            onReviewed && onReviewed();
         }
      } finally {
         setSaving(false);
      }
   };

   const handleReject = () => {
      const reason = rejectReason.trim();
      if (!reason) {
         showErrorToast("Please enter a reason for rejecting.");
         return;
      }
      submitReview("REJECTED", reason);
   };

   if (loading && !verification) return null;

   if (!verification) {
      return showEmptyNote ? (
         <div className="bg-white rounded px-3 py-3 border mb-3">
            <Text
               size="medium"
               fontWeight="bold"
               color="secondryColor"
               text="Installation Verification"
            />
            <div>
               <Text
                  size="Small"
                  color="TaupeGrey"
                  text="No installation verification submitted for this property."
               />
            </div>
         </div>
      ) : null;
   }

   const {
      status,
      latitude,
      longitude,
      gpsAccuracy,
      pinDistanceMeters,
      isMockLocation,
      buildingImageUrl,
      rejectReason: savedRejectReason,
      submittedByName,
      submittedByMobile,
      submittedAt,
      reviewedByName,
      reviewedAt,
   } = verification;
   const isPending = status === "PENDING";
   const pinMovedFar =
      pinDistanceMeters !== null &&
      pinDistanceMeters !== undefined &&
      Number(pinDistanceMeters) > PIN_DISTANCE_WARNING_METERS;
   const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;

   return (
      <div className="bg-white rounded px-3 py-3 border mb-3">
         <div className="d-flex justify-content-between align-items-center mb-2">
            <Text
               size="medium"
               fontWeight="bold"
               color="secondryColor"
               text="Installation Verification"
            />
            <Badge variant={STATUS_BADGE_VARIANT[status] || "secondary"} className="px-2 py-1">
               {status}
            </Badge>
         </div>

         {isMockLocation ? (
            <Alert variant="danger" className="py-2">
               Mock location detected: the installer's device reported a simulated GPS location.
            </Alert>
         ) : null}

         <Row>
            <Col md={5} className="mb-3">
               <div style={{ height: "200px", overflow: "hidden" }}>
                  <MapComponent p_lat={latitude} p_lng={longitude} height="200px" />
               </div>
               <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" className="Small">
                  Open in Google Maps
               </a>
            </Col>

            <Col md={4} className="mb-3">
               <table className="w-100">
                  <tbody>
                     <tr className="bg-white">
                        <td className="pl-0 py-1">
                           <Text size="xSmall" fontWeight="fw500" color="TaupeGrey" text="Latitude" />
                           <div>
                              <Text
                                 size="Small"
                                 fontWeight="semibold"
                                 color="secondryColor"
                                 text={formatCoordinate(latitude)}
                              />
                           </div>
                        </td>
                        <td className="py-1">
                           <Text size="xSmall" fontWeight="fw500" color="TaupeGrey" text="Longitude" />
                           <div>
                              <Text
                                 size="Small"
                                 fontWeight="semibold"
                                 color="secondryColor"
                                 text={formatCoordinate(longitude)}
                              />
                           </div>
                        </td>
                     </tr>
                     <tr className="bg-white">
                        <td className="pl-0 py-1" colSpan={2}>
                           <Text size="xSmall" fontWeight="fw500" color="TaupeGrey" text="GPS Accuracy" />
                           <div>
                              <Text
                                 size="Small"
                                 fontWeight="semibold"
                                 color="secondryColor"
                                 text={
                                    gpsAccuracy === null || gpsAccuracy === undefined
                                       ? "-"
                                       : `±${Math.round(Number(gpsAccuracy))} m`
                                 }
                              />
                           </div>
                        </td>
                     </tr>
                     <tr className="bg-white">
                        <td className="pl-0 py-1" colSpan={2}>
                           {pinDistanceMeters === null || pinDistanceMeters === undefined ? (
                              <Text size="Small" color="TaupeGrey" text="Device GPS not available" />
                           ) : (
                              <span
                                 className={`Small ${pinMovedFar ? "text-danger font-weight-bold" : ""}`}>
                                 Pin moved {formatMeters(pinDistanceMeters)} from device GPS
                              </span>
                           )}
                        </td>
                     </tr>
                     <tr className="bg-white">
                        <td className="pl-0 py-1" colSpan={2}>
                           <Text size="xSmall" fontWeight="fw500" color="TaupeGrey" text="Submitted By" />
                           <div>
                              <Text
                                 size="Small"
                                 fontWeight="semibold"
                                 color="secondryColor"
                                 text={`${submittedByName || "-"}${
                                    submittedByMobile ? ` (${submittedByMobile})` : ""
                                 }`}
                              />
                           </div>
                           <Text
                              size="xSmall"
                              color="TaupeGrey"
                              text={formateDateTime(submittedAt) || "-"}
                           />
                        </td>
                     </tr>
                     {!isPending ? (
                        <tr className="bg-white">
                           <td className="pl-0 py-1" colSpan={2}>
                              <Text size="xSmall" fontWeight="fw500" color="TaupeGrey" text="Reviewed By" />
                              <div>
                                 <Text
                                    size="Small"
                                    fontWeight="semibold"
                                    color="secondryColor"
                                    text={reviewedByName || "-"}
                                 />
                              </div>
                              <Text
                                 size="xSmall"
                                 color="TaupeGrey"
                                 text={formateDateTime(reviewedAt) || "-"}
                              />
                           </td>
                        </tr>
                     ) : null}
                  </tbody>
               </table>
            </Col>

            <Col md={3} className="mb-3">
               <Text size="xSmall" fontWeight="fw500" color="TaupeGrey" text="Building Photo" />
               {status === "REJECTED" ? (
                  // A rejected photo is removed (buildingImageUrl is null), so show why instead of an image.
                  <div className="mt-1">
                     <span className="Small text-danger font-weight-bold d-block">Photo rejected</span>
                     <Text size="xSmall" fontWeight="fw500" color="TaupeGrey" text="Reason" />
                     <div>
                        <Text
                           size="Small"
                           fontWeight="semibold"
                           color="secondryColor"
                           text={savedRejectReason || "-"}
                        />
                     </div>
                  </div>
               ) : buildingImageUrl ? (
                  <img
                     src={buildingImageUrl}
                     alt="Building exterior"
                     title="Click to view full size"
                     onClick={() => setShowPhoto(true)}
                     style={{
                        width: "100%",
                        height: "170px",
                        objectFit: "cover",
                        borderRadius: "5px",
                        cursor: "pointer",
                        display: "block",
                     }}
                  />
               ) : (
                  <div>
                     <Text size="Small" color="TaupeGrey" text="No photo" />
                  </div>
               )}
            </Col>
         </Row>

         {isPending && canReview ? (
            <div className="d-flex justify-content-end">
               <Buttons
                  name="Reject"
                  varient="primary"
                  size="xSmall"
                  color="white"
                  className="bg-danger mr-3"
                  disabled={saving}
                  onClick={() => {
                     setRejectReason("");
                     setShowRejectModal(true);
                  }}
               />
               <Buttons
                  name={saving ? "Saving..." : "Approve"}
                  varient="primary"
                  size="xSmall"
                  color="white"
                  disabled={saving}
                  onClick={() => submitReview("APPROVED")}
               />
            </div>
         ) : null}

         <Modal
            show={showPhoto && !!buildingImageUrl}
            onHide={() => setShowPhoto(false)}
            centered
            size="lg">
            <Modal.Header closeButton>
               <Modal.Title as="h6">Building Photo</Modal.Title>
            </Modal.Header>
            <Modal.Body className="text-center">
               <img
                  src={buildingImageUrl}
                  alt="Building exterior"
                  style={{ maxWidth: "100%", maxHeight: "75vh" }}
               />
               <div className="mt-2">
                  <a href={buildingImageUrl} target="_blank" rel="noopener noreferrer">
                     Open original
                  </a>
               </div>
            </Modal.Body>
         </Modal>

         <Modal
            show={showRejectModal}
            onHide={() => !saving && setShowRejectModal(false)}
            centered
            style={{ backgroundImage: "unset" }}>
            <Modal.Body>
               <div>
                  <Text
                     size="regular"
                     fontWeight="bold"
                     color="secondryColor"
                     className="text-center"
                     text="Reject Installation Verification"
                  />
                  <Form.Control
                     as="textarea"
                     rows={3}
                     className="mt-3"
                     placeholder="Reason for rejecting (required)"
                     maxLength={REJECT_REASON_MAX_LENGTH}
                     value={rejectReason}
                     onChange={(e) => setRejectReason(e.target.value)}
                  />
                  <div className="text-center mt-4 mb-3">
                     <Buttons
                        name="Cancel"
                        varient="disable"
                        type="button"
                        size="xSmall"
                        color="black"
                        className="mr-3"
                        disabled={saving}
                        onClick={() => setShowRejectModal(false)}
                     />
                     <Buttons
                        name={saving ? "Saving..." : "Reject"}
                        varient="primary"
                        type="button"
                        size="xSmall"
                        color="white"
                        className="bg-danger"
                        disabled={saving || !rejectReason.trim()}
                        onClick={handleReject}
                     />
                  </div>
               </div>
            </Modal.Body>
         </Modal>
      </div>
   );
};

export default InstallationVerificationCard;

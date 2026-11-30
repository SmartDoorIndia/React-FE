/** @format */

import React, { useEffect, useState } from "react";
import { Form, Modal, Spinner } from "react-bootstrap";
import { showErrorToast, showSuccessToast } from "../../../common/helpers/Utils";
import { detachSim } from "../../../common/redux/actions";
import Text from "../../../shared/Text/Text";
import Buttons from "../../../shared/Buttons/Buttons";
import "./SimModals.scss";

// DetachSimRequest.remarks limit in smartlockservice
const MAX_REMARKS_LENGTH = 400;

/**
 * Takes a SIM out of its camera so it becomes Ready to use again. Works for deleted and
 * uninstalled cameras too, which is how SIMs left in them are freed.
 * sim: { simCardId, iccid, simProvider, cameraDeviceId, uuId, cameraType } - null keeps the modal closed.
 */
const DetachSimModal = ({ sim, onHide, onDetached }) => {
   const [remarks, setRemarks] = useState("");
   const [saving, setSaving] = useState(false);

   useEffect(() => {
      setRemarks("");
   }, [sim]);

   const handleClose = () => {
      if (!saving) onHide();
   };

   const handleDetach = async () => {
      setSaving(true);
      const response = await detachSim({
         simCardId: sim.simCardId,
         // the camera this screen showed the SIM in; the backend refuses if the SIM moved in the meantime
         cameraDeviceId: sim.cameraDeviceId,
         remarks: remarks.trim() || null,
      });
      setSaving(false);
      if (response?.status === 200) {
         showSuccessToast("SIM detached successfully, it is now Ready to use");
         onDetached();
      } else {
         showErrorToast(response?.data?.message || "Could not detach the SIM, please try again.");
      }
   };

   return (
      <Modal show={Boolean(sim)} onHide={handleClose} centered backdrop="static">
         <Modal.Header closeButton={!saving}>
            <Modal.Title style={{ fontSize: "18px", fontWeight: 600 }}>Detach SIM</Modal.Title>
         </Modal.Header>
         <Modal.Body>
            {sim ? (
               <>
                  <div className="simCameraInfo">
                     <div>
                        <span className="simInfoLabel">SIM</span>
                        {`${sim.iccid || "-"}${sim.simProvider ? ` (${sim.simProvider})` : ""}`}
                     </div>
                     <div>
                        <span className="simInfoLabel">Camera</span>
                        {`#${sim.cameraDeviceId} (${sim.uuId || "-"})${sim.cameraType ? ` - ${sim.cameraType}` : ""}`}
                     </div>
                  </div>

                  <Form.Label className="simModalLabel">Remarks (optional)</Form.Label>
                  <Form.Control
                     as="textarea"
                     rows={2}
                     maxLength={MAX_REMARKS_LENGTH}
                     value={remarks}
                     disabled={saving}
                     placeholder="e.g. Camera deleted"
                     onChange={(e) => setRemarks(e.target.value)}
                  />
                  <Text
                     size="xSmall"
                     color="secondryColor"
                     className="d-block mt-2"
                     text={`The SIM will be taken out of camera #${sim.cameraDeviceId} and become Ready to use.`}
                  />

                  <div className="d-flex justify-content-end mt-4">
                     <Buttons
                        name="Cancel"
                        varient="secondary"
                        size="Small"
                        color="black"
                        type="button"
                        className="mr-2"
                        disabled={saving}
                        onClick={handleClose}
                     />
                     <Buttons
                        name={
                           saving ? (
                              <>
                                 <Spinner animation="border" size="sm" className="mr-2" />
                                 Detaching...
                              </>
                           ) : (
                              "Detach SIM"
                           )
                        }
                        varient="primary"
                        size="Small"
                        color="white"
                        type="button"
                        disabled={saving}
                        onClick={handleDetach}
                     />
                  </div>
               </>
            ) : null}
         </Modal.Body>
      </Modal>
   );
};

export default DetachSimModal;

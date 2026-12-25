/** @format */

import { useCallback, useEffect, useState } from "react";
import { Form, Modal, Table } from "react-bootstrap";
import Buttons from "../../../shared/Buttons/Buttons";
import Text from "../../../shared/Text/Text";
import { formateDateTime, showErrorToast, showSuccessToast } from "../../../common/helpers/Utils";
import {
   addPropertyRemark,
   deletePropertyRemark,
   getPropertyRemarks,
   updatePropertyRemark,
} from "../../../common/redux/actions";

const DESCRIPTION_MAX_LENGTH = 500;

const errorMessageOf = (response) =>
   response?.data?.message ||
   response?.data?.customMessage ||
   "Unexpected error. Please try again later";

/**
 * Property remarks: extra expenses recorded against one property (Installation Admin / Super Admin only).
 * The backend soft-deletes, and the last editor is stored there but deliberately not shown here.
 *
 * props:
 *  - propertyId
 *  - canManage: whether the logged-in admin may view / add / edit / delete remarks
 */
const PropertyRemarksCard = ({ propertyId, canManage }) => {
   const [remarks, setRemarks] = useState([]);
   const [loading, setLoading] = useState(true);
   const [saving, setSaving] = useState(false);
   // null = modal closed, {} = adding, {remarkId, ...} = editing
   const [editing, setEditing] = useState(null);
   const [description, setDescription] = useState("");
   const [amount, setAmount] = useState("");
   const [toDelete, setToDelete] = useState(null);

   const fetchRemarks = useCallback(async () => {
      if (!propertyId || !canManage) return;
      setLoading(true);
      try {
         const response = await getPropertyRemarks({ propertyId });
         setRemarks(response?.status === 200 ? response?.data?.resourceData || [] : []);
      } finally {
         setLoading(false);
      }
   }, [propertyId, canManage]);

   useEffect(() => {
      fetchRemarks();
   }, [fetchRemarks]);

   if (!canManage) return null;

   const openAdd = () => {
      setDescription("");
      setAmount("");
      setEditing({});
   };

   const openEdit = (remark) => {
      setDescription(remark.description || "");
      setAmount(String(remark.amount ?? ""));
      setEditing(remark);
   };

   const isEditing = !!editing?.remarkId;
   const amountNumber = Number(amount);
   // negative = a deduction on the invoice; 0 is not allowed
   const amountValid = /^-?\d+$/.test(amount) && amountNumber !== 0;
   const canSave = description.trim().length > 0 && amountValid;

   const handleSave = async () => {
      if (saving) return;
      if (!description.trim()) {
         showErrorToast("Please enter a description.");
         return;
      }
      if (!amountValid) {
         showErrorToast("Amount must be a whole number other than 0 (use - for a deduction).");
         return;
      }
      setSaving(true);
      try {
         const payload = { propertyId, description: description.trim(), amount: amountNumber };
         const response = isEditing
            ? await updatePropertyRemark({ ...payload, remarkId: editing.remarkId })
            : await addPropertyRemark(payload);
         if (response?.status === 200) {
            showSuccessToast(response?.data?.customMessage || "Remark saved");
            setEditing(null);
            await fetchRemarks();
         } else {
            showErrorToast(errorMessageOf(response));
         }
      } finally {
         setSaving(false);
      }
   };

   const handleDelete = async () => {
      if (saving || !toDelete) return;
      setSaving(true);
      try {
         const response = await deletePropertyRemark({
            propertyId,
            remarkId: toDelete.remarkId,
         });
         if (response?.status === 200) {
            showSuccessToast(response?.data?.customMessage || "Remark deleted");
            setToDelete(null);
            await fetchRemarks();
         } else {
            showErrorToast(errorMessageOf(response));
         }
      } finally {
         setSaving(false);
      }
   };

   const total = remarks.reduce((sum, remark) => sum + (Number(remark.amount) || 0), 0);

   return (
      <div className="bg-white rounded px-3 py-3 border mb-3">
         <div className="d-flex justify-content-between align-items-center mb-2">
            <Text size="medium" fontWeight="bold" color="secondryColor" text="Remarks" />
            <Buttons
               name="Add Remark"
               varient="primary"
               size="xSmall"
               color="white"
               onClick={openAdd}
            />
         </div>

         {loading && remarks.length === 0 ? null : remarks.length === 0 ? (
            <Text size="Small" color="TaupeGrey" text="No remarks added for this property." />
         ) : (
            <Table responsive size="sm" className="mb-0" style={{ tableLayout: "fixed" }}>
               <thead>
                  <tr>
                     <th style={{ width: "40%" }}>Description</th>
                     <th style={{ width: "15%" }}>Amount</th>
                     <th style={{ width: "25%" }}>Last Updated</th>
                     <th className="text-right" style={{ width: "20%" }}>Actions</th>
                  </tr>
               </thead>
               <tbody>
                  {remarks.map((remark) => (
                     <tr key={remark.remarkId}>
                        <td style={{ wordBreak: "break-word" }}>{remark.description}</td>
                        <td>{remark.amount}</td>
                        <td>{formateDateTime(remark.lastModifiedDate) || "-"}</td>
                        <td className="text-right text-nowrap">
                           <button
                              type="button"
                              className="btn btn-link btn-sm p-0 mr-3"
                              onClick={() => openEdit(remark)}>
                              Edit
                           </button>
                           <button
                              type="button"
                              className="btn btn-link btn-sm p-0 text-danger"
                              onClick={() => setToDelete(remark)}>
                              Delete
                           </button>
                        </td>
                     </tr>
                  ))}
                  <tr>
                     <td className="font-weight-bold">Total</td>
                     <td className="font-weight-bold">{total}</td>
                     <td colSpan={2} />
                  </tr>
               </tbody>
            </Table>
         )}

         <Modal
            show={!!editing}
            onHide={() => !saving && setEditing(null)}
            centered
            style={{ backgroundImage: "unset" }}>
            <Modal.Body>
               <Text
                  size="regular"
                  fontWeight="bold"
                  color="secondryColor"
                  className="text-center"
                  text={isEditing ? "Edit Remark" : "Add Remark"}
               />
               <Form.Group className="mt-3">
                  <Form.Label>Description</Form.Label>
                  <Form.Control
                     as="textarea"
                     rows={3}
                     placeholder="What is this expense for?"
                     maxLength={DESCRIPTION_MAX_LENGTH}
                     value={description}
                     onChange={(e) => setDescription(e.target.value)}
                  />
               </Form.Group>
               <Form.Group>
                  <Form.Label>Amount</Form.Label>
                  <Form.Control
                     type="text"
                     placeholder="Amount (use - for a deduction, e.g. -500)"
                     maxLength={10}
                     value={amount}
                     // digits with an optional leading minus
                     onChange={(e) => {
                        const value = e.target.value;
                        setAmount((value.startsWith("-") ? "-" : "") + value.replace(/\D/g, ""));
                     }}
                  />
               </Form.Group>
               <div className="text-center mt-4 mb-2">
                  <Buttons
                     name="Cancel"
                     varient="disable"
                     type="button"
                     size="xSmall"
                     color="black"
                     className="mr-3"
                     disabled={saving}
                     onClick={() => setEditing(null)}
                  />
                  <Buttons
                     name={saving ? "Saving..." : "Save"}
                     varient="primary"
                     type="button"
                     size="xSmall"
                     color="white"
                     disabled={saving || !canSave}
                     onClick={handleSave}
                  />
               </div>
            </Modal.Body>
         </Modal>

         <Modal
            show={!!toDelete}
            onHide={() => !saving && setToDelete(null)}
            centered
            style={{ backgroundImage: "unset" }}>
            <Modal.Body>
               <Text
                  size="regular"
                  fontWeight="bold"
                  color="secondryColor"
                  className="text-center"
                  text="Delete this remark?"
               />
               <div className="text-center mt-2">
                  <Text size="Small" color="TaupeGrey" text={toDelete?.description || ""} />
               </div>
               <div className="text-center mt-4 mb-2">
                  <Buttons
                     name="Cancel"
                     varient="disable"
                     type="button"
                     size="xSmall"
                     color="black"
                     className="mr-3"
                     disabled={saving}
                     onClick={() => setToDelete(null)}
                  />
                  <Buttons
                     name={saving ? "Deleting..." : "Delete"}
                     varient="primary"
                     type="button"
                     size="xSmall"
                     color="white"
                     className="bg-danger"
                     disabled={saving}
                     onClick={handleDelete}
                  />
               </div>
            </Modal.Body>
         </Modal>
      </div>
   );
};

export default PropertyRemarksCard;

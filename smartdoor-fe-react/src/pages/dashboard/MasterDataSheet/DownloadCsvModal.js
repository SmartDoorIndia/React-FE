/** @format */

import React from "react";
import { Modal, Spinner } from "react-bootstrap";
import Text from "../../../shared/Text/Text";
import Buttons from "../../../shared/Buttons/Buttons";

/**
 * Shown before the Master Data Sheet CSV is downloaded: what the file will hold (rows, Active Days
 * duration, filters, sort, file name), so the user knows which data they are exporting.
 * summary: [{ label, value, hint? }] built by the page from the searched filters.
 * hasUnsearchedChanges: filters were edited but Search was not pressed, so the file won't use them.
 */
const DownloadCsvModal = ({ show, records, summary, fileName, hasUnsearchedChanges, downloading, onHide, onDownload }) => {
   const handleClose = () => {
      if (!downloading) onHide();
   };

   return (
      <Modal show={show} onHide={handleClose} centered backdrop="static">
         <Modal.Header closeButton={!downloading}>
            <Modal.Title style={{ fontSize: "18px", fontWeight: 600 }}>Download Master Data Sheet</Modal.Title>
         </Modal.Header>
         <Modal.Body>
            <Text
               size="Small"
               color="secondryColor"
               className="d-block mb-3"
               text={`The CSV will have all ${records} ${records === 1 ? "property" : "properties"} that match the filters below, with every column of the table, in the table's current order.`}
            />

            <div className="mdsDownloadInfo">
               {summary.map(({ label, value, hint }) => (
                  <div className="mdsDownloadRow" key={label}>
                     <span className="mdsDownloadLabel">{label}</span>
                     <div className="mdsDownloadValue">
                        {value}
                        {hint ? <div className="mdsDownloadHint">{hint}</div> : null}
                     </div>
                  </div>
               ))}
               <div className="mdsDownloadRow">
                  <span className="mdsDownloadLabel">File name</span>
                  <div className="mdsDownloadValue">{fileName}</div>
               </div>
            </div>

            {hasUnsearchedChanges ? (
               <div className="mdsDownloadWarning">
                  You changed the filters without pressing Search. The CSV uses the searched filters shown above -
                  press Search first to download the new ones.
               </div>
            ) : null}

            <div className="d-flex justify-content-end mt-4">
               <Buttons
                  name="Cancel"
                  varient="secondary"
                  size="Small"
                  color="black"
                  type="button"
                  className="mr-2"
                  disabled={downloading}
                  onClick={handleClose}
               />
               <Buttons
                  name={
                     downloading ? (
                        <>
                           <Spinner animation="border" size="sm" className="mr-2" />
                           Downloading...
                        </>
                     ) : (
                        "Download CSV"
                     )
                  }
                  varient="primary"
                  size="Small"
                  color="white"
                  type="button"
                  disabled={downloading}
                  onClick={onDownload}
               />
            </div>
         </Modal.Body>
      </Modal>
   );
};

export default DownloadCsvModal;

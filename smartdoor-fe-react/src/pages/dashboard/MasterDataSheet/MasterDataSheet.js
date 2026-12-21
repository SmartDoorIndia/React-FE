/** @format */

import React, { useEffect, useState } from "react";
import { Form, Spinner } from "react-bootstrap";
import { Redirect } from "react-router-dom";
import { Checkbox, ListItemText, MenuItem, TextField } from "@mui/material";
import moment from "moment";
import CONSTANTS_STATUS from "../../../common/helpers/ConstantsStatus";
import {
   formateDate,
   getLocalStorage,
   showErrorToast,
   showSuccessToast,
   showWarningToast,
   ToolTip,
} from "../../../common/helpers/Utils";
import Loader from "../../../common/helpers/Loader";
import { getCorporateById, getMasterDataSheet } from "../../../common/redux/actions";
import Text from "../../../shared/Text/Text";
import Buttons from "../../../shared/Buttons/Buttons";
import DataTableComponent from "../../../shared/DataTable/DataTable";
import Pagination from "../../../shared/DataTable/Pagination";
import ConfirmationModal from "../../../shared/Modal/ConfirmationModal/ConfirmationModal";
import SearchIcon from "../../../assets/svg/Search.svg";
import DownloadCsvModal from "./DownloadCsvModal";
import "./MasterDataSheet.scss";

// the backend allows the same two roles
const ALLOWED_ROLES = ["SUPER ADMIN", "INSTALLATION ADMIN"];

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

// LocalDate format of fromDate / toDate in MasterDataSheetRequest
const API_DATE_FORMAT = "YYYY-MM-DD";

// the duration only changes Active Days, it never removes rows; by default it is the last 30 days
const defaultDuration = () => ({
   fromDate: moment().subtract(30, "days").format(API_DATE_FORMAT),
   toDate: moment().format(API_DATE_FORMAT),
});

const emptyFilters = () => ({ searchText: "", propertyStatuses: [], corporateIds: [], ...defaultDuration() });

// latest installed first - the backend puts never-installed properties (no installation date) last
const DEFAULT_SORT = { orderByParam: "INSTALLATION_DATE", orderBy: "DESC" };

const hasFilters = (values) => {
   const duration = defaultDuration();
   return Boolean(
      values.searchText.trim() ||
         values.propertyStatuses.length ||
         values.corporateIds.length ||
         values.fromDate !== duration.fromDate ||
         values.toDate !== duration.toDate
   );
};

// request body of POST consumer/corporate/getMasterDataSheet (MasterDataSheetRequest)
const toRequest = (query, downloadFlag = false) => ({
   corporateIds: query.corporateIds,
   searchText: query.searchText.trim() || null,
   propertyStatuses: query.propertyStatuses,
   fromDate: query.fromDate,
   toDate: query.toDate,
   orderByParam: query.orderByParam || null,
   orderBy: query.orderBy || null,
   pageNumber: query.pageNumber,
   pageSize: query.pageSize,
   downloadFlag,
});

const formatDuration = ({ fromDate, toDate }) =>
   `${moment(fromDate).format("DD MMM")} – ${moment(toDate).format("DD MMM")}`;

const DISPLAY_DATE_FORMAT = "DD MMM YYYY";

const csvFileName = () => `master_data_sheet_${moment().format(API_DATE_FORMAT)}.csv`;

// same values, whatever order the multi-select returned them in
const sameList = (a, b) => a.length === b.length && a.every((value) => b.includes(value));

// the filters being edited differ from the searched ones (the CSV only ever uses the searched ones)
const filtersChanged = (edited, searched) =>
   edited.searchText.trim() !== searched.searchText.trim() ||
   edited.fromDate !== searched.fromDate ||
   edited.toDate !== searched.toDate ||
   !sameList(edited.corporateIds, searched.corporateIds) ||
   !sameList(edited.propertyStatuses, searched.propertyStatuses);

// one list for the table and the CSV, so both always have the same columns in the same order (the 21
// columns of the master data sheet plan, plus property remarks and key description). key = MasterDataSheetDto field, sortField =
// EnumUtils.MasterDataSheetSortParam value; the camera / lock columns can't be sorted
const SHEET_COLUMNS = [
   { key: "propertyId", label: "Property ID", sortField: "PROPERTY_ID", minWidth: "110px" },
   { key: "loanAccountNumber", label: "Loan Account Number", sortField: "LOAN_ACCOUNT_NUMBER", minWidth: "200px" },
   { key: "corporateName", label: "Corporate Name", sortField: "CORPORATE_NAME", minWidth: "190px" },
   { key: "propertyAddress", label: "Property Address", minWidth: "220px" },
   { key: "propertyStatus", label: "Property Status", sortField: "PROPERTY_STATUS", minWidth: "150px" },
   { key: "installationDate", label: "Installation Date", sortField: "INSTALLATION_DATE", minWidth: "150px", isDate: true },
   { key: "installationExecutive", label: "Installation Executive", minWidth: "180px" },
   { key: "uninstallationDate", label: "Uninstallation Date", sortField: "UNINSTALLATION_DATE", minWidth: "170px", isDate: true },
   { key: "uninstallationExecutive", label: "Uninstallation Executive", minWidth: "190px" },
   { key: "remarks", label: "Remarks", minWidth: "200px" },
   // active property remarks (extra expenses), one "description - amount" per line: comma separated in the
   // table, one per line inside the cell in the CSV
   { key: "propertyRemarks", label: "Property Remarks", minWidth: "260px", isMultiLine: true },
   { key: "keyDescription", label: "Key Description", minWidth: "200px" },
   // mobile of the user who posted the property
   { key: "mobileNumber", label: "Owner Mobiler", minWidth: "150px" },
   // ICCIDs / providers of the SIMs in the active cameras (blank on a delisted property)
   { key: "simCardNumber", label: "SIM Card Number", minWidth: "200px" },
   { key: "serviceProvider", label: "Service Provider", minWidth: "150px" },
   // camera_device.id / smart_lock.id lists; a delisted property has only previous devices
   { key: "activeCameras", label: "Active Cameras", minWidth: "160px" },
   { key: "activeLocks", label: "Active Locks", minWidth: "150px" },
   { key: "previousCameras", label: "Previous Cameras", minWidth: "170px" },
   { key: "previousLocks", label: "Previous Locks", minWidth: "160px" },
   { key: "totalDaysPosted", label: "Total Days of Posting", sortField: "TOTAL_DAYS_POSTED", minWidth: "180px" },
   { key: "installationYear", label: "Installation Year", minWidth: "150px" },
   { key: "installationMonths", label: "Installation Months", sortField: "INSTALLATION_MONTHS", minWidth: "170px" },
   { key: "activeDays", label: "Active Days", sortField: "ACTIVE_DAYS", minWidth: "200px" },
];

// shows the sort arrow on the default column on first load and after Reset
const DEFAULT_SORT_COLUMN = SHEET_COLUMNS.find((column) => column.sortField === DEFAULT_SORT.orderByParam);

const sortDirectionText = (column, orderBy) => {
   const descending = orderBy === "DESC";
   if (column.isDate) return descending ? "latest first" : "oldest first";
   return descending ? "descending" : "ascending";
};

// dates come as "YYYY-MM-DD" (LocalDate); multi-line values (one item per line) are comma separated for
// the table and keep their line breaks for the CSV
const columnValue = (row, column, forCsv = false) => {
   const value = row[column.key];
   if (column.isDate) return value ? formateDate(value, "DD MMM YYYY") : null;
   if (column.isMultiLine && value) {
      const lines = String(value).split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
      return forCsv ? lines.join("\n") : lines.join(", ");
   }
   return value;
};

const columnLabel = (column, duration) =>
   column.key === "activeDays" ? `${column.label} (${formatDuration(duration)})` : column.label;

const STATUS_TAG = { PUBLISHED: "tagSuccess", DELISTED: "tagDangerous" };

const STATUS_OPTIONS = CONSTANTS_STATUS.masterDataSheetStatus.map((status) => ({ value: status, label: status }));

// Excel turns a long digit-only cell (ICCID, loan account number) into 8.99E+18 and drops the
// last digits, so such values are written as a text formula
const csvCell = (value) => {
   const text = String(value ?? "");
   const cell = /^\d{12,}$/.test(text) ? `="${text}"` : text;
   return `"${cell.replace(/"/g, '""')}"`;
};

// every filter control is this tall so the bar lines up (matches .mdsFilters in the scss)
const multiSelectSx = (width) => ({
   width,
   "&.MuiFormControl-root": { margin: 0, height: "fit-content" },
   "& .MuiFormHelperText-root": { display: "none" },
   "& .MuiOutlinedInput-root": {
      height: "32px",
      padding: "0 8px",
      borderRadius: "4px",
      backgroundColor: "#F8F3F5",
      fontSize: "12px",
      fontWeight: 600,
      fontFamily: "inherit",
      color: "#495057",
      "& fieldset": { border: "1px solid #ced4da" },
   },
   "& .MuiSelect-select": {
      padding: "0 !important",
      height: "32px",
      display: "flex",
      alignItems: "center",
   },
   "& .select-ellipsis": {
      display: "block",
      maxWidth: "calc(100% - 24px)",
      overflow: "hidden",
      whiteSpace: "nowrap",
      textOverflow: "ellipsis",
   },
});

// options: [{ value, label }]; nothing selected = no filter, shown as the placeholder
const MultiSelect = ({ placeholder, options, value, onChange, width = "200px" }) => (
   <TextField
      hiddenLabel
      size="small"
      select
      variant="outlined"
      SelectProps={{
         multiple: true,
         displayEmpty: true,
         renderValue: (selected) => (
            <span className="select-ellipsis">
               {selected.length
                  ? options
                       .filter((option) => selected.includes(option.value))
                       .map((option) => option.label)
                       .join(", ")
                  : placeholder}
            </span>
         ),
      }}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      sx={multiSelectSx(width)}
   >
      {options.map((option) => (
         <MenuItem key={option.value} value={option.value} sx={{ height: 32 }}>
            <Checkbox size="small" checked={value.includes(option.value)} />
            <ListItemText primary={option.label} primaryTypographyProps={{ fontSize: "12px" }} />
         </MenuItem>
      ))}
   </TextField>
);

const cellText = (value) => (
   <ToolTip position="top" name={value ?? "-"}>
      <Text size="Small" color="secondryColor elipsis-text" text={value ?? "-"} />
   </ToolTip>
);

const MasterDataSheetTable = () => {
   // filters being edited; they reach the list only when Search is pressed
   const [filters, setFilters] = useState(emptyFilters);
   const [query, setQuery] = useState(() => ({ ...emptyFilters(), ...DEFAULT_SORT, pageNumber: 1, pageSize: 20 }));
   const [rows, setRows] = useState([]);
   const [records, setRecords] = useState(0);
   // duration Active Days was counted for, as returned with the rows
   const [duration, setDuration] = useState(defaultDuration);
   const [corporateOptions, setCorporateOptions] = useState([]);
   const [loading, setLoading] = useState(false);
   const [downloading, setDownloading] = useState(false);
   const [showDownload, setShowDownload] = useState(false);
   const [showResetConfirm, setShowResetConfirm] = useState(false);
   // the table keeps its own sort arrow, so it is remounted when the sort is reset
   const [tableKey, setTableKey] = useState(0);

   useEffect(() => {
      getCorporateById({ corporateId: 0, pageNo: 1, pageSize: 8 }).then((response) => {
         if (response?.status === 200) {
            setCorporateOptions(
               (response.data?.resourceData || []).map(({ corporateId, companyName }) => ({
                  value: corporateId,
                  label: companyName,
               }))
            );
         }
      });
   }, []);

   useEffect(() => {
      let ignore = false;
      setLoading(true);
      getMasterDataSheet(toRequest(query)).then((response) => {
         // a slower response for an older query must not replace the current page
         if (ignore) return;
         setLoading(false);
         if (response?.status === 200) {
            const { masterDataList, fromDate, toDate } = response.data?.resourceData || {};
            setRows(masterDataList || []);
            setRecords(response.data?.records || 0);
            if (fromDate && toDate) setDuration({ fromDate, toDate });
         } else {
            showErrorToast(response?.data?.message || "Could not load the master data sheet, please try again.");
         }
      });
      return () => {
         ignore = true;
      };
   }, [query]);

   const applyFilters = (e) => {
      e.preventDefault();
      if (!filters.fromDate || !filters.toDate) {
         showWarningToast("Please select both dates of the duration.");
         return;
      }
      if (filters.fromDate > filters.toDate) {
         showWarningToast("Duration From date cannot be after the To date.");
         return;
      }
      setQuery((current) => ({ ...current, ...filters, pageNumber: 1 }));
   };

   const handleResetClick = () => {
      const isSorted = query.orderByParam !== DEFAULT_SORT.orderByParam || query.orderBy !== DEFAULT_SORT.orderBy;
      // typed-but-not-searched filters count too, since Reset clears them as well
      if (!hasFilters(filters) && !hasFilters(query) && !isSorted) {
         showWarningToast("Nothing to reset - no search, filter or sorting is applied.");
         return;
      }
      setShowResetConfirm(true);
   };

   const resetFilters = () => {
      const cleared = emptyFilters();
      setShowResetConfirm(false);
      setFilters(cleared);
      setQuery((current) => ({ ...current, ...cleared, ...DEFAULT_SORT, pageNumber: 1 }));
      setTableKey((key) => key + 1);
      showSuccessToast("Search, filters and sorting cleared.");
   };

   const handleSort = (column, sortDirection) => {
      setQuery((current) => ({
         ...current,
         orderByParam: column.sortField,
         orderBy: sortDirection === "asc" ? "ASC" : "DESC",
         pageNumber: 1,
      }));
   };

   const handlePageChange = (pageNumber) => {
      if (pageNumber < 1 || pageNumber > Math.ceil(records / query.pageSize)) return;
      setQuery((current) => ({ ...current, pageNumber }));
   };

   const handleRowsPerPageChange = (pageSize) => {
      setQuery((current) => ({ ...current, pageSize, pageNumber: 1 }));
   };

   const PaginationComponent = (props) => (
      <Pagination
         {...props}
         rowCount={records}
         rowsPerPage={query.pageSize}
         currentPage={query.pageNumber}
         onChangePage={handlePageChange}
         onChangeRowsPerPage={handleRowsPerPageChange}
         paginationRowsPerPageOptions={PAGE_SIZE_OPTIONS}
      />
   );

   // what the CSV will hold, shown in the download modal - always the searched filters, never the edited ones
   const downloadSummary = () => {
      const days = moment(duration.toDate).diff(moment(duration.fromDate), "days") + 1;
      const corporateNames = corporateOptions
         .filter((option) => query.corporateIds.includes(option.value))
         .map((option) => option.label);
      const sortColumn = SHEET_COLUMNS.find((column) => column.sortField === query.orderByParam);
      return [
         {
            label: "Active Days for",
            value: `${moment(duration.fromDate).format(DISPLAY_DATE_FORMAT)} – ${moment(duration.toDate).format(
               DISPLAY_DATE_FORMAT
            )} (${days} ${days === 1 ? "day" : "days"})`,
            hint: "Only the Active Days column uses this range, it does not remove any rows.",
         },
         {
            label: "Corporates",
            value: !query.corporateIds.length
               ? "All corporates"
               : corporateNames.length
               ? corporateNames.join(", ")
               : `${query.corporateIds.length} selected`,
         },
         {
            label: "Property status",
            value: query.propertyStatuses.length ? query.propertyStatuses.join(", ") : "All statuses",
         },
         { label: "Search", value: query.searchText.trim() || "None" },
         {
            label: "Sorted by",
            value: `${sortColumn.label} (${sortDirectionText(sortColumn, query.orderBy)})`,
         },
         { label: "Rows", value: records },
      ];
   };

   // the CSV holds every row of the searched filters, in the table's current order
   const downloadCsv = async () => {
      setDownloading(true);
      const response = await getMasterDataSheet(toRequest(query, true));
      setDownloading(false);
      if (response?.status !== 200) {
         showErrorToast(response?.data?.message || "Could not download the master data sheet, please try again.");
         return;
      }
      const { masterDataList, fromDate, toDate } = response.data?.resourceData || {};
      if (!masterDataList?.length) {
         showWarningToast("There are no rows to download.");
         setShowDownload(false);
         return;
      }
      const csvDuration = fromDate && toDate ? { fromDate, toDate } : duration;
      const csvRows = [
         SHEET_COLUMNS.map((column) => csvCell(columnLabel(column, csvDuration))).join(","),
         ...masterDataList.map((row) => SHEET_COLUMNS.map((column) => csvCell(columnValue(row, column, true))).join(",")),
      ];
      // the BOM makes Excel read the file as UTF-8
      const blob = new Blob(["﻿" + csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = csvFileName();
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      setShowDownload(false);
      showSuccessToast(`Master data sheet downloaded (${masterDataList.length} rows).`);
   };

   const sheetColumns = SHEET_COLUMNS.map((column) => ({
      id: column.key,
      name: columnLabel(column, duration),
      center: true,
      selector: (row) => row[column.key],
      sortable: Boolean(column.sortField),
      sortField: column.sortField,
      minWidth: column.minWidth,
      cell:
         column.key === "propertyStatus"
            ? ({ propertyStatus }) =>
                 propertyStatus ? (
                    <Text
                       size="xSmall"
                       fontWeight="mediumbold"
                       color="white"
                       text={propertyStatus}
                       className={`defaultTag ${STATUS_TAG[propertyStatus] || "tagInfo"}`}
                    />
                 ) : (
                    cellText(null)
                 )
            : (row) => cellText(columnValue(row, column)),
   }));

   const today = moment().format(API_DATE_FORMAT);

   return (
      <>
         <div className="tableBox masterDataSheet">
            <div className="tableHeading">
               {/* a form so Enter in the search box applies the filters */}
               <form className="mdsFilters" onSubmit={applyFilters}>
                  <div className="mdsSearch">
                     <img src={SearchIcon} alt="" />
                     <Form.Control
                        type="text"
                        placeholder="Property id / Loan account no. / Address"
                        value={filters.searchText}
                        onChange={(e) => setFilters({ ...filters, searchText: e.target.value })}
                     />
                  </div>
                  <MultiSelect
                     placeholder="All Corporates"
                     options={corporateOptions}
                     value={filters.corporateIds}
                     onChange={(corporateIds) => setFilters({ ...filters, corporateIds })}
                     width="220px"
                  />
                  <MultiSelect
                     placeholder="All Status"
                     options={STATUS_OPTIONS}
                     value={filters.propertyStatuses}
                     onChange={(propertyStatuses) => setFilters({ ...filters, propertyStatuses })}
                     width="170px"
                  />
                  <ToolTip position="top" name="Duration for Active Days - it does not filter the rows">
                     <span className="mdsDurationLabel">Duration</span>
                  </ToolTip>
                  <Form.Control
                     type="date"
                     className="mdsDate"
                     max={filters.toDate || today}
                     value={filters.fromDate}
                     onChange={(e) => setFilters({ ...filters, fromDate: e.target.value })}
                  />
                  <span className="mdsDurationLabel">to</span>
                  <Form.Control
                     type="date"
                     className="mdsDate"
                     min={filters.fromDate}
                     max={today}
                     value={filters.toDate}
                     onChange={(e) => setFilters({ ...filters, toDate: e.target.value })}
                  />
                  <Buttons
                     name={
                        loading ? (
                           <>
                              <Spinner animation="border" size="sm" className="mr-2" />
                              Search
                           </>
                        ) : (
                           "Search"
                        )
                     }
                     varient="primary"
                     size="Small"
                     color="white"
                     type="submit"
                     disabled={loading}
                  />
                  <Buttons
                     name="Reset"
                     varient="secondary"
                     size="Small"
                     color="black"
                     type="button"
                     disabled={loading}
                     onClick={handleResetClick}
                  />
                  <Buttons
                     name="Download CSV"
                     varient="primary"
                     size="Small"
                     color="white"
                     type="button"
                     disabled={loading || !records}
                     onClick={() => setShowDownload(true)}
                  />
               </form>
            </div>
            <div className="mdsTableWrapper">
               {/* rows stay visible under the spinner so the table doesn't jump on sort / page clicks,
                   and the overlay blocks further clicks until the response arrives */}
               {loading ? (
                  <div className="mdsTableOverlay">
                     <Loader />
                  </div>
               ) : null}
               <DataTableComponent
                  key={tableKey}
                  data={rows}
                  columns={sheetColumns}
                  noDataComponent={
                     <div className="mdsTableNoData">{loading ? "" : "There are no records to display"}</div>
                  }
                  persistTableHead
                  paginationServer
                  paginationComponent={PaginationComponent}
                  paginationRowsPerPageOptions={PAGE_SIZE_OPTIONS}
                  paginationPerPage={query.pageSize}
                  sortServer
                  onSort={handleSort}
                  defaultSortFieldId={DEFAULT_SORT_COLUMN.key}
                  defaultSort={DEFAULT_SORT.orderBy === "ASC"}
               />
            </div>
         </div>

         <DownloadCsvModal
            show={showDownload}
            records={records}
            summary={showDownload ? downloadSummary() : []}
            fileName={csvFileName()}
            hasUnsearchedChanges={filtersChanged(filters, query)}
            downloading={downloading}
            onHide={() => setShowDownload(false)}
            onDownload={downloadCsv}
         />
         <ConfirmationModal
            show={showResetConfirm}
            title="Clear the search, all filters and sorting?"
            cancelButtonName="Cancel"
            primaryButtonName="Reset"
            handleClose={() => setShowResetConfirm(false)}
            handlePerformAction={resetFilters}
         />
      </>
   );
};

// other roles don't get the nav link; this also covers opening the URL directly
const MasterDataSheet = () =>
   ALLOWED_ROLES.includes(getLocalStorage("authData")?.roleName) ? (
      <MasterDataSheetTable />
   ) : (
      <Redirect to="/admin" />
   );

export default MasterDataSheet;

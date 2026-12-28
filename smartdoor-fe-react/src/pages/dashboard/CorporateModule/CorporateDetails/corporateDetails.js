import { Button, Col, Form, Modal, Row } from "react-bootstrap";
import { compose } from "redux"
import Image from "../../../../shared/Image";
import Text from "../../../../shared/Text/Text";
import pencilIcon from '../../../../assets/svg/pencilIcon.svg';
import logoIcon from '../../../../assets/svg/logoIcon.svg';
import CorporateProperty from "../CorporateProperties/corporateProperty";
import { useHistory } from "react-router-dom/cjs/react-router-dom.min";
import { useEffect, useState } from "react";
import { downloadMIS, getAllCityWithId, getCorporateById, getCorporateInvoice, sendMISMail } from "../../../../common/redux/actions";
import { connect } from "react-redux";
import { formateDate, getLocalStorage, showErrorToast, showSuccessToast, showWarningToast } from "../../../../common/helpers/Utils";
import { saveAs } from "file-saver";
import Buttons from "../../../../shared/Buttons/Buttons";
import { Autocomplete, Checkbox, createFilterOptions, ListItemText, MenuItem, TextField } from "@mui/material";
import DropdownMultiselect from "react-multiselect-dropdown-bootstrap";
import './corporateDetails.scss';
import { validateDates, validateMISRequest } from "../../../../common/validations";
import Loader, { FallBackLoader } from "../../../../common/helpers/Loader";

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];
// first year offered in the invoice month picker; older periods can still be typed in the date fields
const INVOICE_FIRST_YEAR = 2020;
// a month matches by name or number, so "mar", "3" and "03" all find March
const filterMonthOptions = createFilterOptions({
    stringify: (month) => {
        const monthNumber = MONTH_NAMES.indexOf(month) + 1;
        return `${month} ${monthNumber} ${String(monthNumber).padStart(2, "0")}`;
    }
});

// the month that the start and end dates cover exactly (1st to last day), or null for any other range
const getInvoiceMonth = (fromDate, toDate) => {
    if (!fromDate || !toDate) return null;
    const [fromYear, fromMonth, fromDay] = fromDate.split("-").map(Number);
    const [toYear, toMonth, toDay] = toDate.split("-").map(Number);
    if (fromYear !== toYear || fromMonth !== toMonth || fromDay !== 1
        || toDay !== new Date(toYear, toMonth, 0).getDate()) {
        return null;
    }
    return { year: fromYear, monthIndex: fromMonth - 1 };
};

const CorporateDetails = (props) => {
    const { getAllCityWithId, allCitiesWithId } = props;
    const corporateId = props?.location?.state?.corporateId;
    const [corporateDetails, setCorporateDetails] = useState({});
    const [downloadMISModalFlag, setDownloadMISModalFlag] = useState(false);
    const [emailForMISDownload, setEmailForMISDownload] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [city, setCity] = useState([]);
    const [loading, setLoading] = useState(false);
    const [cityWiseData, setCityWiseData] = useState([]);
    const [errors, setError] = useState({});
    const history = useHistory();
    // invoice download - Super Admin only (the API rejects other roles)
    const isSuperAdmin = getLocalStorage("authData")?.roleName === "SUPER ADMIN";
    const [invoiceModalFlag, setInvoiceModalFlag] = useState(false);
    const [invoiceFromDate, setInvoiceFromDate] = useState("");
    const [invoiceToDate, setInvoiceToDate] = useState("");
    const [invoiceErrors, setInvoiceErrors] = useState({});
    // CGST_SGST = CGST 9% + SGST 9% (same state), IGST = IGST 18% (other state)
    const [invoiceTaxType, setInvoiceTaxType] = useState("CGST_SGST");
    // TODO invoice PDF / billing details - implement later
    // // printed on the PDF only - typed by the user, nothing is saved
    // const [invoiceNumber, setInvoiceNumber] = useState("");
    // const [invoiceDate, setInvoiceDate] = useState("");

    const getCorprateDetails = async () => {
        await getCorporateById({
            corporateId: corporateId,
            pageNo: 1,
            pageSize: 8
        }).then(response => {
            console.log(response)
            setCorporateDetails(response?.data?.resourceData[0])
        });
    }
    useEffect(() => {
        console.log(props);
        getCorprateDetails();
        getAllCityWithId({ smartdoorServiceStatus: true, stateId: null });
    }, []);


    const sendMISEmailFunc = async () => {
        const emailList = emailForMISDownload
            .split(',')
            .map(email => email.trim())
            .filter(email => email !== '');
        const MISRequestDto = {
            corporateId: corporateId,
            emailList: emailList,
            startDate: startDate,
            endDate: endDate,
            cityList: city
        }
        const validate = validateMISRequest(MISRequestDto, true);
        setError(validate.errors);
        if(validate.isValid) {
            if (validateDates && emailForMISDownload.length > 0 && city.length > 0) {
                setLoading(true);
                const response = await sendMISMail(MISRequestDto);
                setLoading(false);
                console.log(response);
                if(response?.status === 200) {
                    showSuccessToast("Email sent successfully");
                    return null;
                } else {
                    showErrorToast("Please try again...");
                    return null;
                }
            }
        }
    }

    const downloadMISFunc = async () => {
        const emailList = emailForMISDownload
            .split(',')
            .map(email => email.trim())
            .filter(email => email !== '');

        const MISRequestDto = {
            corporateId: corporateId,
            emailList: emailList,
            startDate: startDate,
            endDate: endDate,
            cityList: city
        };
        const validate = validateMISRequest(MISRequestDto, false);
        setError(validate.errors);
        if(validate.isValid) {
            if (
                validateDates &&
                city.length > 0
            ) {
                setLoading(true);
                const response = await downloadMIS(MISRequestDto);
    
                console.log(response);
                setLoading(false);
                if(response?.data?.status === 200) {
                    const cityWiseDataResponse =
                        response?.data?.resourceData?.cityWiseData || [];
        
                    // Update state if you need it elsewhere
                    setCityWiseData(cityWiseDataResponse);
        
                    // Download using the response data directly
                    await downloadCityWiseCSV(cityWiseDataResponse);
                    showSuccessToast("MIS downloaded successfully...");
                    return null;
                } else {
                    showErrorToast("Please try again...");
                    return null;
                }
            }
        }
    };

    // yyyy-MM-dd of a local date, for the date inputs and the API
    const toDateInput = (date) => {
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${date.getFullYear()}-${month}-${day}`;
    };

    // sets the start and end dates to the 1st and last day of one month (monthIndex 0 = January)
    const selectInvoiceMonth = (year, monthIndex) => {
        setInvoiceFromDate(toDateInput(new Date(year, monthIndex, 1)));
        setInvoiceToDate(toDateInput(new Date(year, monthIndex + 1, 0)));
        setInvoiceErrors({});
    };

    // month and year boxes follow the dates: filled when they cover one whole month, empty otherwise
    const invoiceMonth = getInvoiceMonth(invoiceFromDate, invoiceToDate);
    // for a custom range, picking only a month or only a year keeps the other part of the start date
    const invoiceBaseDate = invoiceFromDate ? new Date(`${invoiceFromDate}T00:00:00`) : new Date();
    const invoiceYearOptions = [];
    for (let year = new Date().getFullYear(); year >= INVOICE_FIRST_YEAR; year--) {
        invoiceYearOptions.push(String(year));
    }
    if (invoiceMonth && !invoiceYearOptions.includes(String(invoiceMonth.year))) {
        invoiceYearOptions.push(String(invoiceMonth.year));
        invoiceYearOptions.sort((a, b) => b - a);
    }

    // the modal opens on the previous calendar month - the usual invoicing period
    const openInvoiceModal = () => {
        const today = new Date();
        selectInvoiceMonth(today.getFullYear(), today.getMonth() - 1);
        // setInvoiceDate(toDateInput(today)); // TODO invoice PDF / billing details - implement later
        setInvoiceTaxType("CGST_SGST");
        setInvoiceErrors({});
        setInvoiceModalFlag(true);
    };

    // format: CSV (Annexure I); PDF (Tax Invoice + Annexure I) is commented out - TODO invoice PDF / billing details - implement later
    const downloadInvoiceFunc = async (format) => {
        // const pdf = format === "PDF";
        const validationErrors = {};
        if (!invoiceFromDate) validationErrors.fromDate = "Start date is required";
        if (!invoiceToDate) validationErrors.toDate = "End date is required";
        if (invoiceFromDate && invoiceToDate && invoiceFromDate > invoiceToDate) {
            validationErrors.toDate = "End date can't be before start date";
        }
        // if (pdf && !invoiceNumber.trim()) validationErrors.invoiceNumber = "Invoice number is required for the PDF";
        // if (pdf && !invoiceDate) validationErrors.invoiceDate = "Invoice date is required for the PDF";
        setInvoiceErrors(validationErrors);
        if (Object.keys(validationErrors).length > 0) {
            return;
        }
        setLoading(true);
        const response = await getCorporateInvoice({
            corporateId,
            fromDate: invoiceFromDate,
            toDate: invoiceToDate,
            format,
            taxType: invoiceTaxType
            // invoiceNumber: pdf ? invoiceNumber.trim() : null,
            // invoiceDate: pdf ? invoiceDate : null
        });
        setLoading(false);
        if (response?.status !== 200) {
            showErrorToast(response?.data?.message || "Could not download the invoice, please try again.");
            return;
        }
        const invoice = response?.data?.resourceData || {};
        if (!invoice.totalLines || !invoice.fileContent) {
            showWarningToast("No active properties in this period.");
            return;
        }
        // if (invoice.fileType === "PDF") {
        //     // the PDF comes Base64-encoded inside the JSON response
        //     const binary = atob(invoice.fileContent);
        //     const bytes = new Uint8Array(binary.length);
        //     for (let i = 0; i < binary.length; i++) {
        //         bytes[i] = binary.charCodeAt(i);
        //     }
        //     saveAs(new Blob([bytes], { type: "application/pdf" }), invoice.fileName);
        // } else {
        saveAs(new Blob([invoice.fileContent], { type: "text/csv;charset=utf-8;" }), invoice.fileName);
        // }
        setInvoiceModalFlag(false);
        showSuccessToast(`Invoice downloaded (${invoice.totalLines} lines, ₹${invoice.invoiceValue?.toLocaleString("en-IN")}).`);
    };

    const downloadCityWiseCSV = async (cityWiseData) => {
        if (!cityWiseData || cityWiseData.length === 0) {
            return;
        }

        for (let index = 0; index < cityWiseData.length; index++) {
            const cityData = cityWiseData[index];

            const city = cityData.city || `City_${index + 1}`;

            const propertyList = cityData.propertyList || [];
            const visitorList = cityData.visitorList || [];

            // ==========================================
            // PROPERTY CSV
            // ==========================================

            if (propertyList.length > 0) {
                const propertyHeaders = Object.keys(propertyList[0]);

                const propertyRows = [
                    propertyHeaders.join(","),
                    ...propertyList.map((property) =>
                        propertyHeaders
                            .map((header) => {
                                let value = property[header];

                                if (value === null || value === undefined) {
                                    value = "";
                                }

                                if (typeof value === "object") {
                                    value = JSON.stringify(value);
                                }

                                value = String(value).replace(/"/g, '""');

                                return `"${value}"`;
                            })
                            .join(",")
                    )
                ];

                const propertyCSV = propertyRows.join("\n");

                const propertyBlob = new Blob(
                    [propertyCSV],
                    {
                        type: "text/csv;charset=utf-8;"
                    }
                );

                const propertyUrl =
                    URL.createObjectURL(propertyBlob);

                const propertyLink =
                    document.createElement("a");

                propertyLink.href = propertyUrl;
                propertyLink.download =
                    `${city}_Property_Report.csv`;

                document.body.appendChild(propertyLink);
                propertyLink.click();
                document.body.removeChild(propertyLink);

                URL.revokeObjectURL(propertyUrl);

                // Small delay between downloads
                await new Promise(resolve =>
                    setTimeout(resolve, 500)
                );
            }

            // ==========================================
            // VISITOR CSV
            // ==========================================

            if (visitorList.length > 0) {
                const visitorHeaders = Object.keys(visitorList[0]);

                const visitorRows = [
                    visitorHeaders.join(","),
                    ...visitorList.map((visitor) =>
                        visitorHeaders
                            .map((header) => {
                                let value = visitor[header];

                                if (value === null || value === undefined) {
                                    value = "";
                                }

                                if (typeof value === "object") {
                                    value = JSON.stringify(value);
                                }

                                value = String(value).replace(/"/g, '""');

                                return `"${value}"`;
                            })
                            .join(",")
                    )
                ];

                const visitorCSV = visitorRows.join("\n");

                const visitorBlob = new Blob(
                    [visitorCSV],
                    {
                        type: "text/csv;charset=utf-8;"
                    }
                );

                const visitorUrl =
                    URL.createObjectURL(visitorBlob);

                const visitorLink =
                    document.createElement("a");

                visitorLink.href = visitorUrl;
                visitorLink.download =
                    `${city}_Visitor_Report.csv`;

                document.body.appendChild(visitorLink);
                visitorLink.click();
                document.body.removeChild(visitorLink);

                URL.revokeObjectURL(visitorUrl);

                // Small delay before next city
                await new Promise(resolve =>
                    setTimeout(resolve, 500)
                );
            }
        }
    };

    return (
        <>
            {loading ?
                <FallBackLoader /> : null}
            <div className="whiteBg">
                <Row>
                    <Col lg='3' className="text-center" style={{ borderInlineEnd: '2px dashed #DED6D9' }}>
                        <img src={corporateDetails.logo} alt='' style={{ height: '85px', width: '85px' }} />
                        <Text text={corporateDetails?.companyName} fontWeight='bold' style={{ fontSize: '16px', }} />
                        <Text text={'( ' + corporateDetails.totalPostingCount + ' Postings ) '} fontWeight='600' style={{ fontSize: '12px', color: '#8E878A' }} />
                        <Text text={'Joined on: ' + formateDate(corporateDetails?.joiningDate)} fontWeight='600' style={{ fontSize: '12px' }} />
                    </Col>
                    <Col lg='7' style={{wordWrap:'break-word'}}>
                        <Text text='Location Details' fontWeight='bold' style={{ fontSize: '16px', color: '#BE1452' }} />
                        <Text className='mt-1' text='Address' fontWeight='bold' style={{ fontSize: '14px', color: '#757575' }} />
                        <Text text={corporateDetails?.companyAddress}
                            fontWeight='700' style={{ fontSize: '14px' }} />
                        <Text className='mt-2' text='Email Ids' fontWeight='bold' style={{ fontSize: '14px', color: '#757575' }} />
                        <Text text={corporateDetails?.corporateEmails || '-'}
                            fontWeight='700' style={{ fontSize: '14px' }} />
                    </Col>
                    <Col lg='2'>
                        <Button className="d-flex px-1" style={{ borderColor: '#BE1452', backgroundColor: '#FCDAE6', color: '#BE1452', borderRadius: '8', fontWeight: '500' }}
                            onClick={() => { history.push('/admin/corporate/editCorporate', { corporateId: corporateId }); }} >
                            <img className='p-0' src={pencilIcon} alt={''} style={{ width: '18px', height: '18px' }} />
                            Edit Details</Button>

                        <Buttons className="d-flex mt-2" name="Download MIS"
                            onClick={() => { setDownloadMISModalFlag(true) }} >
                        </Buttons>

                        {isSuperAdmin ?
                            <Buttons className="d-flex mt-2" name="Download Invoice"
                                onClick={() => { openInvoiceModal() }} >
                            </Buttons> : null}

                        <Text className="mt-3" text="Retention Period" fontWeight='bold' style={{ fontSize: '14px', color: '#757575' }} />
                        <Text text={corporateDetails?.retentionPeriod || "-"}
                            fontWeight='700' style={{ fontSize: '14px' }} />
                    </Col>
                </Row>
            </div>
            <CorporateProperty corporateId={corporateId} ></CorporateProperty>

            <Modal backdrop="static" onHide={() => { setDownloadMISModalFlag(false) }} show={downloadMISModalFlag} >
                <Modal.Header>
                    <Buttons
                        style={{ float: "right" }}
                        name="X"
                        size="small"
                        varient="secondary"
                        onClick={() => {
                            setDownloadMISModalFlag(false);
                        }}
                    ></Buttons>
                </Modal.Header>
                <Modal.Body>
                    <div>
                        <TextField
                            className="textFieldInput mt-1 w-100"
                            label="Email Id"
                            placeholder="Enter comma separated email ids"
                            multiline
                            maxRows={3}
                            value={emailForMISDownload}
                            error={errors?.emailList}
                            onChange={(e) => {
                                setEmailForMISDownload(e.target.value);
                            }}
                        />
                        <div className="w-100 mt-3 d-flex" style={{ justifyContent: "space-between" }}>

                            <TextField
                                className="textFieldInput mt-1"
                                style={{ width: '45%' }}
                                placeholder=""
                                InputLabelProps={{ shrink: true }}
                                type="date"
                                value={startDate}
                                label="Start Date"
                                required={true}
                                error={errors?.startDate}
                                onChange={(e) => { setStartDate(e.target.value) }}
                            />
                            <TextField
                                className="textFieldInput mt-1"
                                style={{ width: '45%' }}
                                placeholder=""
                                InputLabelProps={{ shrink: true }}
                                type="date"
                                value={endDate}
                                label="End Date"
                                required={true}
                                error={errors?.endDate}
                                onChange={(e) => { setEndDate(e.target.value) }}
                            />
                        </div>
                        <TextField
                            select
                            multiple
                            className="textFieldInput mt-3 w-100"
                            label="City"
                            value={city}
                            onChange={(e) => {
                                const value = e.target.value;
                                setCity(typeof value === 'string' ? value.split(',') : value);
                            }}
                            SelectProps={{
                                multiple: true,
                                renderValue: (selected) => selected.join(', ')
                            }}
                            required={true}
                            error={errors?.city}
                        >
                            {allCitiesWithId?.data?.map((cityItem) => (
                                <MenuItem
                                    key={cityItem.cityId}
                                    value={cityItem.cityName}
                                >
                                    <Checkbox
                                        checked={city.includes(cityItem.cityName)}
                                    />
                                    <ListItemText primary={cityItem.cityName} />
                                </MenuItem>
                            ))}
                        </TextField>
                    </div>
                </Modal.Body>
                <Modal.Footer className="d-flex" style={{ justifyContent: 'center' }}>
                    <Buttons name="Download MIS" onClick={() => { downloadMISFunc(); }} /> &nbsp;
                    <Buttons name="Send MIS Email" onClick={() => { sendMISEmailFunc(); }} />
                </Modal.Footer>
            </Modal>

            <Modal backdrop="static" onHide={() => { setInvoiceModalFlag(false) }} show={invoiceModalFlag} >
                <Modal.Header>
                    <Text text="Download Invoice" fontWeight="bold" style={{ fontSize: '16px' }} />
                    <Buttons
                        style={{ float: "right" }}
                        name="X"
                        size="small"
                        varient="secondary"
                        onClick={() => {
                            setInvoiceModalFlag(false);
                        }}
                    ></Buttons>
                </Modal.Header>
                <Modal.Body>
                    {/* quick month pick: type to filter ("mar", "03", "2025"), Enter to choose */}
                    <div className="w-100 d-flex" style={{ justifyContent: "space-between" }}>
                        <Autocomplete
                            style={{ width: '45%' }}
                            options={MONTH_NAMES}
                            filterOptions={filterMonthOptions}
                            value={invoiceMonth ? MONTH_NAMES[invoiceMonth.monthIndex] : null}
                            onChange={(e, month) => {
                                if (month) {
                                    selectInvoiceMonth(invoiceMonth ? invoiceMonth.year : invoiceBaseDate.getFullYear(),
                                        MONTH_NAMES.indexOf(month));
                                }
                            }}
                            autoHighlight
                            openOnFocus
                            disableClearable
                            renderInput={(params) => (
                                <TextField {...params} className="textFieldInput mt-1" label="Invoice Month"
                                    placeholder="Type, e.g. mar" InputLabelProps={{ shrink: true }} />
                            )}
                        />
                        <Autocomplete
                            style={{ width: '45%' }}
                            options={invoiceYearOptions}
                            value={invoiceMonth ? String(invoiceMonth.year) : null}
                            onChange={(e, year) => {
                                if (year) {
                                    selectInvoiceMonth(Number(year),
                                        invoiceMonth ? invoiceMonth.monthIndex : invoiceBaseDate.getMonth());
                                }
                            }}
                            autoHighlight
                            openOnFocus
                            disableClearable
                            renderInput={(params) => (
                                <TextField {...params} className="textFieldInput mt-1" label="Year"
                                    placeholder="Type, e.g. 25" InputLabelProps={{ shrink: true }} />
                            )}
                        />
                    </div>
                    <Text className="mt-1 mb-3" text="Type to filter, then press Enter. Sets the 1st to the last day of that month; change the dates below for any other period."
                        style={{ fontSize: '12px', color: '#8E878A' }} />
                    <div className="w-100 d-flex" style={{ justifyContent: "space-between" }}>
                        <TextField
                            className="textFieldInput mt-1"
                            style={{ width: '45%' }}
                            InputLabelProps={{ shrink: true }}
                            type="date"
                            value={invoiceFromDate}
                            label="Start Date"
                            required={true}
                            error={Boolean(invoiceErrors?.fromDate)}
                            helperText={invoiceErrors?.fromDate}
                            onChange={(e) => { setInvoiceFromDate(e.target.value) }}
                        />
                        <TextField
                            className="textFieldInput mt-1"
                            style={{ width: '45%' }}
                            InputLabelProps={{ shrink: true }}
                            type="date"
                            value={invoiceToDate}
                            label="End Date"
                            required={true}
                            error={Boolean(invoiceErrors?.toDate)}
                            helperText={invoiceErrors?.toDate}
                            onChange={(e) => { setInvoiceToDate(e.target.value) }}
                        />
                    </div>
                    <div className="w-100 mt-3">
                        <TextField
                            select
                            className="textFieldInput mt-1"
                            style={{ width: '45%' }}
                            InputLabelProps={{ shrink: true }}
                            label="GST"
                            value={invoiceTaxType}
                            onChange={(e) => { setInvoiceTaxType(e.target.value) }}
                        >
                            <MenuItem value="CGST_SGST">CGST 9% + SGST 9%</MenuItem>
                            <MenuItem value="IGST">IGST 18%</MenuItem>
                        </TextField>
                    </div>
                    {/* TODO invoice PDF / billing details - implement later
                    <div className="w-100 mt-3 d-flex" style={{ justifyContent: "space-between" }}>
                        <TextField
                            className="textFieldInput mt-1"
                            style={{ width: '45%' }}
                            InputLabelProps={{ shrink: true }}
                            label="Invoice No. (PDF)"
                            placeholder="SD/75/26-27"
                            inputProps={{ maxLength: 50 }}
                            value={invoiceNumber}
                            error={Boolean(invoiceErrors?.invoiceNumber)}
                            helperText={invoiceErrors?.invoiceNumber}
                            onChange={(e) => { setInvoiceNumber(e.target.value) }}
                        />
                        <TextField
                            className="textFieldInput mt-1"
                            style={{ width: '45%' }}
                            InputLabelProps={{ shrink: true }}
                            type="date"
                            label="Invoice Date (PDF)"
                            value={invoiceDate}
                            error={Boolean(invoiceErrors?.invoiceDate)}
                            helperText={invoiceErrors?.invoiceDate}
                            onChange={(e) => { setInvoiceDate(e.target.value) }}
                        />
                    </div>
                    */}
                    <Text className="mt-3" text="Monthly amount prorated by active days in each month, plus the selected GST (CGST 9% + SGST 9% for the same state, IGST 18% for another state)."
                        style={{ fontSize: '12px', color: '#8E878A' }} />
                </Modal.Body>
                <Modal.Footer className="d-flex" style={{ justifyContent: 'center' }}>
                    <Buttons name="Download CSV" onClick={() => { downloadInvoiceFunc("CSV"); }} />
                    {/* TODO invoice PDF / billing details - implement later
                    &nbsp;
                    <Buttons name="Download PDF" onClick={() => { downloadInvoiceFunc("PDF"); }} />
                    */}
                </Modal.Footer>
            </Modal>
        </>
    )
}

const mapStateToProps = ({ allCitiesWithId }) => ({ allCitiesWithId });

const actions = {
    getCorporateById, getAllCityWithId
}

export default compose(connect(mapStateToProps, actions))(CorporateDetails);
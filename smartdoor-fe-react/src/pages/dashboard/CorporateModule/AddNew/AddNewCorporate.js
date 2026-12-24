/** @format */

import { InputAdornment, MenuItem, Switch, TextField } from "@mui/material";
import React, { useEffect, useRef, useState } from "react";
import { Button, Col, Image, Row } from "react-bootstrap";
import Text from "../../../../shared/Text/Text";
import Buttons from "../../../../shared/Buttons/Buttons";
import cameraIcon from "../../../../assets/images/camra-icon.svg";
import CONSTANTS_STATUS from "../../../../common/helpers/ConstantsStatus";
import addIcon from '../../../../assets/svg/add.svg';
import { validateCorpUser, validateCorporate } from "../../../../common/validations";
import pencilIcon from '../../../../assets/svg/icon-edit.svg';
import { compose } from "redux";
import { addEditCorporate, addEditCorporateUser, delinkCorporateUser, getAllCorporateUser, getCorporateById, getCorporateEmailList, getCorporateUserHubList, getHubList, getPlansForCorporate, setCorporateEmailList, setCorporateVisitorKyc } from "../../../../common/redux/actions";
import { showErrorToast, showSuccessToast } from "../../../../common/helpers/Utils";
import ConfirmationModal from "../../../../shared/Modal/ConfirmationModal/ConfirmationModal";
import { connect } from "react-redux";
import { useHistory } from "react-router-dom/cjs/react-router-dom.min";
import Loader from "../../../../common/helpers/Loader";
import { Scale } from "devextreme-react/circular-gauge";

const AddNewCorporate = (props) => {
   const { getHubList, allHubList } = props;
   const [error, setError] = useState({});
   const [corporateId, setCorporateId] = useState(props?.location?.state?.corporateId !== undefined ? props?.location?.state?.corporateId : null);
   const [userErr, setUserErr] = useState({})
   const fileInputRef = useRef(null);
   const permissionList = CONSTANTS_STATUS.permissionList;
   const [corporateDetails, setCorporateDetails] = useState({
      logo: '',
      companyName: '',
      companyAddress: '',
      smartDoorPlanId: '',
      nonSmartDoorPlanId: '',
      corporateEmails: '',
      retentionPeriod: null
   });
   const [newUser, setNewUser] = useState({
      name: '',
      mobile: '',
      sdPosting: '',
      hubIdList: []
   });
   const [userList, setUserList] = useState([]);
   const [smartDoorPlanList, setSmartDoorPlanList] = useState([]);
   const [nonSmartDoorPlanList, setNonSmartDoorPlanList] = useState([]);
   const [addNewUserFlag, setAddNewUserFlag] = useState(false);
   const [addNewCorpFlag, setAddNewCorpFlag] = useState(true);
   const [editUserIndex, setEditUserIndex] = useState(null);
   const [selectedHub, setSelectedHub] = useState('');
   const [emailList, setEmailList] = useState('');
   // Verified KYC visits only: the value waiting for confirmation (null = none), and the call in progress
   const [kycChange, setKycChange] = useState(null);
   const [kycSaving, setKycSaving] = useState(false);

   const history = useHistory();

   const getPlans = async () => {
      await getPlansForCorporate({ planType: 'CORPORATE_PLAN', smartdoorPlan: false })
         .then(response => {
            if (response.status === 200) {
               setNonSmartDoorPlanList([...response?.data?.resourceData])
            }
         });
      await getPlansForCorporate({ planType: 'CORPORATE_PLAN', smartdoorPlan: true })
         .then(response => {
            if (response.status === 200) {
               setSmartDoorPlanList([...response?.data?.resourceData])
            }
         });
   }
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

   const fetchHubIdList = async (user) => {
      try {
         const response = await getCorporateUserHubList({ corporateUserId: user.userId });
         if (response?.data?.resourceData?.length === 0) {
            return [];
         } else {
            return response?.data?.resourceData?.map(element => element.hubId);
         }
      } catch (error) {
         console.error('Error fetching hub ID list:', error);
         return []; // Return empty array in case of error
      }
   };


   const getCorporateUser = async () => {
      try {
         const response = await getAllCorporateUser({ corporateId: corporateId });
         if (response?.status === 200) {
            let userlist = await Promise.all(
               response.data.resourceData.map(async (user) => ({
                  ...user,
                  sdPosting: user.sdPosting ? 'Smart Door Posting' : 'Non Smart Door Posting',
                  hubIdList: await fetchHubIdList(user),
               }))
            );
            setUserList(userlist);
         }
      } catch (error) {
         console.error('Error fetching corporate users:', error);
      }
   }

   useEffect(() => {
      if (corporateId !== null) {
         getCorprateDetails();
         getCorporateUser();
      }
      getPlans();
      getHubList();
      console.log(props)
   }, []);

   const addNewUser = async () => {
      const valid = await validateCorpUser(newUser);
      setUserErr(valid.errors)
      if (valid.isValid) {
         let userlist = [...userList];
         const userObj = {
            name: newUser.name,
            mobile: newUser.mobile,
            sdPosting: newUser.sdPosting === 'Smart Door Posting' ? true : false,
            corporateId: corporateId,
            hubIdList: newUser.hubIdList
         }
         const response = await addEditCorporateUser(userObj)
         if (response.status === 200) {
            userlist.push(newUser);
            setUserList([...userlist]);
            setNewUser(prevUser => ({ ...prevUser, name: '', mobile: '', sdPosting: '', hubIdList: [] }));
            setAddNewUserFlag(false);
            getCorporateUser();
            showSuccessToast("User added successfully");
         } else {
            showErrorToast(response.data.message);
            return null;
         }
      }
   }

   const editUser = async () => {
      const valid = await validateCorpUser(userList[editUserIndex]);
      setUserErr(valid.errors)
      if (valid.isValid) {
         let userlist = [...userList];
         const userObj = {
            userId: userList[editUserIndex].userId,
            name: userList[editUserIndex].name,
            mobile: userList[editUserIndex].mobile,
            sdPosting: userList[editUserIndex].sdPosting === 'Smart Door Posting' ? true : false,
            corporateId: corporateId,
            hubIdList: userList[editUserIndex].hubIdList
         }
         const response = await addEditCorporateUser(userObj)
         if (response.status === 200) {
            // setNewUser(prevUser => ({ ...prevUser, name: '', mobile: '', sdPosting: '' }));
            setAddNewUserFlag(false);
            setEditUserIndex(null);
            getCorporateUser();
            showSuccessToast("User edited successfully");
         } else {
            showErrorToast(response.data.message);
            return null;
         }
      }
   }

   const imageUpload = (e) => {
      const file = (e.target.files[0])
      if (file) {
         const reader = new FileReader();
         reader.onloadend = () => {
            setCorporateDetails(prevCorporate => ({ ...prevCorporate, logo: reader.result }));
         };
         reader.readAsDataURL(file);
      }

   }

   const createNewCorporate = async () => {
      console.log(corporateDetails)
      const valid = await validateCorporate(corporateDetails);
      setError(valid.errors);
      if (valid.isValid) {
         const response = await addEditCorporate(corporateDetails);
         if (response.status === 200) {
            setCorporateId(response?.data?.resourceData)
            showSuccessToast('Corporate added successfully');
            setAddNewCorpFlag(false);
         }
      }
   }

   // Saved on confirming, not with Save: the server copies it to every property of the corporate's users
   const applyVisitorKyc = async () => {
      const status = kycChange;
      setKycChange(null);
      setKycSaving(true);
      try {
         const response = await setCorporateVisitorKyc({ corporateId, status });
         if (response?.status === 200) {
            setCorporateDetails(prevCorporate => ({ ...prevCorporate, visitorKycRequired: status }));
            showSuccessToast(response?.data?.customMessage);
         } else {
            showErrorToast(response?.data?.message || "Please try again...");
         }
      } catch (error) {
         console.error("Error changing verified KYC visits:", error);
         showErrorToast("Please try again...");
      } finally {
         setKycSaving(false);
      }
   };

   const delinkUser = async (userId) => {
      try {
         const response = await delinkCorporateUser({ userId });

         if (response?.status === 200) {
            showSuccessToast(response?.data?.customMessage);

            setUserList((prevUserList) =>
               prevUserList.filter((user) => user.userId !== userId)
            );
         } else {
            showErrorToast("Please try again...");
         }
      } catch (error) {
         console.error("Error delinking user:", error);
         showErrorToast("Please try again...");
      }
   };

   return (
      <>
         <div className="bg-white border" style={{ overflowX: 'hidden' }}>
            <Text
               text={"Corporate Details"}
               fontWeight="bold"
               style={{ fontSize: "16px", marginLeft: "17px", marginTop: "10px" }}
            />
            <div className="ml-3 mb-5">
               <Row className="mt-2">
                  <Col lg='2'>
                     {corporateDetails.logo ?
                        <>
                           <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                              <img
                                 src={corporateDetails.logo}
                                 alt="Uploaded Logo"
                                 style={{ width: '100%', height: '80%' }}
                              />
                              <img
                                 src={pencilIcon}
                                 alt="Edit Icon"
                                 style={{
                                    position: 'absolute',
                                    top: '0px', // Adjust as necessary
                                    right: '0px', // Adjust as necessary
                                    width: '25px', // Adjust as necessary
                                    height: '25px', // Adjust as necessary
                                    cursor: 'pointer',
                                    backgroundColor: '#BE1452',
                                    borderRadius: '50%'
                                 }}
                                 onClick={(e) => {
                                    fileInputRef.current?.click();
                                 }}
                              />
                           </div>
                        </>
                        :
                        <Button
                           className="w-100 h-auto py-4"
                           style={{
                              color: "#949494",
                              borderStyle: 'dashed',
                              borderColor: error?.logo ? 'red' : '#E5E5E5',
                              borderWidth: '2px',
                              backgroundColor: "#FBFBFB",
                              marginTop: '7%'
                           }}
                           onClick={() => {
                              fileInputRef.current?.click();
                           }}
                        >

                           <img src={cameraIcon} alt="Camera Icon" />
                           <Text className="mb-1 mt-1" text="Upload logo" style={{ color: '#949494', fontSize: '16px' }} />

                        </Button>
                     }
                     <input
                        hidden
                        type="file"
                        ref={fileInputRef}
                        accept=".png, .jpg, .jpeg"
                        multiple={false}
                        onChange={(e) => imageUpload(e)}
                     />
                  </Col>
                  <Col lg='4'>
                     <TextField
                        className="w-100 ml-0 "
                        type="text"
                        error={error.companyName}
                        label="Company Name"
                        onChange={(e) => { setCorporateDetails({ ...corporateDetails, companyName: e.target.value }) }}
                        value={corporateDetails.companyName}
                     />

                     <TextField
                        className="w-100 ml-0 mt-3 "
                        select
                        multiple={false}
                        error={error.smartDoorPlanId}
                        label="SmartDoor Plan"
                        onChange={(e) => { setCorporateDetails({ ...corporateDetails, smartDoorPlanId: Number(e.target.value) }) }}
                        value={corporateDetails.smartDoorPlanId}
                     >
                        {smartDoorPlanList.map(element => (
                           <MenuItem key={element.id} value={element.id}>{element.planName}</MenuItem>
                        ))}
                     </TextField>
                  </Col>
                  <Col lg='6'>
                     <TextField
                        className="w-90 ml-0 "
                        type="text"
                        error={error.companyAddress}
                        label="Address"
                        onChange={(e) => { setCorporateDetails({ ...corporateDetails, companyAddress: e.target.value }) }}
                        value={corporateDetails.companyAddress}
                     />
                     <TextField
                        className="ml-0 mt-3 "
                        style={{ width: '65%' }}
                        select
                        error={error.nonSmartDoorPlanId}
                        multiple={false}
                        label="Non SmartDoor Plan"
                        onChange={(e) => { setCorporateDetails({ ...corporateDetails, nonSmartDoorPlanId: Number(e.target.value) }) }}
                        value={corporateDetails.nonSmartDoorPlanId}
                     >
                        {nonSmartDoorPlanList.map(element => (
                           <MenuItem key={element.id} value={element.id}>{element.planName}</MenuItem>
                        ))}
                     </TextField>
                  </Col>
               </Row>
               <Row>
                  <Col lg={2}></Col>
                  <Col lg={6} style={{ paddingInlineEnd: '0%' }}>
                     <TextField
                        className="w-100 mt-3"
                        label='Email'
                        placeholder="Please enter comma separated email Ids"
                        multiline
                        maxRows={3}
                        value={corporateDetails.corporateEmails}
                        onChange={(e) => { setCorporateDetails({ ...corporateDetails, corporateEmails: e?.target?.value }) }}>
                     </TextField>
                  </Col>
                  <Col lg={4} style={{ paddingInlineEnd: '0%' }}>
                     <TextField
                        className="w-90 mt-3"
                        label='Retention Period'
                        placeholder="Enter retention period in days"
                        type="number"
                        inputProps={{ min: 0 }}
                        InputProps={{
                           endAdornment: <InputAdornment position="end">Days</InputAdornment>,
                        }}
                        value={corporateDetails.retentionPeriod}
                        onChange={(e) => { setCorporateDetails({ ...corporateDetails, retentionPeriod: Number(e?.target?.value) }) }}>
                     </TextField>
                  </Col>
               </Row>
               {corporateId !== null ?
                  <Row>
                     <Col lg={2}></Col>
                     <Col lg={10} className="mt-3 d-flex align-items-start">
                        <Switch
                           checked={corporateDetails?.visitorKycRequired !== false}
                           color="warning"
                           disabled={kycSaving}
                           onChange={(e) => setKycChange(e.target.checked)}
                           inputProps={{ "aria-label": "Verified KYC visits only" }}
                        />
                        <div className="ml-1 mt-2">
                           <Text text="Verified KYC visits only" fontWeight="bold" style={{ fontSize: "14px" }} />
                           <Text
                              text="Changing this updates every property of this corporate. New properties start with it, and owners can still change their own property."
                              style={{ fontSize: "12px", color: "#949494" }}
                           />
                        </div>
                     </Col>
                  </Row>
                  : null}
               {kycChange !== null ?
                  <ConfirmationModal
                     title={`Turn ${kycChange ? "on" : "off"} verified KYC visits only for every property of this corporate? This replaces what owners have set.`}
                     cancelButtonName="Cancel"
                     primaryButtonName={kycChange ? "Turn on" : "Turn off"}
                     show={true}
                     handleClose={() => setKycChange(null)}
                     handlePerformAction={applyVisitorKyc}
                  />
                  : null}
               {addNewCorpFlag ?
                  <Buttons className='mr-5 mt-2' name={corporateId !== null ? 'Save' : 'Add Coprorate'} style={{ float: 'right' }} onClick={() => { createNewCorporate() }} />
                  : null}
            </div>

            <hr></hr>
            <Text
               text={"User Details"}
               fontWeight="bold"
               style={{ fontSize: "16px", marginLeft: "17px", marginBottom: '1%' }}
            />
            
            {userList.map((element, index) => (
               <>
                  <React.Fragment key={element.userId}>
                     <Row className="ml-1 mr-1" id={index}>
                        <Col lg="4" style={{ marginTop: "0%" }}>
                           <TextField
                              className="w-100 mt-2"
                              type="text"
                              id={index}
                              disabled={editUserIndex === index ? false : true}
                              label="Admin Name"
                              onChange={(e) => {
                                 const { value } = e.target;
                                 console.log(e)
                                 setUserList((prevUserList) => {
                                    let newList = [...prevUserList];
                                    newList[index] = {
                                       ...newList[index],
                                       name: value
                                    };
                                    return newList;
                                 });
                              }}
                              value={element.name}
                           />
                           <Text color="dangerText" size="xSmall" className="pt-2" text={""} />
                        </Col>
                        <Col lg="4" style={{ marginTop: "0%" }}>
                           <TextField
                              className="w-100 mt-2"
                              type="number"
                              id={index}
                              disabled={editUserIndex === index ? false : true}
                              label="Mobile Number"
                              InputProps={{
                                 startAdornment:
                                    <>
                                       <Text className='ml-2 mr-2' text={'+91'} style={{ fontSize: '16px' }} fontWeight={'500'} />
                                    </>
                              }}
                              onChange={(e) => {
                                 const { value } = e.target;
                                 console.log(e)
                                 setUserList((prevUserList) => {
                                    let newList = [...prevUserList];
                                    newList[index] = {
                                       ...newList[index],
                                       mobile: value
                                    };
                                    return newList;
                                 });
                              }}
                              value={element.mobile}
                           />
                           <Text color="dangerText" size="xSmall" className="pt-2" text={""} />
                        </Col>
                        <Col lg='4' style={{ paddingInlineEnd: '0%' }}>
                           <TextField
                              className="w-100 mt-2"
                              select
                              id={index}
                              disabled={editUserIndex === index ? false : true}
                              label="Posting Permission"
                              onChange={(e) => {
                                 const { value } = e.target;
                                 console.log(e)
                                 setUserList((prevUserList) => {
                                    let newList = [...prevUserList];
                                    newList[index] = {
                                       ...newList[index],
                                       sdPosting: e.target.value
                                    };
                                    return newList;
                                 });
                              }}
                              value={element.sdPosting} >
                              <MenuItem value='' disabled>select</MenuItem>
                              {permissionList.map(element => (
                                 <MenuItem key={element} value={element}>{element}</MenuItem>
                              ))}
                           </TextField>
                        </Col>
                        <Col lg='4' style={{ paddingInlineEnd: '0%' }}>
                           <TextField
                              className="w-100 mt-2"
                              select
                              multiple={true}
                              SelectProps={{
                                 multiple: true
                              }}
                              id={index}
                              disabled={editUserIndex === index ? false : true}
                              label="Assign Hub"
                              value={element.hubIdList || []}  // Ensure the value is an array
                              onChange={(e) => {
                                 const { value } = e.target;
                                 console.log(e)
                                 setUserList((prevUserList) => {
                                    let newList = [...prevUserList];
                                    newList[index] = {
                                       ...newList[index],
                                       hubIdList: typeof value === 'string' ? value.split(',') : value
                                    };
                                    return newList;
                                 });
                              }}
                           >
                              <MenuItem value='' disabled>select</MenuItem>
                              {allHubList?.data?.hubList?.map(element => (
                                 <MenuItem key={element.hubId} value={element.hubId}>
                                    {element.hubName}
                                 </MenuItem>
                              ))}
                           </TextField>

                        </Col>
                        <Col lg='1' className="d-flex align-items-center" style={{ alignItems: 'center' }}>
                           {editUserIndex !== index ?
                              <img id={index}
                                 src={pencilIcon}
                                 alt="Edit Icon"
                                 style={{
                                    // marginTop: '40%',
                                    width: '30px', // Adjust as necessary
                                    height: '30px', // Adjust as necessary
                                    cursor: 'pointer',
                                    backgroundColor: '#BE1452',
                                    borderRadius: '50%'
                                 }}
                                 onClick={() => { setEditUserIndex(index) }}
                              />
                              :
                              <Buttons id={index} disabled={false} name='Done' varient='primary'
                                 onClick={() => { editUser(); }} ></Buttons>
                           }
                        </Col>
                        <Col lg={2} className="d-flex align-items-center" style={{ alignItems: 'center' }} >
                           <Buttons name="Delink User" onClick={() => { delinkUser(element?.userId); }} />
                        </Col>
                     </Row>
                  </React.Fragment>

                  <hr />
               </>
            ))}
            {addNewUserFlag ?
               <>
                  <Row className="ml-1 mr-1" id={'newUser'}>
                     <Col lg="4" style={{ marginTop: "0%" }}>
                        <TextField
                           id="newUserName"
                           className="w-100 mt-4"
                           type="text"
                           error={userErr?.name}
                           label="Admin Name"
                           onInput={(e) => {
                              setNewUser(prevUser => ({ ...prevUser, name: e.target.value }))
                           }}
                           value={newUser.name}
                        />
                        <Text color="dangerText" size="xSmall" className="pt-2" text={""} />
                     </Col>
                     <Col lg="4" style={{ marginTop: "0%" }}>
                        <TextField
                           id="newUserMobile"
                           className="w-100 mt-4"
                           type="number"
                           label="Mobile Number"
                           error={userErr?.mobile}
                           InputProps={{
                              startAdornment:
                                 <>
                                    <Text className='ml-2 mr-2' text={'+91'} style={{ fontSize: '16px' }} fontWeight={'500'} />
                                 </>
                           }}
                           onInput={(e) => {
                              setNewUser(prevUser => ({ ...prevUser, mobile: e.target.value }));
                           }}
                           value={newUser.mobile}
                        />
                        <Text color="dangerText" size="xSmall" className="pt-2" text={""} />
                     </Col>
                     {/* <Col lg="4" style={{ marginTop: "0%" }}>
                        <TextField
                           id="newUserMobile"
                           className="w-100 mt-4"
                           type="email"
                           label="Email"
                           error={userErr?.email}
                           onInput={(e) => {
                              setNewUser(prevUser => ({ ...prevUser, email: e.target.value }));
                           }}
                           value={newUser.email}
                        />
                        <Text color="dangerText" size="xSmall" className="pt-2" text={""} />
                     </Col> */}
                     <Col lg='4' style={{ paddingInlineEnd: '0%' }}>
                        <TextField
                           id="newUserSDPosting"
                           className="w-100 mt-4"
                           select
                           label="Posting Permission"
                           error={userErr?.sdPosting}
                           onChange={(e) => {
                              setNewUser(prevUser => ({ ...prevUser, sdPosting: e.target.value }))
                           }}
                           value={newUser.sdPosting} >
                           <MenuItem value='' disabled>select</MenuItem>
                           {permissionList.map(element => (
                              <MenuItem key={element} value={element}>{element}</MenuItem>
                           ))}
                        </TextField>
                     </Col>
                     <Col lg='4' style={{ paddingInlineEnd: '0%' }}>
                        <TextField
                           className="w-100 mt-4"
                           select
                           multiple={true}
                           SelectProps={{
                              multiple: true
                           }}
                           error={userErr?.hubIdList}
                           label="Assign Hub"
                           value={newUser.hubIdList || []}  // Ensure the value is an array
                           onChange={(e) => {
                              console.log(e)
                              setNewUser(prevUser => ({ ...prevUser, hubIdList: e.target.value }))
                           }}
                        >
                           <MenuItem value='' disabled>select</MenuItem>
                           {allHubList?.data?.hubList?.map(element => (
                              <MenuItem key={element.hubId} value={element.hubId}>
                                 {element.hubName}
                              </MenuItem>
                           ))}
                        </TextField>
                     </Col>
                     {/* {index !== 0 ?
                              <Col lg='1'>
                                 <img src={deleteIcon} alt="" style={{ cursor: 'pointer', marginTop: '70%', height: '25px', width: '25px' }} onClick={() => { deleteUser(index) }}></img>
                              </Col>
                              : null} */}
                  </Row>
                  <Button className="mr-1" style={{ float: 'right', backgroundColor: '#BE1452', color: 'white', border: 'none' }}
                     onClick={() => { addNewUser(); }}>Submit</Button>
                  <Button className="mr-1" style={{ float: 'right', backgroundColor: '#BE1452', color: 'white', border: 'none' }}
                     onClick={() => { setAddNewUserFlag(false) }}>Cancel</Button>
                  <hr className="mt-5" />
               </>
               : null}
            <Button className="d-flex py-1 ml-3 mb-2" style={{ color: '#BE1452', backgroundColor: '#F8F3F5', borderColor: '#DED6D9' }}
               onClick={() => { setAddNewUserFlag(true) }} disabled={!addNewUserFlag && corporateId !== null ? false : true} >
               <div style={{
                  width: '20px',
                  height: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
               }}>
                  <Image src={addIcon} style={{ width: '20px' }} />
               </div>
               <Text text={'Add More User'} fontWeight='bold' style={{ fontSize: '12px', color: '#BE1452' }} />
            </Button>
            <hr className="mt-4" />
            <div className="ml-3 mt-1 mb-3 ">
               <Row>
                  <Col lg='4' style={{ paddingInlineEnd: '0%' }}>
                     <TextField
                        placeholder="Select hub to fetch emails"
                        className="w-100 mt-2"
                        select
                        multiple={true}
                        SelectProps={{
                           multiple: false
                        }}
                        label="Select Hub"
                        value={selectedHub}  // Ensure the value is an array
                        onChange={async (e) => {
                           console.log(e)
                           setSelectedHub(e.target.value);
                           const response = await getCorporateEmailList({ hubId: e.target.value, corporateId: corporateId })
                           if (response.status === 200) {
                              setEmailList(response.data.resourceData || '');
                           } else {
                              showErrorToast("Unable to fetch email list")
                           }
                        }}
                     >
                        <MenuItem value='' disabled>select</MenuItem>
                        {allHubList?.data?.hubList?.map(element => (
                           <MenuItem key={element.hubId} value={element.hubId}>
                              {element.hubName}
                           </MenuItem>
                        ))}
                     </TextField>
                  </Col>
                  <Col lg='6' style={{ paddingInlineEnd: '0%' }}>
                     <TextField
                        className="w-100 mt-2"
                        label='Email'
                        multiline
                        maxRows={3}
                        value={emailList}
                        onChange={(e) => { setEmailList(e.target.value); }}>
                     </TextField>
                  </Col>
                  <Col lg={2} className="">
                     <Buttons size='small' className='mt-4 py-1' disabled={!addNewUserFlag && corporateId !== null ? false : true} name='Assign Email List' varient='primary'
                        onClick={async () => {
                           // if (emailList.trim().length === 0) {
                           //    showErrorToast("Please enter valid email list....")
                           //    return null;
                           // }
                           await setCorporateEmailList({ corporateId: corporateId, hubId: selectedHub, emailList: emailList })
                              .then((response) => {
                                 if (response.status === 200) {
                                    setSelectedHub('');
                                    setEmailList('')
                                    showSuccessToast("Email list set successfully...");
                                 } else {
                                    showErrorToast("Please try again...");
                                 }
                              });
                        }} style={{ Scale: '1.3' }} ></Buttons>
                  </Col>
               </Row>
            </div>
            <hr className="mt-5" />
            <div className="d-flex ml-3 mb-2">
               <Buttons disabled={!addNewUserFlag && corporateId !== null ? false : true} name='Done' varient='primary' className='col-2 py-2'
                  onClick={() => { history.goBack(); }} ></Buttons>
            </div>

         </div>
      </>
   );
};

const mapStateToProps = ({ allHubList }) => ({ allHubList });
const actions = {
   getAllCorporateUser,
   getHubList
}

export default compose(connect(mapStateToProps, actions))(AddNewCorporate);

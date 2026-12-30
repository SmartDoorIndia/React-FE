/** @format */

import { useState, useEffect, useCallback } from "react";
import { connect, useDispatch } from "react-redux";
import { Row, Col, Modal, Card, Form, Button } from "react-bootstrap";
import ImageSliderComponent from "./ImageSliderComponent";
import Buttons from "../../../shared/Buttons/Buttons";
import userImg from "../../../assets/svg/avatar_sml.svg";
import mailIcon from "../../../assets/images/mail-icon.svg";
import {
   getPropertyDetails,
   getPropertyAnalyticsByPropertyId,
   deletePropertyImage,
   addImage,
   getCameraUserToken,
   getContactSensor,
   getSmartLockData,
   getContactSensorLogin,
   getContactSensorDeviceDetails,
   doorClosed,
   remoteUnlock,
   remoteOTP,
   deletePropertyById,
   getPropertyPlanDetails,
   uploadImage,
   restorePropertyById,
   getAllDeletedProperties,
   getAllProperties,
   getNonSDProperties,
   approveProperty,
   setContactLead,
   removeContactLead,
   addEditKeyDescription,
   chargeVisitCoins,
} from "../../../common/redux/actions";
import * as Actions from "../../../common/redux/types";
import MapComponent from "../../../shared/Map/MapComponent";
import Loader from "../../../common/helpers/Loader";
import { Link } from "react-router-dom";
import {
   showErrorToast,
   formateDate,
   ToolTip,
   setPrice,
   showSuccessToast,
} from "../../../common/helpers/Utils";
import "./PropertyDoc.scss";
import MessageModal from "../../../shared/Modal/MessageModal/MessageModal";
import DownArrow from "../../../assets/svg/DownArrow.svg";
import UpArrow from "../../../assets/svg/UpArrow.svg";
import Text from "../../../shared/Text/Text";
import Image from "../../../shared/Image/Image";
import Constants from "../../../common/helpers/Constants";
import requestLockApi from "../../../common/services/lockServices";
import cameraServicesApi from "../../../common/services/cameraServices";
import AesAlgo from "../../../camera-related/aesAlgorithm";
import SignatureAlgo from "../../../camera-related/signatureAlgorithm";
import TimeStampAlgo from "../../../camera-related/timeMilis";
import QrModal from "../../../shared/Modal/QrModal/QrModal";
import { useHistory, useLocation } from "react-router-dom/cjs/react-router-dom.min";
import { Switch, TextField } from "@mui/material";
import reviewIcon from "../../../assets/svg/reviewIcon.svg";
import { getLocalStorage } from "../../../common/helpers/Utils";
import PostingFields from "../../../common/helpers/PostingFields";
import editIcon from "../../../assets/svg/pencilIcon.svg";
import coinsIcon from "../../../assets/images/coinStack.png";
import SimApprovalCheckModal from "../SimModule/SimApprovalCheckModal";
import DeviceHistory from "./DeviceHistory/DeviceHistory";
import OwnershipHistory from "./PropertyTransfer/OwnershipHistory";
import InstallationVerificationCard from "./InstallationVerificationCard";
import PropertyRemarksCard from "./PropertyRemarksCard";
import './propertDetails.scss';

const PropertyDetails = (props) => {
   const {
      getPropertyAnalyticsByPropertyId,
      propertyAnalyticsData,
      module,
      getAllDeletedProperties,
      deletedPropertyData,
      getAllProperties,
      allPropertyData,
      getNonSDProperties,
      allNonSDProperties,
   } = props;
   // A new tab (e.g. a property ID link on Property Transfer) has no router state, so fall back to
   // ?propertyId=&userId= in the URL.
   const queryParams = new URLSearchParams(props.location.search);
   const propertyId = props.location.state?.propertyId || Number(queryParams.get("propertyId")) || "";
   const userId = props.location.state?.userId || Number(queryParams.get("userId")) || "";
   const menuName = props.location.state ? props.location.state.menuName || "" : "";
   const isDeleted = props.location.state ? props.location.state.isDeleted : null;
   const [loading, setLoading] = useState(true);
   const [propertyData, setpropertyData] = useState({});
   // const [societyUserData, setSocietyUserData] = useState({})
   const history = useHistory();
   const [show, setShow] = useState(false);
   const [showMsgModal, setShowMsgModal] = useState(false);
   const [showQrModal, setShowQrModal] = useState(false);
   const [showMore, setShowMore] = useState(false);
   const [ownerId, setOwnerId] = useState("");
   const [ownerName, setOwnerName] = useState("");
   const [cameraData, setCameraData] = useState([]);
   const [showCameraDD, setShowCameraDD] = useState(false);
   const [cameraSno, setCameraSno] = useState("");
   // const [imageData, setImageData] = useState({
   //    propertyId: propertyId,
   //    propertyDocs: [],
   //    propertyImage: [],
   // });
   const [imageLoader, setImageLoader] = useState(false);
   const [censorData, setCensorData] = useState({});
   const [smartdoorBattery, setSmartdoorBattery] = useState("");
   const [smartlockAdminPassCode, setSmartlockAdminPassCode] = useState("");
   const [door_status, setDoor_status] = useState("");
   const [censorBattery_status, setCensorBattery_status] = useState("");
   const [smartLockData, setSmartLockData] = useState("");
   const [qrData, setQrData] = useState({});
   const [showQr, setShowQr] = useState(false);
   const [currentPlanData, setCurrentPlanData] = useState({});
   const [upgradePlanData, setUpgradePlanData] = useState([]);
   const [visitorReviewList, setVisitorReviewList] = useState([]);
   const userData = getLocalStorage("authData");
   const dispatch = useDispatch();
   const [specList, setSpecList] = useState([]);
   const [confirmHideModal, setConfirmHideModal] = useState(false);
   const [showContactLeadModal, setShowContactLeadModal] = useState(false);
   const [showKeyDescModal, setShowKeyDescModal] = useState(false);
   const [keyDescText, setKeyDescText] = useState("");
   const [keyDescSaving, setKeyDescSaving] = useState(false);
   // property being checked for camera SIMs before approval; null keeps the check closed
   const [simCheckPropertyId, setSimCheckPropertyId] = useState(null);
   const [contactLeadMobile, setContactLeadMobile] = useState("");
   const [contactLeadSaving, setContactLeadSaving] = useState(false);
   const [showRemoveContactLeadModal, setShowRemoveContactLeadModal] = useState(false);
   const [editVisitCoinsFlag, setEditVisiCoinsFlag] = useState(false);
   const [visitCoins, setVisitCoins] = useState(null);

   const batteryStatusCensor = (censorBatteryStatus) => {
      if (censorBatteryStatus === 0) {
         return "75-100";
      } else if (censorBatteryStatus === 1) {
         return "50-75";
      } else if (censorBatteryStatus === 2) {
         return "25-50";
      } else if (censorBatteryStatus === 3) {
         return "0-25";
      } else {
         return "Unknown battery status";
      }
   };

   const _getContactSensor = useCallback(
      async (propertyId) => {
         try {
            // console.log(" not a basic plan");
            const result_data = await getContactSensor({ propertyId });
            let access_token_device;
            if (result_data.data.status === 200 && result_data.data.resourceData) {
               setCensorData(result_data.data.resourceData);
               // console.log("result_data.data.resourceData: CENSOR:", result_data.data.resourceData);
               //   const censor_login_result = await cameraServicesApi("POST", {
               //     "email":"sd176@smartdoor.com",
               //     "password":"smartdoor@176"
               // }
               // , `https://77dfrqoarc.execute-api.us-east-2.amazonaws.com/dev/user/login`);
               //getContactSensorLogin
               const censor_login_result = await getContactSensorLogin({
                  email: result_data?.data?.resourceData?.email,
                  password: result_data?.data?.resourceData?.password,
               });
               // console.log("censor_login_result", censor_login_result);
               if (
                  censor_login_result.data.status === 200 &&
                  censor_login_result.data.resourceData
               ) {
                  const cersor_device_data = JSON.parse(censor_login_result.data.resourceData);
                  // console.log("cersor_device_data:", cersor_device_data);
                  if (cersor_device_data.statusCode === 200) {
                     access_token_device = cersor_device_data.result.accessToken;

                     // console.log("access_token_device:", access_token_device);
                     //   const get_censor_data = await cameraServicesApi("GET", {Authorization: `Bearer ${access_token_device}` }
                     // , `https://77dfrqoarc.execute-api.us-east-2.amazonaws.com/dev/user/devices/${result_data?.data?.resourceData?.serialNumber}`);
                     try {
                        const get_censor_data = await getContactSensorDeviceDetails({
                           id: result_data?.data?.resourceData?.serialNumber,
                           token: access_token_device,
                        });
                        if (get_censor_data.status === 200 && get_censor_data.data.resourceData) {
                           let censorObj = JSON.parse(get_censor_data.data.resourceData);
                           // console.log("censorObj:", censorObj);
                           setDoor_status(censorObj?.door_status === 0 ? "Open" : "Closed");
                           setCensorBattery_status(batteryStatusCensor(censorObj?.battery_status));
                        }
                     } catch (err) {
                        console.log("Unexpected Error , please try again later.");
                     }
                  }
               }
            }
         } catch (err) {
            showErrorToast("Unexpected Error.");
         }
      },
      [propertyId, getPropertyDetails]
   );

   const _getSmartLockData = useCallback(async () => {
      try {
         const result_data = await getSmartLockData({ id: propertyId });
         if (result_data.data.status === 200 && result_data.data.resourceData) {
            setSmartdoorBattery(result_data?.data?.resourceData?.lockPowerPercentage);
            setSmartlockAdminPassCode(result_data?.data?.resourceData?.smartlockAdminPasscode);
            setSmartLockData(result_data?.data?.resourceData);
            setShowQr(true);
            setTimeout(() => {
               console.log("smart lock data after update");
            }, 3000);
         }
      } catch (err) {
         showErrorToast("Unexpected Error.");
      }
   }, [propertyId, getPropertyDetails]);

   // getPropertyDetails()
   const _getPropertyDetails = useCallback(async () => {
      await getPropertyDetails({ propertyId: props?.history?.location?.state?.propertyId, userId: userId })
         .then((response) => {
            // console.log("resp data => ", response);
            setLoading(false);

            if (response.data) {
               if (response.data.resourceData && response.data.status === 200) {
                  setpropertyData(response.data.resourceData);
                  setOwnerId(response.data.resourceData.miscellaneousDetails.postedById);
                  setOwnerName(response.data.resourceData.miscellaneousDetails.ownerName);
                  setVisitorReviewList(response.data.resourceData.visitorReviewList);
                  setVisitCoins(response.data.resourceData.miscellaneousDetails?.visitCoins);
                  _getSmartLockData({ propertyId });
                  dispatch({
                     type: Actions.BASIC_DETAILS_SUCCESS,
                     data: response.data.resourceData.basicDetails,
                  });
                  dispatch({
                     type: Actions.ADDRESS_DETAILS_SUCCESS,
                     data: response.data.resourceData.address,
                  });
                  dispatch({
                     type: Actions.SPEC_DETAILS_SUCCESS,
                     data: response.data.resourceData.specs,
                  });
                  dispatch({
                     type: Actions.PRICING_DETAILS_SUCCESS,
                     data: response.data.resourceData.pricing,
                  });
                  dispatch({
                     type: Actions.UPLOAD_IMAGES_SUCCESS,
                     data: response.data.resourceData.uploads,
                  });
                  dispatch({
                     type: Actions.TERMS_CONDITIONS_SUCCESS,
                     data: response.data.resourceData.terms,
                  });
                  if (Object.keys(response.data.resourceData.basicDetails)?.length !== 0) {
                     let speclist = [];
                     let fields = response.data.resourceData.basicDetails;
                     if (fields?.propertyType === "Residential") {
                        if (fields?.propertySubType === "PG/Co-iving") {
                           speclist =
                              PostingFields.postingFieldsObject[fields.propertyCategory][
                                 fields.stageOfProperty
                              ][fields.propertyType]["Pg"][fields.guestHouseOrPgPropertyType].Specs;
                        } else {
                           speclist =
                              PostingFields.postingFieldsObject[fields.propertyCategory][
                                 fields.stageOfProperty
                              ][fields.propertyType][fields.propertySubType].Specs;
                        }
                     } else if (fields?.propertyType === "Commercial") {
                        speclist =
                           PostingFields.postingFieldsObject[fields.propertyCategory][
                              fields.stageOfProperty
                           ][fields.propertyType].Specs;
                     }
                     setSpecList(speclist);
                  }
                  // if (!response.data.resourceData.basicPlan) _getContactSensor(propertyId);
               }
            }
         })
         .catch((error) => {
            setLoading(false);
            console.log("error", error);
         });
   }, []);

   const _getPropertyPlanDetailsById = useCallback(() => {
      getPropertyPlanDetails({ propertyId: propertyId })
         .then((response) => {
            if (response.data) {
               if (response.data.resourceData && response.data.status === 200) {
                  // console.log(response.data.resourceData);
                  setCurrentPlanData(response?.data?.resourceData?.currentPlanData);
                  setUpgradePlanData(response?.data?.resourceData?.upgradePlanData);
               }
            }
         })
         .catch((error) => {
            console.log("error", error);
         });
   });

   const deleteImageHandler = useCallback(
      (docId) => {
         // console.log(docId, "doc id");
         deletePropertyImage({ docId: docId })
            .then((response) => {
               // setLoading(false);
               if (response.data) {
                  if (response.data.resourceData) {
                     _getPropertyDetails();
                     getPropertyAnalyticsByPropertyId({ propertyId: propertyId });
                     // setpropertyData(response.data.resourceData);
                  }
               }
            })
            .catch((error) => {
               // setLoading(false);
               console.log("error", error);
            });
      },
      [getPropertyDetails]
   );

   const handleDeviceInterface = async (camera_sno) => {
      var userAccessToken;
      var deviceToken;
      var liveFeed_url;
      let result = await requestLockApi(
         "POST",
         {
            sns: [camera_sno],
            userId: "",
         },
         "https://tks.xmeye.net/v2/device/token/00000011673509759382/b712b4d786d71bd6f2d8ffb80478734a.rs"
      );
      // console.log(result, "Result- device interface");
      if (result.code === 2000) {
         deviceToken = result.data[0].token;
         const timeStamp_Algo = new TimeStampAlgo();
         const aes_Algo = new AesAlgo();
         const signature_Algo = new SignatureAlgo();
         const timeMillis = timeStamp_Algo.getTimMillis();
         // console.log("timeMillis:", timeMillis);
         const user = aes_Algo.encryptWithAES(
            aes_Algo.keyFilter("00000011673509759382", `${Constants.CAMERA_APP_SECRET}`),
            "domsdcamera1@gmail.com"
         );
         const pass = aes_Algo.encryptWithAES(
            aes_Algo.keyFilter("00000011673509759382", `${Constants.CAMERA_APP_SECRET}`),
            "Domsd@123"
         );
         // console.log(`data user = ${user.toUpperCase()}`);
         // console.log(`data pass = ${pass.toUpperCase()}`);
         const signatureData = signature_Algo.getEncryptStr(
            `${Constants.CAMERA_UUID}`,
            `${Constants.CAMERA_APP_KEY}`,
            `${Constants.CAMERA_APP_SECRET}`,
            "00000011673509759382",
            `${Constants.CAMERA_MOVE_CARD}`
         );
         // console.log("signatureData:", signatureData);

         const tokenResult = await getCameraUserToken({
            account: "58D59FAAECE240D42E5835558B3ABC97F1F688D11398534FFD786F477F40D4BC",
            password: "B81409395A1E34333396EFB9FF78C0DB",
            signature: "c33647c28800ea2ef46bab84843d6fbc",
            timemilis: "00000011673509759382",
         });
         // console.log(tokenResult.data.resourceData, "tokenResult");
         if (tokenResult.data.resourceData.length) {
            let decoded = decodeURIComponent(tokenResult.data.resourceData);
            const decodedObj = JSON.parse(decoded);
            // console.log("decodedObj:", decodedObj);
            if (decodedObj.code === 2000 && Object.keys(decodedObj).length) {
               userAccessToken = decodedObj?.data?.accessToken;
               // console.log("userAccessToken:", userAccessToken, "deviceToken:", deviceToken);
               const livefeeds_result = await cameraServicesApi(
                  "POST",
                  {
                     mediaType: "hls",
                     channel: "0",
                     stream: "0",
                     protocol: "ts",
                     username: "admin",
                     devPwd: "",
                     userToken:
                        "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJycyIsImFwcEtleSI6ImZhM2FhMTZiZTAwODFkZjYzZDBjZTVjZDM1MTIzMTEwIiwiZXhwIjoxNjgwMjY1OTcxLCJ0eXBlIjoiY29tIiwiYWNjb3VudCI6ImU0ODM4ZWY4ZmQ4YjRkZDE5MGRmYTE3Yjg3ZTc5NDlkIn0.KRz5BRm782zck0X1YYv8vpEqZarsb5-JMUBEDKEZeRc.1",
                     // "userToken": userAccessToken
                  },
                  `https://rds.bcloud365.net/v2/rtc/device/livestream/${deviceToken}`
               );
               // console.log("livefeeds_result", livefeeds_result);
               if (livefeeds_result.code === 2000) {
                  liveFeed_url = livefeeds_result.data.url;
                  // fetch(livefeeds_result.data.url, {
                  //   headers: {Authentication: `Bearer ${userAccessToken}`}
                  // })
                  // fetch(livefeeds_result.data.url)
                  // .then(response_res => console.log("responese@:", response_res))
                  // // .then( json => console.log(JSON.stringify(json)))
                  // .catch( error => console.error(error))
                  // showErrorToast(livefeeds_result.msg)
               } else {
                  showErrorToast(livefeeds_result.msg);
               }
            } else {
               showErrorToast("Unexpected Error, please try again later!");
            }
         }
      }
   };

   // const handleViewRecording = async () => {
   //    try {
   //       const result = await getCameraDevice({ propertyid: propertyId });
   //       if (result.data.status === 200) {
   //          console.log("camera Data is :", result.data.resourceData);
   //          setCameraData(result.data.resourceData);
   //          setShowCameraDD(true);
   //       }
   //    } catch (err) {
   //       console.log("err:", err);
   //    }
   // };

   const fileUpload = (event) => {
      // if (event.target.files && event.target.files[0]) {
      //    let reader = new FileReader();
      //    reader.onload = (e) => {
      //       console.log(e.target.result, "target.result");
      //       // this.setState({ builderPropertyImg: e.target.result });
      //    };
      //    reader.readAsDataURL(event.target.files[0]);
      // }
      // console.log(event.target.files[0], "after upload files");

      // const imageData = {
      //    propertyId: propertyId,
      //    propertyDocs: [],
      //    propertyImage: [
      //       {
      //          docId: null,
      //          docName: "",
      //          docURL: "",
      //       },
      //    ],
      // };
      // this.setState({ imageUrl: event.target.files[0] });
      if (event.target.files.length > 0) {
         // setImageLoader(true);
         // ReactS3Client.uploadFile(event.target.files[0], event.target.files[0].name)
         //    .then((data) => {
         //       console.log("data", data);
         //       const property_image = [];
         //       property_image.push({
         //          docId: null,
         //          docName: "",
         //          docURL: data.location,
         //       });
         //       const image_data = {
         //          ...imageData,
         //          propertyDocs: [],
         //          propertyImage: property_image,
         //       };
         //       // setImageData({})
         //       addImage(
         //          image_data
         //          // ...imageData,
         //          //  propertyId:propertyId,
         //          //  propertyImage: [...propertyImage],
         //          //  propertyImage:[
         //          //   {...iZgeData.propertyImage,docURL: data.location}

         //          // ],
         //       )
         //          .then((response) => {
         //             setLoading(false);
         //             if (response.data) {
         //                if (response.data.resourceData) {
         //                   setImageLoader(false);
         //                   // setpropertyData(response.data.resourceData);
         //                   // setOwnerId(response.data.resourceData.postedById)
         //                   _getPropertyDetails();
         //                }
         //             }
         //             // console.log('responseSocietyDetails', response);
         //             // console.log('owner id', ownerId)
         //          })
         //          .catch((error) => {
         //             setImageLoader(false);
         //             setLoading(false);
         //             console.log("error", error);
         //          });
         //       // addBuilderProject({ ...builderPropertyData, imageUrl: data.location })
         //       //    .then((response) => {
         //       //       if (response.data && response.data.status === 200) {
         //       //          this.props.history.push("/admin/builder-property");
         //       //       }
         //       //    })
         //       //    .finally(() => {
         //       //       this.setState({ disableSave: false });
         //       //    });
         //    })
         //    .catch((err) => {
         //       // addBuilderProject({ ...builderPropertyData, imageUrl: "" })
         //       //    .then((response) => {
         //       //       if (response.data && response.data.status === 200) {
         //       //          this.props.history.push("/admin/builder-property");
         //       //       }
         //       //    })
         //       //    .finally(() => {
         //       //       this.setState({ disableSave: false });
         //       //    });
         //    });
         if (event.target.files.length > 10) {
            alert("Please select up to 10 files only.");
            return;
         }

         const imageData = {
            propertyId: propertyId,
            propertyDocs: [],
            draft: false,
            partial: false,
            propertyImage: [
               {
                  docId: null,
                  docName: "",
                  docURL: "",
               },
            ],
         };
         if (event.target.files.length > 0) {
            setImageLoader(true);
            let formData = new FormData();
            const maxSizeInBytes = 15 * 1024 * 1024; // 10MB
            Array.from(event.target.files).map((file) => {
               if (file.size > maxSizeInBytes) {
                  showErrorToast("File must be less than 15MB...");
                  return;
               }
            });
            let fileList = [];
            for (let i = 0; i < event.target.files.length; i++) {
               fileList.push(event.target.files[i]);
               formData.append("file", event.target.files[i]);
            }
            formData.append("id", propertyData.smartdoorPropertyId);
            formData.append("enumType", "PROPERTY_IMAGES");
            uploadImage(formData)
               .then((response) => {
                  setImageLoader(true);
                  if (response.data.status === 200) {
                     const property_image = [];
                     for (let i = 0; i < response.data.resourceData.length; i++) {
                        property_image.push({
                           docId: null,
                           docName: "",
                           docURL: response.data.resourceData[i],
                        });
                     }
                     const image_data = {
                        ...imageData,
                        propertyDocs: [],
                        propertyImage: property_image,
                     };
                     addImage(image_data)
                        .then((response) => {
                           setLoading(false);
                           setImageLoader(false);
                           if (response.data) {
                              if (response.data.resourceData) {
                                 setImageLoader(false);
                                 _getPropertyDetails();
                              }
                           }
                        })
                        .catch((error) => {
                           setImageLoader(false);
                           setLoading(false);
                           console.log("error", error);
                        });
                     showSuccessToast(response.data.customMessage);
                  }
               })
               .catch((error) => {
                  setImageLoader(false);
                  setLoading(false);
                  console.log("error", error);
               });
            // console.log(event.target.files[0], "end file");
         }
      }
   };

   const qrGenerator = (slData) => {
      // console.log(slData, "slData for qr");
      const data = {
         // accessToken: slData.accessToken,
         // lockId: slData.lockId,
         // lockmac: slData.lockmac,
         encLockDeviceId: slData.encryptedId,
         // propertyId: slData.propertyId,
      };
      setQrData(data, () => {
         console.log("QR data");
      });
      setShowQrModal(true);
   };
   const handleCloseQrModal = () => {
      setShowQrModal(false);
   };

   useEffect(() => {
      _getPropertyDetails();
      getPropertyAnalyticsByPropertyId({ propertyId: propertyId });
      _getPropertyPlanDetailsById();
   }, [propertyId, _getPropertyDetails, getPropertyAnalyticsByPropertyId]);

   const handleClose = () => setShow(false);
   const handleShow = () => setShow(true);
   const handleCloseMsgModal = () => setShowMsgModal(false);
   const handleshowMsgModal = () => setShowMsgModal(true);

   const doorClose = useCallback(async (smartLockData) => {
      try {
         const timeStamp_Algo = new TimeStampAlgo();
         const timeMillis = timeStamp_Algo.getTimMillis();
         let currentTimeMs = Date.now();

         let doorCloseData = {
            clientId: "1145ea4053bc4cfe894ce24ac53f3b22",
            accessToken: smartLockData.accessToken,
            lockId: smartLockData.lockId,
            date: currentTimeMs,
         };
         const result_data = await doorClosed(doorCloseData);
         if (result_data.data.status === 200 && result_data.data.resourceData) {
            let doorOpenResponse = JSON.parse(result_data.data.resourceData);
            // console.log("doorOpenResponse:", doorOpenResponse);
            if (doorOpenResponse.errcode === 0) {
               setDoor_status("Open");
            }

            // _getContactSensor(propertyId);
            // console.log("doorClose result_data.data.resourceData:", result_data.data.resourceData);
            // setSmartdoorBattery(result_data?.data?.resourceData?.lockPowerPercentage)
            //   setCensorData(result_data.data.resourceData)
            //   const censor_login_result = await cameraServicesApi("POST", {
            //     "email":"sd176@smartdoor.com",
            //     "password":"smartdoor@176"
            // }
            // , `https://77dfrqoarc.execute-api.us-east-2.amazonaws.com/dev/user/login`);

            // console.log( "censor_login_result" , censor_login_result )
            // }
         }
      } catch (err) {
         showErrorToast("Unexpected Error.");
      }
   }, []);

   const showCameraButton = () => {
      if (propertyAnalyticsData?.data?.basicPlan === false) {
         return (
            <div className="cameraIcon">
               {propertyData.basicPlan ? null : (
                  <>
                     {/* <Image src={CameraRecording} /> */}
                     {/* <Image src={CameraRecording} /> */}
                     {/* <span className='cameraText'>View Camera Recording</span> */}

                     {/* { <Text
                        className="fw500 ml-2"
                        size="Small"
                        color="primaryColor"
                        text={"View Camera Recording"}
                        onClick={() => handleViewRecording()}
                     /> } */}
                  </>
               )}{" "}
            </div>
         );
      }
   };

   const [remoteUnlockResponse, setRemoteUnlockresponse] = useState({});
   const [remoteOTPResponse, setRemoteOTPresponse] = useState({});
   const [showRemoteUnlockModal, setShowRemoteUnlockModal] = useState(false);
   const [showRemoteOTPModal, setShowRemoteOTPModal] = useState(false);
   const [remoteUnlockErr, setRemoteUnlockErr] = useState(false);
   const [remoteOTPErr, setRemoteOTPErr] = useState(false);

   const remoteUnLock = async () => {
      let map = {
         propertyId: propertyId,
         userId: ownerId,
         consumer_requested: false,
      };
      const response = await remoteUnlock(map);
      if (response?.status === 200) {
         setRemoteUnlockresponse(response.data.resourceData);
         remoteUnlockShow();
      } else {
         setRemoteUnlockresponse(response?.data);
         setRemoteUnlockErr(true);
      }
   };

   const remoteUnlockShow = () => {
      setShowRemoteUnlockModal(true);
   };
   const remoteUnlockHide = () => {
      setShowRemoteUnlockModal(false);
   };
   const remoteOTPShow = () => {
      setShowRemoteOTPModal(true);
   };
   const remoteOTPHide = () => {
      setShowRemoteOTPModal(false);
   };
   const remoteOtp = async () => {
      let map = {
         propertyId: propertyId,
         userId: ownerId,
         consumer_requested: false,
      };
      const response = await remoteOTP(map);
      const otpData = response?.data?.resourceData;
      if (response?.status === 200 && otpData?.errmsg) {
         // TTLock answers 200 with errcode/errmsg when it cannot issue the OTP (e.g. lock offline)
         setRemoteOTPresponse({ message: otpData.errmsg });
         setRemoteOTPErr(true);
      } else if (response?.status === 200) {
         setRemoteOTPresponse(otpData);
         remoteOTPShow();
      } else {
         setRemoteOTPresponse(response?.data);
         setRemoteOTPErr(true);
      }
   };
   let deletedList = [];
   let PropertyList = [];

   const handleDelete = async () => {
      const response = await deletePropertyById({ propertyId });
      if (response?.data?.status === 200) {
         showSuccessToast("Property deleted successfully");
         await getAllDeletedProperties({
            city: "",
            zipcode: "",
            location: "",
            pageSize: 8,
            pageNo: 1,
            userId: userData.userid,
            searchString: "",
            propertyId: null,
            fromDate: "",
            toDate: "",
            defaultSort: false,
            defaultSortId: "propertyId",
            defaultSortFieldId: 1,
         });
         await getNonSDProperties({
            city: allNonSDProperties?.data?.city,
            zipcode: "",
            location: "",
            pageSize: allNonSDProperties?.data?.rowsPerPage,
            pageNo: allNonSDProperties?.data?.currentPage,
            userId: userData.userid,
            searchString: allNonSDProperties?.data?.searchStr,
            propertyId: allNonSDProperties?.data?.propertyId,
            fromDate: allNonSDProperties?.data?.fromDate,
            toDate: allNonSDProperties?.data?.toDate,
            defaultSort: allNonSDProperties?.data?.defaultSort,
            defaultSortId: allNonSDProperties?.data?.defaultSortId,
            defaultSortFieldId: allNonSDProperties?.data?.defaultSortFieldId,
         }).then((response) => {
            setConfirmHideModal(false);
            // console.log(response);
            PropertyList = response?.data?.resourceData;
         });
         if (menuName === "NonSDProperties") {
            handleSortedData();
         }
         await getAllProperties({
            city: allPropertyData?.data?.city,
            zipcode: "",
            location: "",
            pageSize: allPropertyData?.data?.rowsPerPage,
            pageNo: allPropertyData?.data?.currentPage,
            userId: userData.userid,
            searchString: allPropertyData?.data?.searchStr,
            propertyId: allPropertyData?.data?.propertyId,
            smartLockProperty: false,
            propertyStatus: allPropertyData?.data?.propertyStatus,
            fromDate: allPropertyData?.data?.fromDate,
            toDate: allPropertyData?.data?.toDate,
            defaultSort: allPropertyData?.data?.defaultSort,
            defaultSortId: allPropertyData?.data?.defaultSortId,
            defaultSortFieldId: allPropertyData?.data?.defaultSortFieldId,
         }).then((response) => {
            // console.log(response);
            PropertyList = response?.data?.resourceData;
         });
         if (menuName === "Properties") {
            handleSortedData();
         }
      } else {
         showErrorToast("Property deletion failed");
      }
   };

   const handleRestore = async () => {
      const response = await restorePropertyById({ propertyId });
      if (response?.data?.status === 200) {
         let type = null;
         if (deletedPropertyData?.data?.smartLockProperty === "SMARTDOOR") {
            type = true;
         } else if (deletedPropertyData?.data?.smartLockProperty === "NON SMARTDOOR") {
            type = false;
         }
         await getAllDeletedProperties({
            city: deletedPropertyData?.data?.city,
            zipcode: "",
            location: "",
            pageSize: deletedPropertyData?.data?.rowsPerPage,
            pageNo: deletedPropertyData?.data?.currentPage,
            userId: userData.userid,
            searchString: deletedPropertyData?.data?.searchStr,
            propertyId: deletedPropertyData?.data?.propertyId,
            smartLockProperty: type,
            propertyStatus: deletedPropertyData?.data?.propertyStatus,
            fromDate: deletedPropertyData?.data?.fromDate,
            toDate: deletedPropertyData?.data?.toDate,
            defaultSort: deletedPropertyData?.data?.defaultSort,
            defaultSortId: deletedPropertyData?.data?.defaultSortId,
            defaultSortFieldId: deletedPropertyData?.data?.defaultSortFieldId,
         }).then((response) => {
            // console.log(response);
            deletedList = response.data.resourceData;
         });
         await getNonSDProperties({
            city: "",
            zipcode: "",
            location: "",
            pageSize: 8,
            pageNo: 1,
            userId: userData.userid,
            searchString: "",
            searchString: null,
            fromDate: "",
            toDate: "",
            defaultSort: false,
            defaultSortId: "propertyId",
            defaultSortFieldId: 1,
         });
         await getAllProperties({
            city: "",
            zipcode: "",
            location: "",
            pageSize: 8,
            pageNo: 1,
            userId: userData.userid,
            searchString: "",
            propertyId: null,
            smartLockProperty: null,
            propertyStatus: null,
            fromDate: "",
            toDate: "",
            defaultSort: false,
            defaultSortId: "propertyId",
            defaultSortFieldId: 1,
         });
         showSuccessToast("Property restored successfully");
         handleSortedData();
         // if (menuName === 'DeletedProperties') {
         //    history.push("/admin/deleted-unlisted-property")
         // }
      } else {
         showErrorToast("Property restored failed");
      }
   };

   const handleBackButton = () => {
      if (localStorage.getItem("autoRefresh") === "Yes") {
         if (menuName === "Properties") {
            history.push("/admin/property");
         } else if (menuName === "NonSDProperties") {
            history.push("/admin/nonsdproperty");
         } else if (menuName === "DeletedProperties") {
            history.push("/admin/deleted-unlisted-property");
         }
      } else if (localStorage.getItem("autoRefresh") === "No") {
         if (menuName === "Properties") {
            history.push("/admin/property");
         } else if (menuName === "NonSDProperties") {
            history.push("/admin/nonsdproperty");
         } else if (menuName === "DeletedProperties") {
            history.push("/admin/deleted-unlisted-property");
         }
      }
   };

   const handleApproveProperty = (skipFlag) => {
      if (propertyData.smartdoorPropertyId) {
         approveProperty({ propertyId: propertyData.smartdoorPropertyId, skipFlag: skipFlag })
            .then((response) => {
               if (response.data && response.status === 200) {
                  _getPropertyDetails();
                  let type = null;
                  if (allPropertyData?.data?.smartLockProperty === "SMARTDOOR") {
                     type = true;
                  } else if (allPropertyData?.data?.smartLockProperty === "NON SMARTDOOR") {
                     type = false;
                  } else {
                     type = null;
                  }
                  if (menuName === "NonSDProperties") {
                     getNonSDProperties({
                        city: allNonSDProperties?.data?.city,
                        zipcode: "",
                        location: "",
                        pageSize: allNonSDProperties?.data?.rowsPerPage,
                        pageNo: allNonSDProperties?.data?.currentPage,
                        userId: userData.userid,
                        searchString: allNonSDProperties?.data?.searchStr,
                        propertyId: allNonSDProperties?.data?.propertyId,
                        fromDate: allNonSDProperties?.data?.fromDate,
                        toDate: allNonSDProperties?.data?.toDate,
                        defaultSort: allNonSDProperties?.data?.defaultSort,
                        defaultSortId: allNonSDProperties?.data?.defaultSortId,
                        defaultSortFieldId: allNonSDProperties?.data?.defaultSortFieldId,
                     }).then((response) => {
                        // console.log(response);
                        PropertyList = response.data.resourceData;
                     });
                  } else if (menuName === "Properties") {
                     getAllProperties({
                        city: allPropertyData?.data?.city,
                        zipcode: "",
                        location: "",
                        pageSize: allPropertyData?.data?.rowsPerPage,
                        pageNo: allPropertyData?.data?.currentPage,
                        userId: userData.userid,
                        searchString: allPropertyData?.data?.searchStr,
                        propertyId: allPropertyData?.data?.propertyId,
                        smartLockProperty: type,
                        propertyStatus: allPropertyData?.data?.propertyStatus,
                        fromDate: allPropertyData?.data?.fromDate,
                        toDate: allPropertyData?.data?.toDate,
                        defaultSort: allPropertyData?.data?.defaultSort,
                        defaultSortId: allPropertyData?.data?.defaultSortId,
                        defaultSortFieldId: allPropertyData?.data?.defaultSortFieldId,
                     }).then((response) => {
                        // console.log(response);
                        if(response?.status === 200) {
                           PropertyList = response.data.resourceData;
                        }
                     });
                  }
                  handleSortedData(false);
               } else {
                  // e.g. 409 when a 4G / PIR camera of a Smart Door property still has no SIM
                  showErrorToast(response?.data?.message || "Property could not be approved, please try again.");
               }
            })
            .catch((err) => {
               console.log(err);
            });
      }
   };

   // Smart Door properties first go through the SIM check, which approves once every 4G / PIR
   // camera has a SIM; other properties are approved straight away
   const handleApproveClick = () => {
      if (propertyData.miscellaneousDetails?.smartLockProperty === true) {
         setSimCheckPropertyId(propertyData.smartdoorPropertyId);
      } else {
         handleApproveProperty(true);
      }
   };

   // miscellaneousDetails.postedById reflects the contact lead once one is set - the real
   // owner is always in actualOwnerId regardless, so comparing the two tells us whether a
   // lead is currently active without needing another API call.
   const realOwnerId = propertyData?.miscellaneousDetails?.actualOwnerId;
   const hasContactLead =
      !!realOwnerId && propertyData?.miscellaneousDetails?.postedById !== realOwnerId;

   const openKeyDescModal = () => {
      setKeyDescText(propertyData?.miscellaneousDetails?.keyDescription || "");
      setShowKeyDescModal(true);
   };

   const handleSaveKeyDesc = () => {
      const keyDescription = keyDescText.trim();
      const isEdit = !!propertyData?.miscellaneousDetails?.keyDescription;
      // the field is optional: nothing entered and nothing saved before means nothing to do
      if (!keyDescription && !isEdit) {
         setShowKeyDescModal(false);
         return;
      }
      setKeyDescSaving(true);
      addEditKeyDescription({
         propertyId: propertyData.smartdoorPropertyId || propertyId,
         keyDescription,
      })
         .then((response) => {
            setKeyDescSaving(false);
            if (response?.data?.status === 200) {
               showSuccessToast(
                  !keyDescription
                     ? "Key description removed successfully"
                     : isEdit
                     ? "Key description updated successfully"
                     : "Key description added successfully"
               );
               setShowKeyDescModal(false);
               _getPropertyDetails();
            }
         })
         .catch(() => {
            setKeyDescSaving(false);
         });
   };

   const openContactLeadModal = () => {
      setContactLeadMobile("");
      setShowContactLeadModal(true);
   };

   const handleSaveContactLead = () => {
      if (!contactLeadMobile || contactLeadMobile.trim().length !== 10) {
         showErrorToast("Enter a valid 10-digit mobile number");
         return;
      }
      setContactLeadSaving(true);
      setContactLead({
         propertyId: propertyData.smartdoorPropertyId,
         ownerId: realOwnerId,
         mobile: contactLeadMobile.trim(),
      })
         .then((response) => {
            setContactLeadSaving(false);
            if (response?.data?.status === 200) {
               showSuccessToast(
                  hasContactLead ? "Contact lead updated successfully" : "Contact lead added successfully"
               );
               setShowContactLeadModal(false);
               _getPropertyDetails();
            }
         })
         .catch(() => {
            setContactLeadSaving(false);
         });
   };

   const handleRemoveContactLead = () => {
      removeContactLead({
         propertyId: propertyData.smartdoorPropertyId,
         ownerId: realOwnerId,
      })
         .then((response) => {
            if (response?.data?.status === 200) {
               showSuccessToast("Contact lead removed successfully");
               setShowRemoveContactLeadModal(false);
               _getPropertyDetails();
            }
         })
         .catch(() => {
            setShowRemoveContactLeadModal(false);
         });
   };

   const handleSortedData = (isGoBack) => {
      let filteredItems = [];
      if (menuName === "Properties") {
         filteredItems = [...PropertyList];
      } else if (menuName === "NonSDProperties") {
         filteredItems = [...PropertyList];
      } else if (menuName === "DeletedProperties") {
         filteredItems = [...deletedList];
      }
      const sorted = [...filteredItems].sort((a, b) => {
         if (props.location?.state?.defaultSortId === "propertyId") {
            if (props.location?.state?.defaultSort === true) {
               return a["propertyId"] - b["propertyId"]; // Example sorting logic
            } else {
               return b["propertyId"] - a["propertyId"]; // Example sorting logic for descending order
            }
         } else if (props.location?.state?.defaultSortId === "postedDate") {
            const dateA = new Date(a["postedDate"]);
            const dateB = new Date(b["postedDate"]);

            if (props.location?.state?.defaultSort === true) {
               return dateA - dateB;
            } else {
               return dateB - dateA;
            }
         }
      });
      // console.log(sorted);
      filteredItems = [...sorted];
      if (menuName === "Properties") {
         dispatch({
            type: Actions.PROPERTY_MODULE_SUCCESS,
            data: {
               propertyData: [...sorted],
               records: allPropertyData?.data?.records,
               currentPage: allPropertyData?.data?.currentPage,
               rowsPerPage: allPropertyData?.data?.rowsPerPage,
               searchStr: allPropertyData?.data?.searchStr,
               propertyId: allPropertyData?.data?.propertyId,
               city: allPropertyData?.data?.city,
               location: allPropertyData?.data?.location,
               smartLockProperty: allPropertyData?.data?.smartLockProperty,
               propertyStatus: allPropertyData?.data?.propertyStatus,
               fromDate: allPropertyData?.data?.fromDate,
               toDate: allPropertyData?.data?.toDate,
               defaultSort: allPropertyData?.data?.defaultSort,
               defaultSortId: allPropertyData?.data?.defaultSortId,
            },
         });
         if (isGoBack !== false) {
            history.push("/admin/property", {
               defaultSort: props.location.state.defaultSort,
               defaultSortId: props.location.state.defaultSortId,
            });
         }
      } else if (menuName === "NonSDProperties") {
         dispatch({
            type: Actions.NON_SD_PROPERTIES_SUCCESS,
            data: {
               propertyData: [...sorted],
               records: allNonSDProperties?.data?.records,
               currentPage: allNonSDProperties?.data?.currentPage,
               rowsPerPage: allNonSDProperties?.data?.rowsPerPage,
               searchStr: allNonSDProperties?.data?.searchStr,
               propertyId: allNonSDProperties?.data?.propertyId,
               city: allNonSDProperties?.data?.city,
               location: allNonSDProperties?.data?.location,
               smartLockProperty: allNonSDProperties?.data?.smartLockProperty,
               propertyStatus: allNonSDProperties?.data?.propertyStatus,
               fromDate: allNonSDProperties?.data?.fromDate,
               toDate: allNonSDProperties?.data?.toDate,
               defaultSort: allNonSDProperties?.data?.defaultSort,
               defaultSortId: allNonSDProperties?.data?.defaultSortId,
            },
         });
         if (isGoBack !== false) {
            history.push("/admin/nonsdproperty");
         }
      } else if (menuName === "DeletedProperties") {
         dispatch({
            type: Actions.DELETED_PROPERTY_DATA_SUCCESS,
            data: {
               propertyData: [...sorted],
               records: deletedPropertyData?.data?.records,
               currentPage: deletedPropertyData?.data?.currentPage,
               rowsPerPage: deletedPropertyData?.data?.rowsPerPage,
               searchStr: deletedPropertyData?.data?.searchStr,
               propertyId: deletedPropertyData?.data?.propertyId,
               city: deletedPropertyData?.data?.city,
               location: deletedPropertyData?.data?.location,
               smartLockProperty: deletedPropertyData?.data?.smartLockProperty,
               propertyStatus: deletedPropertyData?.data?.propertyStatus,
               fromDate: deletedPropertyData?.data?.fromDate,
               toDate: deletedPropertyData?.data?.toDate,
               defaultSort: props.location?.state?.defaultSort,
               defaultSortId: props.location?.state?.defaultSortId,
            },
         });
         history.push("/admin/deleted-unlisted-property");
      }
   };

   const editVisitCoins = async () => {
      if (Number(visitCoins) < 0) {
         showErrorToast("Please enter valid number of coins");
         return null;
      }
      const response = await chargeVisitCoins({ propertyId: propertyId, visitCoins: visitCoins });
      if (response?.status === 200) {
         setpropertyData(prevData => ({
            ...prevData,
            miscellaneousDetails: {
               ...prevData.miscellaneousDetails,
               visitCoins
            }
         }));
         setEditVisiCoinsFlag(false);
      }
   }
   return (
      <>
         {Object.keys(propertyData).length > 0 ? (
            <>
               {menuName !== "" ? (
                  <Buttons
                     type="button"
                     size={"medium"}
                     color={"secondary"}
                     varient="disable"
                     name="Back"
                     onClick={() => {
                        handleBackButton();
                     }}
                  ></Buttons>
               ) : null}
               <div className="container" style={{ height: "84vh", overflowY: "auto" }}>
                  <Row className="mt-3">
                     <Col md={8}>
                        {propertyData.uploads?.propertyImages?.length > 0 ? (
                           <ImageSliderComponent
                              imagesArr={propertyData.uploads.propertyImages}
                              deleteImageHandler={deleteImageHandler}
                              fileUpload={fileUpload}
                              imageLoader={imageLoader}
                           />
                        ) : (
                           <ImageSliderComponent
                              fileUpload={fileUpload}
                              imageLoader={imageLoader}
                           />
                        )}
                        <div className="my-0 pb-3 border-bottom">
                           <h5 className="d-flex justify-content-between font-weight-bold mb-0">
                              <div
                                 className="d-grid"
                                 style={{
                                    minWidth: 0,
                                    overflowWrap: "break-word",
                                    wordBreak: "break-word",
                                 }}
                              >
                                 <Text
                                    size="large"
                                    fontWeight="mediumbold"
                                    color="secondry-color"
                                    text={`${propertyData.address.houseNumber || "-"}${propertyData.address.towerName
                                       ? `, ${propertyData.address.towerName}`
                                       : ""
                                       }, ${propertyData.address.otherSociety || "-"}`}
                                 />

                                 <Text
                                    className="fw500"
                                    size="Small"
                                    fontWeight="smbold"
                                    color="secondry-color"
                                    text={propertyData.address.locality || "-"}
                                 />
                              </div>

                              <div className="d-grid">
                                 {propertyData?.miscellaneousDetails?.isCorporateProperty ?
                                    <>
                                       <Text
                                          className="fw500"
                                          size="Small"
                                          fontWeight="smbold"
                                          color="secondry-color"
                                          text={"Bids starting from"}
                                       />
                                    </>
                                    : null}
                                 <Text
                                    size="large"
                                    fontWeight="mediumbold"
                                    color="secondry-color"
                                    text={
                                       propertyData.basicDetails?.propertyCategory === "Selling"
                                          ? `${setPrice(propertyData.pricing?.propertyRate)}`
                                          : `${setPrice(propertyData.pricing?.propertyRate)}/month`
                                    }
                                 />
                                 {!propertyData?.miscellaneousDetails?.isCorporateProperty ?
                                    <Text
                                       className="fw500"
                                       size="Small"
                                       fontWeight="smbold"
                                       color="secondry-color"
                                       text={propertyData.basicDetails?.propertyCategory}
                                    />
                                    : null}
                              </div>
                           </h5>
                        </div>
                     </Col>
                     <Col md={4} className="mb-3">
                        <div className="bg-white rounded px-3 py-3 border">
                           {/* {showCameraDD ? (
                                 <select
                                    class="form-select"
                                    aria-label="Default select example"
                                    className="select-dd"
                                    onChange={(e) => {
                                       setCameraSno(e.target.value);
                                       handleDeviceInterface(e.target.value);
                                    }}
                                 >
                                    <option selected>Select camera</option>
                                    {cameraData.length
                                       ? cameraData.map((cItem, cIndx) => {
                                          return (
                                             <option value={cItem.uuId} key={cIndx}>{`camera ${cIndx + 1
                                                } (${cItem.nickName})`}</option>
                                          );
                                       })
                                       : ""}
                                 </select>
                              ) : (
                                 ""
                              )} */}

                           {propertyData?.miscellaneousDetails?.isCorporateProperty &&
                              propertyData?.miscellaneousDetails?.corporateLogo && (
                                 <div className="corporate-brand-card">
                                    <div className="corporate-brand-header">
                                       <span>Corporate Property</span>
                                    </div>

                                    <div className="corporate-brand-logo">
                                       <img
                                          src={propertyData.miscellaneousDetails.corporateLogo}
                                          alt="Corporate Logo"
                                       />
                                    </div>
                                 </div>
                              )
                           }
                           <div className="d-flex justify-content-end">
                              {(userData.roleName === "SUPER ADMIN" || userData.roleName === "SALES ADMIN" || userData.roleName === "INSTALLATION ADMIN") &&
                                 propertyData.miscellaneousDetails.status === "UNDER REVIEW" &&
                                 propertyData?.miscellaneousDetails?.deleted === false ? (
                                 <>
                                    <Buttons
                                       name="Approve"
                                       varient="primary"
                                       size="xSmall"
                                       style={{
                                          width: "100px",
                                          height: "28px",
                                          textAlign: "center",
                                       }}
                                       color="white"
                                       onClick={handleApproveClick}
                                    />{" "}
                                    &nbsp; &nbsp;
                                 </>
                              ) : null}
                              {userData.roleName === "SUPER ADMIN" ? (
                                 <Link
                                    to={{
                                       pathname: "/admin/chat-history",
                                       state: {
                                          userId: userData.userid,
                                          ownerId: ownerId,
                                          ownerName: ownerName,
                                          receiverRoleId: propertyData?.miscellaneousDetails?.ownerRoleId,
                                       },
                                    }}
                                 >
                                    <Buttons
                                       style={{ float: "left" }}
                                       name="Chat"
                                       varient="primary"
                                       size="xSmall"
                                       color="white"
                                       className=" mb-1"
                                    />
                                 </Link>
                              ) : null}
                           </div>
                           <div className="d-flex mt-2">
                              {propertyData.miscellaneousDetails?.smartLockProperty === true && showQr === true ? (
                                 <>
                                    <Buttons
                                       onClick={() => qrGenerator(smartLockData)}
                                       name="Print QR"
                                       varient="primary"
                                       size="xSmall"
                                       color="white"
                                       className="mt-1 mb-1"
                                    />{" "}
                                    &nbsp;&nbsp;
                                 </>
                              ) : null}

                              {propertyData.miscellaneousDetails?.smartLockProperty === true &&
                                 propertyData.miscellaneousDetails?.deleted === false && showQr === true &&
                                 (userData.roleName === "SUPER ADMIN" || userData.roleName === "INSTALLATION ADMIN") ? (
                                 <>
                                    <Link
                                       to={{
                                          pathname: "/admin/property/property-devices",
                                          state: {
                                             propertyId: propertyData.smartdoorPropertyId,
                                             smartLockData: smartLockData,
                                             propertyDocsResp: propertyData.uploads,
                                             userId: userId,
                                          },
                                       }}
                                    >
                                       <Buttons
                                          style={{ float: "right" }}
                                          name="Show Device Data"
                                          varient="primary"
                                          size="xSmall"
                                          color="white"
                                          className="mt-1 mb-1"
                                       />
                                    </Link>
                                 </>
                              ) : null}
                           </div>

                           <div className="d-flex mt-2">
                              {propertyData.miscellaneousDetails?.smartLockProperty === true &&
                                 propertyData?.miscellaneousDetails?.deleted === false &&
                                 showQr === true &&
                                 userData.roleName === "SUPER ADMIN" ? (
                                 <>
                                    <Buttons
                                       style={{ float: "right" }}
                                       name="Remote Unlock"
                                       varient="primary"
                                       size="xSmall"
                                       color="white"
                                       className=""
                                       onClick={() => {
                                          remoteUnLock();
                                       }}
                                    />{" "}
                                    &nbsp; &nbsp;
                                    <Buttons
                                       style={{ float: "right" }}
                                       name="Remote OTP"
                                       varient="primary"
                                       size="xSmall"
                                       color="white"
                                       className=""
                                       onClick={() => {
                                          remoteOtp();
                                       }}
                                    />
                                 </>
                              ) : null}
                           </div>
                           <div className="d-flex mt-2">
                              {(userData.roleName === "SUPER ADMIN" || userData.roleName === "INSTALLATION ADMIN") ? (
                                 <>
                                    <Buttons
                                       style={{ float: "left" }}
                                       name="Edit Property"
                                       varient="primary"
                                       size="xSmall"
                                       color="white"
                                       className="mb-2"
                                       onClick={() => {
                                          localStorage.setItem("autoRefresh", "Yes");
                                          let miscellaneousDetailsDto =
                                             propertyData.miscellaneousDetails;
                                          if (
                                             propertyData.miscellaneousDetails.status !== null
                                          ) {
                                             miscellaneousDetailsDto.draft = false;
                                          }
                                          history.push(
                                             "/admin/property/property-details/EditPost",
                                             {
                                                existingDetails: {
                                                   propertyId: propertyData.smartdoorPropertyId,
                                                   saveFlag: true,
                                                },
                                                miscellaneousDetails: miscellaneousDetailsDto,
                                             }
                                          );
                                       }}
                                    />{" "}
                                    &nbsp; &nbsp;
                                 </>
                              ) : null}
                              {userData.roleName === "MARKETING EXECUTIVE" &&
                                 propertyData.miscellaneousDetails.status !== "APPROVED" ? (
                                 <>
                                    <Buttons
                                       style={{ float: "left" }}
                                       name="Edit Property"
                                       varient="primary"
                                       size="xSmall"
                                       color="white"
                                       className=""
                                       onClick={() => {
                                          localStorage.setItem("autoRefresh", "Yes");
                                          let miscellaneousDetailsDto =
                                             propertyData.miscellaneousDetails;
                                          if (
                                             propertyData.miscellaneousDetails.status !== null
                                          ) {
                                             miscellaneousDetailsDto.draft = false;
                                          }
                                          history.push(
                                             "/admin/property/property-details/EditPost",
                                             {
                                                existingDetails: {
                                                   propertyId: propertyData.smartdoorPropertyId,
                                                   saveFlag: true,
                                                },
                                                miscellaneousDetails: miscellaneousDetailsDto,
                                             }
                                          );
                                       }}
                                    />
                                 </>
                              ) : null}
                              {isDeleted === false &&
                                 userData.roleName === "MARKETING EXECUTIVE" &&
                                 propertyData.miscellaneousDetails.status !== "APPROVED" ? (
                                 <>
                                    <Buttons
                                       style={{ float: "left" }}
                                       name="Hide"
                                       varient="primary"
                                       size="xSmall"
                                       color="white"
                                       className="bg-danger"
                                       onClick={() => {
                                          setConfirmHideModal(true);
                                       }}
                                    />
                                 </>
                              ) : (
                                 <></>
                              )}
                              {isDeleted === false && (userData.roleName === "SUPER ADMIN" || userData.roleName === "INSTALLATION ADMIN") ? (
                                 <>
                                    <Buttons
                                       style={{ float: "left" }}
                                       name="Hide"
                                       varient="primary"
                                       size="xSmall"
                                       color="white"
                                       className=" mb-2 bg-danger"
                                       onClick={() => {
                                          setConfirmHideModal(true);
                                       }}
                                    />
                                 </>
                              ) : (
                                 <></>
                              )}
                              {isDeleted === true && (userData.roleName === "SUPER ADMIN" || userData.roleName === "INSTALLATION ADMIN") ? (
                                 <>
                                    <Buttons
                                       style={{ float: "left" }}
                                       name="Restore"
                                       varient="primary"
                                       size="xSmall"
                                       color="white"
                                       className="mb-2 bg-danger"
                                       onClick={() => {
                                          handleRestore();
                                       }}
                                    />
                                 </>
                              ) : (
                                 <></>
                              )}
                           </div>

                           {(userData.roleName === "SUPER ADMIN" || userData.roleName === "INSTALLATION ADMIN") && realOwnerId ? (
                              <div
                                 className="mt-2 mb-2 p-3"
                                 style={{ border: "1px solid #DED6D9", borderRadius: "6px" }}
                              >
                                 <div className="d-flex justify-content-between align-items-center">
                                    <div>
                                       <Text
                                          size="xSmall"
                                          fontWeight="mediumbold"
                                          color="secondryColor"
                                          text="Contact Lead"
                                       />
                                       {hasContactLead ? (
                                          <div className="mt-1">
                                             <Text
                                                size="Small"
                                                color="secondryColor"
                                                text={
                                                   (propertyData.miscellaneousDetails.postedByName || "") +
                                                   " · " +
                                                   (propertyData.miscellaneousDetails.postedByMobile || "")
                                                }
                                             />
                                          </div>
                                       ) : (
                                          <div className="mt-1">
                                             <Text size="Small" color="TaupeGrey" text="No contact lead set" />
                                          </div>
                                       )}
                                    </div>
                                    <div className="d-flex">
                                       <Buttons
                                          name={hasContactLead ? "Update" : "Add"}
                                          varient="primary"
                                          size="xSmall"
                                          color="white"
                                          className="mr-2"
                                          onClick={() => {
                                             openContactLeadModal();
                                          }}
                                       />
                                       {hasContactLead ? (
                                          <Buttons
                                             name="Delete"
                                             varient="primary"
                                             size="xSmall"
                                             color="white"
                                             className="bg-danger"
                                             onClick={() => {
                                                setShowRemoveContactLeadModal(true);
                                             }}
                                          />
                                       ) : null}
                                    </div>
                                 </div>
                              </div>
                           ) : null}

                           <Text
                              className="fw500 mt-2"
                              size="xSmall"
                              color="TaupeGrey"
                              text="Description"
                           />

                           <Text
                              className="fw500"
                              size="Small"
                              color="secondry-color"
                              text={propertyAnalyticsData.data.description || ""}
                           />

                           <div className="mapLocation my-3">

                              <div style={{ height: "120px", overflow: "hidden" }}>
                                 <MapComponent
                                    p_lat={propertyData.address.latitude}
                                    p_lng={propertyData.address.longitude}
                                 />
                              </div>
                              <hr />
                           </div>

                           <div className="d-grid">
                              {/* <span>Analytics</span> */}
                              <Text
                                 size="large"
                                 fontWeight="mediumbold"
                                 color="secondry-color"
                                 text={"Analytics"}
                              />

                              {/* <small className="fs-12 d-block mt-1 fw500">{(propertyAnalyticsData.data.registerdOn === null) ? 'Published On: - ' : `Published On: ${formateDate(propertyAnalyticsData.data.registerdOn) || '-'}`}</small> */}
                              <Text
                                 className="fw500"
                                 size="Small"
                                 fontWeight="semibold"
                                 color="secondry-color"
                                 text={
                                    propertyAnalyticsData.data.registerdOn === null
                                       ? "Published On: - "
                                       : `Published On: ${formateDate(
                                          propertyAnalyticsData.data.registerdOn
                                       ) || "-"
                                       }`
                                 }
                              />
                           </div>

                           <table className="w-100">
                              <tbody>
                                 <tr className="bg-white">
                                    <td className="pl-0 ">
                                       <Text
                                          size="xSmall"
                                          fontWeight="fw500"
                                          color="TaupeGrey"
                                          text={"Users Visited"}
                                       />
                                       <Text
                                          size="Small"
                                          fontWeight="mediumbold"
                                          color="secondry-color"
                                          text={propertyData.miscellaneousDetails.userVisited || '0'}
                                       />
                                    </td>
                                    <td className="p-2">
                                       <Text
                                          size="xSmall"
                                          fontWeight="fw500"
                                          color="TaupeGrey"
                                          text={"Favorited"}
                                       />
                                       <Text
                                          size="Small"
                                          fontWeight="mediumbold"
                                          color="secondry-color"
                                          text={propertyData.miscellaneousDetails.favouriteCount || '0'}
                                       />
                                    </td>
                                    <td className="pl-0">
                                       <Text
                                          size="xSmall"
                                          fontWeight="fw500"
                                          color="TaupeGrey"
                                          text={"Upcoming Visits"}
                                       />
                                       <Text
                                          size="Small"
                                          fontWeight="mediumbold"
                                          color="secondry-color"
                                          text={propertyData.miscellaneousDetails.upcomingVisits || '0'}
                                       />
                                    </td>
                                 </tr>
                              </tbody>
                           </table>
                           <hr />
                           <div className="ownerInfoWrap">
                              <Text
                                 fontWeight="mediumbold"
                                 color="secondry-color"
                                 text="Owner Info"
                                 className="mb-3 fs16 mt-2"
                              />
                              <div className="d-flex justify-content-between mb-2 propertyOwnerInfoWrap align-items-baseline">
                                 <div className="d-flex userName propertyOwnerInfoWrapFirst mb-3 align-items-end">
                                    <div className="uName">
                                       <img
                                          src={propertyData.ownerImageUrl || userImg}
                                          className="rounded-circle object-cover"
                                          width="50px"
                                          height="50px"
                                          alt=""
                                       />
                                    </div>
                                    <div className="flex-1 align-items-center ml-2 ownerdetail">
                                       <ToolTip
                                          position="top"
                                          name={
                                             propertyData.miscellaneousDetails
                                                .actualOwnerName ||
                                             propertyData.miscellaneousDetails.ownerName ||
                                             propertyData.miscellaneousDetails.postedByName
                                          }
                                       >
                                          <Text
                                             size="Small"
                                             fontWeight="mediumbold"
                                             className="userName"
                                             color="secondry-color"
                                             text={
                                                propertyData.miscellaneousDetails
                                                   .actualOwnerName ||
                                                propertyData.miscellaneousDetails.ownerName ||
                                                propertyData.miscellaneousDetails.postedByName
                                             }
                                          />
                                       </ToolTip>
                                       <Text
                                          className="fw500 wordWrap"
                                          size="xSmall"
                                          color="secondry-color"
                                          text={
                                             propertyData.miscellaneousDetails
                                                .actualOwnerMobile ||
                                             propertyData.miscellaneousDetails
                                                .ownerMobileNumber ||
                                             propertyData.miscellaneousDetails.postedByMobile
                                          }
                                       />
                                    </div>
                                 </div>
                                 <div className="msgtoowner propertyOwnerInfoWrapLast">
                                    {/* <ToolTip position="left" name="Under development"> */}
                                    <span className="btnNew">
                                       <Buttons
                                          onClick={() => setShowMsgModal(true)}
                                          disabled={
                                             propertyData.miscellaneousDetails.ownerAvailable
                                                ? true
                                                : false
                                          }
                                          name="Owner"
                                          varient="primary"
                                          type="submit"
                                          size="Small"
                                          color="white"
                                          iconSrc={mailIcon}
                                       />
                                    </span>
                                 </div>
                              </div>
                           </div>
                        </div>
                     </Col>
                  </Row>

                  <Row>
                     <Col md={12}>
                        <InstallationVerificationCard
                           propertyId={propertyData.smartdoorPropertyId || propertyId}
                           canReview={
                              (userData.roleName === "SUPER ADMIN" ||
                                 userData.roleName === "SALES ADMIN" ||
                                 userData.roleName === "INSTALLATION ADMIN") &&
                              propertyData?.miscellaneousDetails?.deleted === false
                           }
                           showEmptyNote={propertyData?.miscellaneousDetails?.smartLockProperty === true}
                           onReviewed={_getPropertyDetails}
                        />
                     </Col>
                  </Row>

                  <Row>
                     <Col md={12}>
                        <PropertyRemarksCard
                           propertyId={propertyData.smartdoorPropertyId || propertyId}
                           canManage={
                              userData.roleName === "SUPER ADMIN" ||
                              userData.roleName === "INSTALLATION ADMIN"
                           }
                        />
                     </Col>
                  </Row>

                  <Row>
                     <Col md={12}>
                        <Card className="mb-3">
                           <Card.Body>
                              <div className="d-flex justify-content-between align-items-center">
                                 <Text
                                    size="regular"
                                    fontWeight="bold"
                                    color="secondryColor"
                                    text="Key Description"
                                 />
                                 <Buttons
                                    name={propertyData?.miscellaneousDetails?.keyDescription ? "Edit" : "Add Key Desc"}
                                    varient="primary"
                                    type="button"
                                    size="xSmall"
                                    color="white"
                                    onClick={openKeyDescModal}
                                 />
                              </div>
                              <div className="mt-2">
                                 <Text
                                    size="Small"
                                    fontWeight="semibold"
                                    color={propertyData?.miscellaneousDetails?.keyDescription ? "secondryColor" : "TaupeGrey"}
                                    text={propertyData?.miscellaneousDetails?.keyDescription || "No key description added"}
                                    style={{ whiteSpace: "pre-wrap" }}
                                 />
                              </div>
                           </Card.Body>
                        </Card>
                     </Col>
                  </Row>

                  <Row>
                     <Col md={12} className="propertyDetailsTable">
                        <div className=" bg-white">
                           <table className="w-100 bg-white">
                              <tr className="bg-white">
                                 <td className="p-2">
                                    <Text
                                       size="xSmall"
                                       fontWeight="bold"
                                       color="secondryColor"
                                       text={"Property Type"}
                                    />
                                    <Text
                                       size="Small"
                                       fontWeight="semibold"
                                       color="secondryColor"
                                       text={propertyData.basicDetails?.propertyType || "-"}
                                    />
                                 </td>
                                 <td className="p-2">
                                    <Text
                                       size="xSmall"
                                       fontWeight="bold"
                                       color="secondryColor"
                                       text={"Property Sub Type"}
                                    />
                                    <Text
                                       size="Small"
                                       fontWeight="semibold"
                                       color="secondryColor"
                                       text={propertyData.basicDetails?.propertySubType || "-"}
                                    />
                                 </td>
                                 <td className="p-2">
                                    <Text
                                       size="xSmall"
                                       fontWeight="bold"
                                       color="secondryColor"
                                       text={"Property Category"}
                                    />
                                    <Text
                                       size="Small"
                                       fontWeight="semibold"
                                       color="secondryColor"
                                       text={propertyData.basicDetails?.propertyCategory || "-"}
                                    />
                                 </td>
                                 <td className="p-2">
                                    <Text
                                       size="xSmall"
                                       fontWeight="bold"
                                       color="secondryColor"
                                       text={"Stage of Property"}
                                    />
                                    <Text
                                       size="Small"
                                       fontWeight="semibold"
                                       color="secondryColor"
                                       text={propertyData.basicDetails?.stageOfProperty || "-"}
                                    />
                                 </td>
                              </tr>

                              {/* second Row */}

                              <tr className="bg-white">
                                 {specList.includes("Carpet area/built-up area") ? (
                                    <td className="p-2">
                                       <Text
                                          size="xSmall"
                                          fontWeight="bold"
                                          color="secondryColor"
                                          text={"Carpet Area"}
                                       />
                                       <Text
                                          size="Small"
                                          fontWeight="semibold"
                                          color="secondryColor"
                                          text={
                                             propertyData.specs?.carpetArea === null
                                                ? "-"
                                                : propertyData.specs?.carpetArea +
                                                " " +
                                                propertyData.specs?.carpetAreaMeasurementUnit
                                          }
                                       />
                                    </td>
                                 ) : (
                                    ""
                                 )}
                                 {specList.includes("Carpet area/built-up area") ? (
                                    <td className="p-2">
                                       <Text
                                          size="xSmall"
                                          fontWeight="bold"
                                          color="secondryColor"
                                          text={"Build up Area"}
                                       />
                                       <Text
                                          size="Small"
                                          fontWeight="semibold"
                                          color="secondryColor"
                                          text={
                                             propertyData.specs?.builtUpArea === null
                                                ? "-"
                                                : propertyData.specs?.builtUpArea +
                                                " " +
                                                propertyData.specs?.builtUpAreaMeasurementUnit
                                          }
                                       />
                                    </td>
                                 ) : (
                                    ""
                                 )}
                                 {specList.includes("Plot area") ? (
                                    <td className="p-2">
                                       <Text
                                          size="xSmall"
                                          fontWeight="bold"
                                          color="secondryColor"
                                          text={"Plot Area"}
                                       />
                                       <Text
                                          size="Small"
                                          fontWeight="semibold"
                                          color="secondryColor"
                                          text={
                                             propertyData.specs?.plotArea === null
                                                ? "-"
                                                : propertyData.specs?.plotArea +
                                                " " +
                                                propertyData.specs?.plotAreaMeasurementUnit
                                          }
                                       />
                                    </td>
                                 ) : (
                                    ""
                                 )}
                                 {specList.includes("Open area") ? (
                                    <td className="p-2">
                                       <Text
                                          size="xSmall"
                                          fontWeight="bold"
                                          color="secondryColor"
                                          text={"Open Area"}
                                       />
                                       <Text
                                          size="Small"
                                          fontWeight="semibold"
                                          color="secondryColor"
                                          text={
                                             propertyData.specs?.openArea === null
                                                ? "-"
                                                : propertyData.specs?.openArea +
                                                " " +
                                                propertyData.specs?.openAreaMeasurementUnit
                                          }
                                       />
                                    </td>
                                 ) : (
                                    ""
                                 )}
                                 {specList.includes("Loading factor") ? (
                                    <td className="p-2">
                                       <Text
                                          size="xSmall"
                                          fontWeight="bold"
                                          color="secondryColor"
                                          text={"Loading factor"}
                                       />
                                       <Text
                                          size="Small"
                                          fontWeight="semibold"
                                          color="secondryColor"
                                          text={
                                             propertyData.specs?.loadingFactorInPercent === null
                                                ? "-"
                                                : propertyData.specs?.loadingFactorInPercent + "%"
                                          }
                                       />
                                    </td>
                                 ) : (
                                    ""
                                 )}
                              </tr>

                              {showMore ? (
                                 //  third Row
                                 <tr className="bg-white">
                                    <td className="p-2">
                                       <Text
                                          size="xSmall"
                                          fontWeight="bold"
                                          color="secondryColor"
                                          text={"Property Age"}
                                       />
                                       <Text
                                          size="Small"
                                          fontWeight="semibold"
                                          color="secondryColor"
                                          text={
                                             propertyData?.basicDetails?.ageOfProperty
                                                ? `${propertyData?.basicDetails?.ageOfProperty} Years`
                                                : "-"
                                          }
                                       />
                                    </td>
                                    <td className="p-2">
                                       <Text
                                          size="xSmall"
                                          fontWeight="bold"
                                          color="secondryColor"
                                          text={"Property Rate"}
                                       />
                                       <Text
                                          size="Small"
                                          fontWeight="semibold"
                                          color="secondryColor"
                                          text={
                                             propertyData?.pricing?.propertyRate
                                                ? `${propertyData?.pricing?.propertyRate}`
                                                : "-"
                                          }
                                       />
                                    </td>
                                    <td className="p-2">
                                       <Text
                                          size="xSmall"
                                          fontWeight="bold"
                                          color="secondryColor"
                                          text={"Brokerage Value"}
                                       />
                                       {propertyData?.pricing?.brokerageType !== null ? (
                                          <>
                                             {propertyData?.pricing?.brokerageType ===
                                                "BrokerageAbsoluteValue" ? (
                                                <Text
                                                   size="Small"
                                                   fontWeight="semibold"
                                                   color="secondryColor"
                                                   text={
                                                      propertyData?.pricing?.brokerageValue
                                                         ? `₹${propertyData?.pricing?.brokerageValue}`
                                                         : "-"
                                                   }
                                                />
                                             ) : null}
                                             {propertyData?.pricing?.brokerageType ===
                                                "BrokerageMonths" ? (
                                                <Text
                                                   size="Small"
                                                   fontWeight="semibold"
                                                   color="secondryColor"
                                                   text={
                                                      propertyData?.pricing?.brokerageValue
                                                         ? propertyData?.pricing?.brokerageValue +
                                                         "months of monthly rent"
                                                         : "-"
                                                   }
                                                />
                                             ) : null}
                                             {propertyData?.pricing?.brokerageType ===
                                                "BrokeragePercentage" ? (
                                                <Text
                                                   size="Small"
                                                   fontWeight="semibold"
                                                   color="secondryColor"
                                                   text={
                                                      propertyData?.pricing?.brokerageValue
                                                         ? propertyData?.pricing?.brokerageValue +
                                                         "% of property price"
                                                         : "-"
                                                   }
                                                />
                                             ) : null}
                                          </>
                                       ) : (
                                          <Text
                                             size="Small"
                                             fontWeight="semibold"
                                             color="secondryColor"
                                             text={"N/A"}
                                          />
                                       )}
                                    </td>

                                    {specList.includes("Reserved car parkings") ? (
                                       <td className="p-2">
                                          <Text
                                             size="xSmall"
                                             fontWeight="bold"
                                             color="secondryColor"
                                             text={"Reserved Car Parking"}
                                          />
                                          <Text
                                             size="Small"
                                             fontWeight="semibold"
                                             color="secondryColor"
                                             text={
                                                propertyData.specs.numberOfCarParking
                                                   ? propertyData.specs.numberOfCarParking
                                                   : "-"
                                             }
                                          />
                                       </td>
                                    ) : (
                                       ""
                                    )}
                                    {specList.includes("Reserved two wheeler parkings") ? (
                                       <td className="p-2">
                                          <Text
                                             size="xSmall"
                                             fontWeight="bold"
                                             color="secondryColor"
                                             text={"Reserved Two Wheeler Parking"}
                                          />
                                          <Text
                                             size="Small"
                                             fontWeight="semibold"
                                             color="secondryColor"
                                             text={
                                                propertyData.specs.numberOfTwoWheelerParking
                                                   ? propertyData?.specs?.numberOfTwoWheelerParking
                                                   : "-"
                                             }
                                          />
                                       </td>
                                    ) : (
                                       ""
                                    )}
                                 </tr>
                              ) : null}

                              {/* forth row */}
                              {showMore ? (
                                 <tr className="bg-white">
                                    {specList.includes("BHK") ? (
                                       <td className="p-2">
                                          <Text
                                             size="xSmall"
                                             fontWeight="bold"
                                             color="secondryColor"
                                             text={"No of rooms"}
                                          />
                                          <Text
                                             size="Small"
                                             fontWeight="semibold"
                                             color="secondryColor"
                                             text={propertyData.specs?.numberOfRooms || "-"}
                                          />
                                       </td>
                                    ) : (
                                       ""
                                    )}
                                    {specList.includes("Number of washrooms") ? (
                                       <td className="p-2">
                                          <Text
                                             size="xSmall"
                                             fontWeight="bold"
                                             color="secondryColor"
                                             text={"Baths"}
                                          />
                                          <Text
                                             size="Small"
                                             fontWeight="semibold"
                                             color="secondryColor"
                                             text={propertyData.specs?.numberOfBaths || "-"}
                                          />
                                       </td>
                                    ) : (
                                       ""
                                    )}
                                    {specList.includes("Entrance facing") ? (
                                       <td className="p-2">
                                          <Text
                                             size="xSmall"
                                             fontWeight="bold"
                                             color="secondryColor"
                                             text={"Entrance Facing"}
                                          />
                                          <Text
                                             size="Small"
                                             fontWeight="semibold"
                                             color="secondryColor"
                                             text={
                                                propertyData.specs?.entranceFacing
                                                   ? propertyData.specs?.entranceFacing
                                                   : "-"
                                             }
                                          />
                                       </td>
                                    ) : (
                                       ""
                                    )}
                                    {specList.includes("Overlooking") ? (
                                       <td className="p-2">
                                          <Text
                                             size="xSmall"
                                             fontWeight="bold"
                                             color="secondryColor"
                                             text={"Overlooking"}
                                          />
                                          <Text
                                             size="Small"
                                             fontWeight="semibold"
                                             color="secondryColor"
                                             text={
                                                propertyData.specs?.propertyOverlookings
                                                   ? propertyData.specs?.propertyOverlookings.join(
                                                      ", "
                                                   )
                                                   : "-"
                                             }
                                          />
                                       </td>
                                    ) : (
                                       ""
                                    )}
                                 </tr>
                              ) : null}
                              {/* fifth row */}
                              {showMore ? (
                                 <tr className="bg-white" >
                                    {specList.includes("Number of balconies") ? (
                                       <td className="p-2">
                                          <Text
                                             size="xSmall"
                                             fontWeight="bold"
                                             color="secondryColor"
                                             text={"Number of balconies"}
                                          />
                                          <Text
                                             size="Small"
                                             fontWeight="semibold"
                                             color="secondryColor"
                                             text={propertyData?.specs?.numberOfBalconies || "-"}
                                          />
                                       </td>
                                    ) : (
                                       ""
                                    )}
                                    {specList.includes(
                                       "General amenities" || "Internal amenities"
                                    ) ? (
                                       <td className="p-2">
                                          <Text
                                             size="xSmall"
                                             fontWeight="bold"
                                             color="secondryColor"
                                             text={"Amenities"}
                                          />
                                          <Text
                                             size="Small"
                                             fontWeight="semibold"
                                             color="secondryColor"
                                             text={
                                                propertyData.specs?.internalAmenities.length !==
                                                   0 ||
                                                   propertyData.specs?.generalAmenities.length !== 0 ||
                                                   propertyData.specs?.commercialGeneralAmenities
                                                      .length !== 0
                                                   ? propertyData.specs?.internalAmenities +
                                                   ", " +
                                                   propertyData.specs?.generalAmenities +
                                                   ", " +
                                                   propertyData.specs?.commercialGeneralAmenities
                                                   : "-"
                                             }
                                          />
                                       </td>
                                    ) : (
                                       "-"
                                    )}
                                 </tr>
                              ) : null}
                              {showMore ? (
                                 // Sixth Row
                                 <tr className="bg-white">
                                    {specList.includes("Preferred for") ? (
                                       <td className="p-2">
                                          <Text
                                             size="xSmall"
                                             fontWeight="bold"
                                             color="secondryColor"
                                             text={"Preferred For"}
                                          />
                                          <Text
                                             size="Small"
                                             fontWeight="semibold"
                                             color="secondryColor"
                                             text={propertyData.pricing.preferredFor || "-"}
                                          />
                                       </td>
                                    ) : (
                                       ""
                                    )}
                                    {specList.includes("Purpose") ? (
                                       <td className="p-2">
                                          <Text
                                             size="xSmall"
                                             fontWeight="bold"
                                             color="secondryColor"
                                             text={"Purpose"}
                                          />
                                          <Text
                                             size="Small"
                                             fontWeight="semibold"
                                             color="secondryColor"
                                             text={
                                                propertyData.specs?.purposes
                                                   ? propertyData.specs.purposes.join(", ")
                                                   : "-"
                                             }
                                          />
                                       </td>
                                    ) : null}
                                 </tr>
                              ) : null}
                              {showMore ? (
                                 //  Seventh Row
                                 <tr className="bg-white">
                                    {specList.includes("Maintenance") ? (
                                       <td className="p-2">
                                          <Text
                                             size="xSmall"
                                             fontWeight="bold"
                                             color="secondryColor"
                                             text={"Maintenance Charge"}
                                          />
                                          <Text
                                             size="Small"
                                             fontWeight="semibold"
                                             color="secondryColor"
                                             text={
                                                propertyData.specs?.maintenanceCharge === null
                                                   ? "-"
                                                   : propertyData.specs.maintenanceCharge
                                             }
                                          />
                                       </td>
                                    ) : (
                                       ""
                                    )}
                                 </tr>
                              ) : null}
                              {showMore ? (
                                 //  Eighth Row
                                 <tr className="bg-white">
                                    <td className="p-2">
                                       <Text
                                          size="xSmall"
                                          fontWeight="bold"
                                          color="secondryColor"
                                          text={"Floor No"}
                                       />
                                       <Text
                                          size="Small"
                                          fontWeight="semibold"
                                          color="secondryColor"
                                          text={
                                             propertyData?.address?.floorNumber
                                                ? propertyData?.address?.floorNumber
                                                : "-"
                                          }
                                       />
                                    </td>
                                    <td className="p-2">
                                       <Text
                                          size="xSmall"
                                          fontWeight="bold"
                                          color="secondryColor"
                                          text={"Total Floor"}
                                       />
                                       <Text
                                          size="Small"
                                          fontWeight="semibold"
                                          color="secondryColor"
                                          text={
                                             propertyData?.address?.totalFloors !== null
                                                ? propertyData?.address?.totalFloors
                                                : "-"
                                          }
                                       />
                                    </td>
                                    {specList.includes("Type of lease:") ? (
                                       <td className="p-2">
                                          <Text
                                             size="xSmall"
                                             fontWeight="bold"
                                             color="secondryColor"
                                             text={"Lease Type"}
                                          />
                                          <Text
                                             size="Small"
                                             fontWeight="semibold"
                                             color="secondryColor"
                                             text={propertyData.pricing?.leaseType || "-"}
                                          />
                                       </td>
                                    ) : (
                                       ""
                                    )}
                                 </tr>
                              ) : null}
                              {showMore ? (
                                 //  Nineth Row
                                 <tr className="bg-white">
                                    {specList.includes("Furnishing type" || "Unit furnishing") ? (
                                       <td className="p-2">
                                          <Text
                                             size="xSmall"
                                             fontWeight="bold"
                                             color="secondryColor"
                                             text={"Furnishing"}
                                          />
                                          {propertyData.basicDetails?.propertyCategory ===
                                             "Commercial" ? (
                                             <Text
                                                size="Small"
                                                fontWeight="semibold"
                                                color="secondryColor"
                                                text={propertyData.specs?.unitFurnishing || "-"}
                                             />
                                          ) : (
                                             <Text
                                                size="Small"
                                                fontWeight="semibold"
                                                color="secondryColor"
                                                text={propertyData.specs?.furnishing || "-"}
                                             />
                                          )}
                                       </td>
                                    ) : (
                                       ""
                                    )}
                                    {specList.includes("Furnishing description") ? (
                                       <td className="p-2">
                                          <Text
                                             size="xSmall"
                                             fontWeight="bold"
                                             color="secondryColor"
                                             text={"Furnishing description"}
                                          />
                                          <Text
                                             size="Small"
                                             fontWeight="semibold"
                                             color="secondryColor"
                                             text={propertyData.specs.furnishingDescription || "-"}
                                          />
                                       </td>
                                    ) : (
                                       ""
                                    )}
                                 </tr>
                              ) : null}
                           </table>
                           {showMore ? (
                              <div className="ml-2">
                                 <Text
                                    size="xSmall"
                                    fontWeight="bold"
                                    color="secondryColor"
                                    text={"property description"}
                                 />
                                 <Text
                                    size="Small"
                                    fontWeight="semibold"
                                    color="secondryColor"
                                    text={propertyData.specs?.propertyDescription || "-"}
                                 />
                              </div>
                           ) : (
                              ""
                           )}
                        </div>
                        <div
                           onClick={() => setShowMore(!showMore)}
                           className="showMore moreinfosection py-4"
                        >
                           {/* {showMore ? 'Less Info' : 'More Info'}  */}

                           <Text
                              className="fs16"
                              alt="show more"
                              fontWeight="mediumbold"
                              color="primaryColor"
                              text={showMore ? "Less Info" : "More Info"}
                           />

                           {/* <Text size="regular" fontWeight="mediumbold" color="primary" text={showMore ? 'Less Info' : 'More Info'} /> */}

                           {showMore ? (
                              <Image className="downarrow" alt="up arrow" src={UpArrow} />
                           ) : (
                              <Image alt="down arrow" src={DownArrow} />
                           )}
                        </div>
                     </Col>
                  </Row>

                  <Row>
                     <Col md={12} className="propertyDetailsTable mb-3">
                        <Text
                           size="medium"
                           fontWeight="bold"
                           color="secondryColor"
                           text="Current Plan details"
                        />
                        <table className="w-100 bg-white">
                           <tr className="bg-white">
                              <td className="p-2">
                                 <Text
                                    size="xSmall"
                                    fontWeight="bold"
                                    color="secondryColor"
                                    text="Plan Name"
                                 />
                                 <Text
                                    size="Small"
                                    fontWeight="semibold"
                                    color="secondryColor"
                                    text={currentPlanData.planName}
                                 />
                              </td>
                              <td className="p-2">
                                 <Text
                                    size="xSmall"
                                    fontWeight="bold"
                                    color="secondryColor"
                                    text="Current Plan Start Date"
                                 />
                                 <Text
                                    size="Small"
                                    fontWeight="semibold"
                                    color="secondryColor"
                                    text={currentPlanData.currentPlanStartDate}
                                 />
                              </td>
                              <td className="p-2">
                                 <Text
                                    size="xSmall"
                                    fontWeight="bold"
                                    color="secondryColor"
                                    text="Current Plan Expiry Date"
                                 />
                                 <Text
                                    size="Small"
                                    fontWeight="semibold"
                                    color="secondryColor"
                                    text={currentPlanData.expiryDate}
                                 />
                              </td>
                           </tr>
                           <tr className="bg-white">
                              <td className="p-2">
                                 <Text
                                    size="xSmall"
                                    fontWeight="bold"
                                    color="secondryColor"
                                    text="Auto Renew Status"
                                 />
                                 <Switch
                                    checked={currentPlanData.autoRenewStatus ? true : false}
                                    color="warning"
                                 />
                              </td>
                              <td className="p-2">
                                 <Text
                                    size="xSmall"
                                    fontWeight="bold"
                                    color="secondryColor"
                                    text="Plan Start Date"
                                 />
                                 <Text
                                    size="Small"
                                    fontWeight="semibold"
                                    color="secondryColor"
                                    text={currentPlanData.planStartDate}
                                 />
                              </td>
                              <td className="p-2">
                                 <Text
                                    size="xSmall"
                                    fontWeight="bold"
                                    color="secondryColor"
                                    text="Security Deposit"
                                 />
                                 <Text
                                    size="Small"
                                    fontWeight="semibold"
                                    color="secondryColor"
                                    text={currentPlanData.securitydeposite}
                                 />
                              </td>
                           </tr>
                        </table>
                     </Col>
                  </Row>

                  <Row>
                     <Col md={12} className="propertyDetailsTable mb-3">
                        <Text
                           size="medium"
                           fontWeight="bold"
                           color="secondryColor"
                           text="Previous Plan details"
                        />
                        {upgradePlanData?.length > 0 ? (
                           <>
                              {upgradePlanData?.map((planData) => (
                                 <table className="w-100 bg-white">
                                    <tr className="bg-white">
                                       <td className="p-2">
                                          <Text
                                             size="xSmall"
                                             fontWeight="bold"
                                             color="secondryColor"
                                             text="Plan Name"
                                          />
                                          <Text
                                             size="Small"
                                             fontWeight="semibold"
                                             color="secondryColor"
                                             text={planData.planName}
                                          />
                                       </td>
                                       <td className="p-2">
                                          <Text
                                             size="xSmall"
                                             fontWeight="bold"
                                             color="secondryColor"
                                             text="Current Plan Start Date"
                                          />
                                          <Text
                                             size="Small"
                                             fontWeight="semibold"
                                             color="secondryColor"
                                             text={planData.currentPlanStartDate}
                                          />
                                       </td>
                                       <td className="p-2">
                                          <Text
                                             size="xSmall"
                                             fontWeight="bold"
                                             color="secondryColor"
                                             text="Current Plan Expiry Date"
                                          />
                                          <Text
                                             size="Small"
                                             fontWeight="semibold"
                                             color="secondryColor"
                                             text={planData.expiryDate}
                                          />
                                       </td>
                                    </tr>
                                    <tr className="bg-white">
                                       <td className="p-2">
                                          <Text
                                             size="xSmall"
                                             fontWeight="bold"
                                             color="secondryColor"
                                             text="Auto Renew Status"
                                          />
                                          <Switch
                                             checked={planData.autoRenewStatus ? true : false}
                                             color="warning"
                                          />
                                       </td>
                                       <td className="p-2">
                                          <Text
                                             size="xSmall"
                                             fontWeight="bold"
                                             color="secondryColor"
                                             text="Plan Start Date"
                                          />
                                          <Text
                                             size="Small"
                                             fontWeight="semibold"
                                             color="secondryColor"
                                             text={planData.planStartDate}
                                          />
                                       </td>
                                       <td className="p-2">
                                          <Text
                                             size="xSmall"
                                             fontWeight="bold"
                                             color="secondryColor"
                                             text="Security Deposit"
                                          />
                                          <Text
                                             size="Small"
                                             fontWeight="semibold"
                                             color="secondryColor"
                                             text={planData.securitydeposite}
                                          />
                                       </td>
                                    </tr>
                                 </table>
                              ))}
                           </>
                        ) : (
                           <>
                              <Row>
                                 <Col md={12} className="mb-2">
                                    <Text
                                       fontSize="40px"
                                       fontWeight="bold"
                                       color="secondryColor"
                                       text="No Plan Details to show"
                                    />
                                 </Col>
                              </Row>
                           </>
                        )}
                     </Col>
                  </Row>

                  {/* <div className="d-flex bg-white p-2" style={{ justifyContent: 'space-between' }}>
                     <div className="d-flex">
                        <Text text="Visit Coins: " style={{ fontSize: '18px', fontWeight: '700' }} /> &nbsp;&nbsp;
                        {!editVisitCoinsFlag ?
                           <Text text={propertyData?.miscellaneousDetails?.visitCoins ? propertyData?.miscellaneousDetails?.visitCoins + "SD Coins" : "0 SD Coins"} style={{ fontSize: '18px', fontWeight: '700', color: '#BE1452' }} />
                           :
                           <div className="d-flex">
                              <TextField
                                 className="textFieldInput"
                                 inputProps={{ min: 0 }}
                                 type="number"
                                 placeholder="Enter SD Coins"
                                 value={visitCoins}
                                 onChange={(e) => { setVisitCoins(e.target.value) }}
                                 sx={{
                                    "&.MuiFormControl-root": {
                                       margin: 0,
                                       height: "fit-content",
                                    },

                                    "& .MuiFormHelperText-root": {
                                       display: "none",
                                    },
                                    "& .MuiOutlinedInput-root": {
                                       height: "30px",
                                       padding: "0 8px",
                                       borderRadius: "4px",
                                       // backgroundColor: "#F8F3F5",
                                       fontSize: "12px",
                                       fontWeight: 600,
                                       display: "flex",
                                       alignItems: "center",
                                       fontFamily: "inherit",
                                       color: "#495057",
                                       boxSizing: "border-box",
                                       "& fieldset": {
                                          border: "1px solid #ced4da",
                                       },
                                    },
                                    "& .MuiOutlinedInput-notchedOutline": {
                                       border: "1px solid #ced4da",
                                    },
                                    "& .MuiSelect-select": {
                                       padding: "0 !important",
                                       height: "30px",
                                       display: "flex",
                                       alignItems: "center",
                                       overflow: "hidden",
                                       whiteSpace: "nowrap",
                                       textOverflow: "ellipsis",
                                    },

                                    "& .MuiSelect-icon": {
                                       top: "50%",
                                       transform: "translateY(-50%)",
                                    },
                                    "& .select-ellipsis": {
                                       display: "block",
                                       maxWidth: "calc(100% - 24px)", // 👈 icon width
                                       overflow: "hidden",
                                       whiteSpace: "nowrap",
                                       textOverflow: "ellipsis",
                                    },
                                 }}
                              /> &nbsp;&nbsp;
                              <Buttons name="Save" onClick={() => { editVisitCoins(); }} />
                           </div>
                        }
                     </div>
                     <img src={editIcon} style={{ cursor: 'pointer', height: '18px', width: '18px', alignSelf: 'anchor-center' }} onClick={() => { setEditVisiCoinsFlag(true) }} />
                  </div> */}

                  <Card className="visit-coins-card">
                     <Card.Body>
                        <div className="visit-coins-header">
                           <div className="visit-coins-title-section">
                              <div className="visit-coins-icon">
                                 <img src={coinsIcon} alt="Visit Coins" style={{scale:'1.5'}} />
                              </div>

                              <div>
                                 <h4>Visit Coins</h4>
                                 <p>Configure coins for property visits</p>
                              </div>
                           </div>
                        </div>

                        <Row className="align-items-center">

                           {/* Current Visit Coins */}
                           <Col lg={4} md={5} className="current-coins-section">
                              <div className="coins-label">
                                 CURRENT VISIT COINS
                              </div>

                              <div className="current-coins-value">
                                 <img src={coinsIcon} alt="Coins" />
                                 <span>
                                    {propertyData?.miscellaneousDetails?.visitCoins || 0} Coins
                                 </span>
                              </div>

                              <div className="coins-description">
                                 Coins required per property visit.
                              </div>
                           </Col>

                           {/* Set Visit Coins */}
                           <Col lg={8} md={7}>
                              <div className="set-coins-section">

                                 <label className="coins-input-label">
                                    Set visit coins <span>*</span>
                                 </label>

                                 <Row className="align-items-cener">
                                    <Col md={7}>
                                       <Form.Control
                                          type="number"
                                          min="0"
                                          value={visitCoins}
                                          onChange={(e) => {
                                             const value = e.target.value;

                                             // setpropertyData(prevData => ({
                                             //    ...prevData,
                                             //    miscellaneousDetails: {
                                             //       ...prevData.miscellaneousDetails,
                                             //       visitCoins: value
                                             //    }
                                             // }));
                                             setVisitCoins(value)
                                          }}
                                       />
                                    </Col>

                                    <Col md={5} className="" style={{verticalAlign:'center'}}>
                                       <Button
                                          variant="none"
                                          className="save-coins-btn"
                                          onClick={() => { editVisitCoins() }}
                                          name="Save changes"
                                       >Save changes</Button>
                                    </Col>
                                 </Row>

                                 <div className="coins-help-text">
                                    Enter the number of coins applicable to each property visit.
                                 </div>

                              </div>
                           </Col>

                        </Row>
                     </Card.Body>
                  </Card>

                  <Text
                     size="medium"
                     fontWeight="bold"
                     color="secondryColor"
                     text="Visitor Reviews"
                  />
                  {visitorReviewList?.length > 0 ? (
                     <>
                        <div className="d-flex whiteBg">
                           <Col lg="4">
                              <Text
                                 fontSize="medium"
                                 fontWeight="bold"
                                 style={{ fontSize: "medium" }}
                                 color="secondryColor"
                                 text="Visitor Name"
                              />
                           </Col>
                           <Col lg="4">
                              <Text
                                 fontSize="medium"
                                 fontWeight="bold"
                                 style={{ fontSize: "medium" }}
                                 color="secondryColor"
                                 text="Visitor Reviews"
                              />
                           </Col>
                           <Col lg="4">
                              <Text
                                 fontSize="medium"
                                 fontWeight="bold"
                                 style={{ fontSize: "medium" }}
                                 color="secondryColor"
                                 text="Comments"
                              />
                           </Col>
                        </div>
                        <div style={{ height: "20rem", overflowY: "auto" }}>
                           {visitorReviewList?.map((element) => (
                              <div className="d-flex whiteBg" style={{ marginTop: "0px" }}>
                                 <Col lg="4">
                                    <Text
                                       fontSize="medium"
                                       fontWeight=""
                                       style={{ fontSize: "medium" }}
                                       color="secondryColor"
                                       text={element.visitorName}
                                    />
                                 </Col>
                                 <Col lg="4">
                                    {Array.from(
                                       { length: Number(element.visitRating) },
                                       (_, index) => (
                                          <img
                                             src={reviewIcon}
                                             alt=""
                                             style={{
                                                alignItems: "center",
                                                width: "fit-content",
                                                height: "25px",
                                             }}
                                          ></img>
                                       )
                                    )}
                                 </Col>
                                 <Col lg="4">
                                    <Text
                                       fontSize="40px"
                                       fontWeight=""
                                       color="secondryColor"
                                       text={element.visitReview}
                                    />
                                 </Col>
                              </div>
                           ))}
                        </div>
                     </>
                  ) : (
                     <>
                        <Text
                           fontSize="40px"
                           fontWeight="bold"
                           color="secondryColor"
                           text={"No reviews"}
                        />
                     </>
                  )}

                  <div>
                     <DeviceHistory propertyId={propertyId} />
                  </div>
                  <OwnershipHistory propertyId={propertyId} />
                  <MessageModal
                     show={showMsgModal}
                     handleShow={handleshowMsgModal}
                     handleClose={handleCloseMsgModal}
                     headerText="Message to Owner"
                     subHeaderText="Message"
                     ownerId={ownerId}
                     userId={userId}
                  />

                  <QrModal
                     show={showQrModal}
                     qrData={qrData}
                     handleClose={handleCloseQrModal}
                     headerText="QR Code"
                  />

               </div>
            </>
         ) : null}

         <Modal
            show={showRemoteOTPModal}
            onHide={() => {
               remoteOTPHide();
            }}
            centered
            style={{ backgroundImage: "unset" }}
         >
            <Modal.Body>
               <div>
                  <Text
                     size="regular"
                     fontWeight="bold"
                     color="secondryColor"
                     className="text-center"
                     text="Remote OTP"
                  />

                  <Text
                     size="regular"
                     fontWeight="bold"
                     color="secondryColor"
                     className="text-center"
                     text={"OTP : " + remoteOTPResponse?.keyboardPwd}
                  />
                  <Text
                     size="regular"
                     fontWeight="bold"
                     color="secondryColor"
                     className="text-center"
                     text={"KeyboardPwdId : " + remoteOTPResponse?.keyboardPwdId}
                  />

                  <div className="text-center mt-5 mb-3">
                     <Buttons
                        name="Cancel"
                        varient="disable"
                        type="button"
                        size="xSmall"
                        color="black"
                        className="mr-3"
                        onClick={() => {
                           remoteOTPHide();
                        }}
                     />
                  </div>
               </div>
            </Modal.Body>
         </Modal>

         <Modal
            show={remoteOTPErr}
            onHide={() => {
               setRemoteOTPErr(false);
            }}
            centered
            style={{ backgroundImage: "unset" }}
         >
            <Modal.Body>
               <div>
                  <Text
                     size="regular"
                     fontWeight="bold"
                     color="secondryColor"
                     className="text-center"
                     text="Remote OTP"
                  />

                  <Text
                     size="regular"
                     fontWeight="bold"
                     color="secondryColor"
                     className="text-center"
                     text={"Message : " + remoteOTPResponse?.message}
                  />

                  <div className="text-center mt-5 mb-3">
                     <Buttons
                        name="Cancel"
                        varient="disable"
                        type="button"
                        size="xSmall"
                        color="black"
                        className="mr-3"
                        onClick={() => {
                           setRemoteOTPErr(false);
                        }}
                     />
                  </div>
               </div>
            </Modal.Body>
         </Modal>

         <Modal
            show={showKeyDescModal}
            onHide={() => setShowKeyDescModal(false)}
            centered
            style={{ backgroundImage: "unset" }}
         >
            <Modal.Body>
               <div>
                  <Text
                     size="regular"
                     fontWeight="bold"
                     color="secondryColor"
                     className="text-center"
                     text={propertyData?.miscellaneousDetails?.keyDescription ? "Edit Key Description" : "Add Key Description"}
                  />
                  <textarea
                     className="form-control mt-3"
                     rows={4}
                     placeholder="Enter key description"
                     value={keyDescText}
                     onChange={(e) => setKeyDescText(e.target.value)}
                  />
                  <div className="text-center mt-4 mb-3">
                     <Buttons
                        name="Cancel"
                        varient="disable"
                        type="button"
                        size="xSmall"
                        color="black"
                        className="mr-3"
                        onClick={() => setShowKeyDescModal(false)}
                     />
                     <Buttons
                        name={keyDescSaving ? "Saving..." : "Save"}
                        varient="primary"
                        type="button"
                        size="xSmall"
                        color="white"
                        disabled={keyDescSaving}
                        onClick={handleSaveKeyDesc}
                     />
                  </div>
               </div>
            </Modal.Body>
         </Modal>

         <Modal
            show={showContactLeadModal}
            onHide={() => {
               setShowContactLeadModal(false);
            }}
            centered
            style={{ backgroundImage: "unset" }}
         >
            <Modal.Body>
               <div>
                  <Text
                     size="regular"
                     fontWeight="bold"
                     color="secondryColor"
                     className="text-center"
                     text={hasContactLead ? "Update Contact Lead" : "Add Contact Lead"}
                  />
                  <Text
                     size="Small"
                     color="TaupeGrey"
                     className="text-center mt-2"
                     text="Enter the registered mobile number of the person who should be the contact lead for this property."
                  />
                  <input
                     type="text"
                     className="form-control mt-3"
                     placeholder="Enter mobile number"
                     maxLength={10}
                     value={contactLeadMobile}
                     onChange={(e) => setContactLeadMobile(e.target.value.replace(/\D/g, ""))}
                  />
                  <div className="text-center mt-4 mb-3">
                     <Buttons
                        name="Cancel"
                        varient="disable"
                        type="button"
                        size="xSmall"
                        color="black"
                        className="mr-3"
                        onClick={() => {
                           setShowContactLeadModal(false);
                        }}
                     />
                     <Buttons
                        name={contactLeadSaving ? "Saving..." : "Save"}
                        varient="primary"
                        type="button"
                        size="xSmall"
                        color="white"
                        disabled={contactLeadSaving}
                        onClick={() => {
                           handleSaveContactLead();
                        }}
                     />
                  </div>
               </div>
            </Modal.Body>
         </Modal>

         <Modal
            show={showRemoveContactLeadModal}
            onHide={() => {
               setShowRemoveContactLeadModal(false);
            }}
            centered
            style={{ backgroundImage: "unset" }}
         >
            <Modal.Body>
               <div>
                  <Text
                     size="regular"
                     fontWeight="bold"
                     color="secondryColor"
                     className="text-center"
                     text="Remove Contact Lead"
                  />
                  <Text
                     size="Small"
                     color="TaupeGrey"
                     className="text-center mt-2"
                     text="This property will go back to showing the real owner's contact details."
                  />
                  <div className="text-center mt-4 mb-3">
                     <Buttons
                        name="Cancel"
                        varient="disable"
                        type="button"
                        size="xSmall"
                        color="black"
                        className="mr-3"
                        onClick={() => {
                           setShowRemoveContactLeadModal(false);
                        }}
                     />
                     <Buttons
                        name="Remove"
                        varient="primary"
                        type="button"
                        size="xSmall"
                        color="white"
                        className="bg-danger"
                        onClick={() => {
                           handleRemoveContactLead();
                        }}
                     />
                  </div>
               </div>
            </Modal.Body>
         </Modal>

         <Modal
            show={showRemoteUnlockModal}
            onHide={() => {
               remoteUnlockHide();
            }}
            centered
            style={{ backgroundImage: "unset" }}
         >
            <Modal.Body>
               <div>
                  <Text
                     size="regular"
                     fontWeight="bold"
                     color="secondryColor"
                     className="text-center"
                     text="Remote Unlock"
                  />

                  <Text
                     size="regular"
                     fontWeight="bold"
                     color="secondryColor"
                     className="text-center"
                     text={"Error Code : " + remoteUnlockResponse?.errcode}
                  />
                  <Text
                     size="regular"
                     fontWeight="bold"
                     color="secondryColor"
                     className="text-center"
                     text={"Error Message : " + remoteUnlockResponse?.errmsg}
                  />

                  <div className="text-center mt-5 mb-3">
                     <Buttons
                        name="Cancel"
                        varient="disable"
                        type="button"
                        size="xSmall"
                        color="black"
                        className="mr-3"
                        onClick={() => {
                           remoteUnlockHide();
                        }}
                     />
                  </div>
               </div>
            </Modal.Body>
         </Modal>
         <Modal
            show={remoteUnlockErr}
            onHide={() => {
               setRemoteUnlockErr(false);
            }}
            centered
            style={{ backgroundImage: "unset" }}
         >
            <Modal.Body>
               <div>
                  <Text
                     size="regular"
                     fontWeight="bold"
                     color="secondryColor"
                     className="text-center"
                     text="Remote Unlock"
                  />

                  <Text
                     size="regular"
                     fontWeight="bold"
                     color="secondryColor"
                     className="text-center"
                     text={"Error Message : " + remoteUnlockResponse?.message}
                  />

                  <div className="text-center mt-5 mb-3">
                     <Buttons
                        name="Cancel"
                        varient="disable"
                        type="button"
                        size="xSmall"
                        color="black"
                        className="mr-3"
                        onClick={() => {
                           setRemoteUnlockErr(false);
                        }}
                     />
                  </div>
               </div>
            </Modal.Body>
         </Modal>
         <Modal
            show={confirmHideModal}
            onHide={() => {
               setConfirmHideModal(false);
            }}
            centered
         >
            <Modal.Body>
               <Buttons
                  style={{ float: "right" }}
                  name="X"
                  size="small"
                  varient="secondary"
                  onClick={() => {
                     setConfirmHideModal(false);
                  }}
               ></Buttons>
               <Text
                  size="regular"
                  fontWeight="bold"
                  color="secondryColor"
                  className="text-center mt-3"
                  text={
                     propertyData?.miscellaneousDetails?.smartLockProperty === true
                        ? "Devices on this property will remain active. Are you sure you want to hide this property? "
                        : "Are you sure you want to hide this property?"
                  }
               />

               <div className="d-flex justify-content-center mt-5 mb-3">
                  <Buttons
                     name="Cancel"
                     varient="disable"
                     type="button"
                     // size="xSmall"
                     color="black"
                     className="mr-3"
                     onClick={() => {
                        setConfirmHideModal(false);
                     }}
                  />

                  <Buttons
                     name="Confirm"
                     varient="primary"
                     type="button"
                     // size="xSmall"
                     color="black"
                     className="mr-3"
                     onClick={() => {
                        handleDelete();
                     }}
                  />
               </div>
            </Modal.Body>
         </Modal>

         <SimApprovalCheckModal
            propertyId={simCheckPropertyId}
            onCancel={() => setSimCheckPropertyId(null)}
            onApprove={(skipFlag) => {
               setSimCheckPropertyId(null);
               handleApproveProperty(skipFlag);
            }}
            onSkipApprove={(skipFlag) => {
               setSimCheckPropertyId(null);
               handleApproveProperty(skipFlag)
            }}
         />
      </>
   );
};

const mapStateToProps = ({
   propertyAnalyticsData,
   deletedPropertyData,
   allPropertyData,
   allNonSDProperties,
}) => ({
   propertyAnalyticsData,
   deletedPropertyData,
   allPropertyData,
   allNonSDProperties,
});

const actions = {
   getPropertyAnalyticsByPropertyId,
   getAllDeletedProperties,
   getAllProperties,
   getNonSDProperties,
};

const withConnect = connect(mapStateToProps, actions);

export default connect(mapStateToProps, actions)(PropertyDetails);

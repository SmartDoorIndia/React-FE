/** @format */

import React from 'react';

// Lazy import of Dashboard's components
const SalesDashboard = React.lazy(() => import('./SalesModule/SalesDashboard'));
const NewEntry = React.lazy(() => import('./SalesModule/NewEntry/NewEntry'));
const LeadDetails = React.lazy(() => import('./SalesModule/LeadDetails/LeadDetails'));
const NewTeamMember = React.lazy(() => import('./NewTeamMember/NewTeamMember'));
const UserManagement = React.lazy(() => import('./UserManagement/UserManagement'));
const SocietiesModule = React.lazy(() => import('./SocietiesModule/SocietiesMainModule'));
const SocietiesDetails = React.lazy(() => import('./SocietiesModule/SocietiesDetails'));
const NewSociety = React.lazy(() => import('./SocietiesModule/NewSociety'));
const ExecutionDashboard = React.lazy(() => import('./ExecutionDashboard/ExecutionDashboard'));
const ExecutionListingPage = React.lazy(() => import('./ExecutionDashboard/ExecutionListingPage/ExecutionListingPage'));
const EditTeamMember = React.lazy(() => import('./EditTeamMember/EditTeamMember'));
const PropertyModule = React.lazy(() => import('./PropertyModule/ConsumerProperty/Property'));
const PropertyDetailsModule = React.lazy(() => import('./PropertyModule/propertDetails'));
const PropertyDocModule = React.lazy(() => import('./PropertyModule/PropertyDoc'));
const DeletedProperties = React.lazy(() => import('./PropertyModule/DeletedProperties/DelUnlistedProperties'))
const PropertyTransfer = React.lazy(() => import('./PropertyModule/PropertyTransfer/PropertyTransfer'))
const PropertyDevice = React.lazy(() => import('./PropertyModule/PropertyDevices/PropertyDevice'))
const EditPost1 = React.lazy(() => import('./PropertyModule/EditPropertyDetails/EditPost1'))
const EditPost2 = React.lazy(() => import('./PropertyModule/EditPropertyDetails/EditPost2'))
const EditPost3 = React.lazy(() => import('./PropertyModule/EditPropertyDetails/EditPost3'))
const EditPost4 = React.lazy(() => import('./PropertyModule/EditPropertyDetails/EditPost4'))
const AddNewCity = React.lazy(() => import('./AddNewCity/AddCity'));
const ManagePlan = React.lazy(() => import('./ManagePlan/ManagePlan'));
const AddNewPlan = React.lazy(() => import('./AddNewPlan/NewPlan'));
const NonSDProperties = React.lazy(() => import('./NonSdProperties/NonSDProperties'));
const Advisors = React.lazy(() => import('./Advisors/Advisors'))
const AddNewPost = React.lazy(() => import('./AddNewPost/AddNewPost'))
const AddNewPost2 = React.lazy(() => import('./AddNewPost/AddNewPost2'));
const AddNewPost3 = React.lazy(() => import('./AddNewPost/AddNewPost3'));
const AddNewPost4 = React.lazy(() => import('./AddNewPost/AddNewPost4'));
const AddNewPost5 = React.lazy(() => import('./AddNewPost/AddNewPost5'));
const StaticMobNumbers = React.lazy(() => import('./StaticMobileNums/StaticMobNums'))
const AddCoins = React.lazy(() => import('./AddCoins/AddCoins'))
const ChatWithOwner = React.lazy(() => import('./ChatWithOwner/chatWithOwner'))
const FeaturedVideos = React.lazy(() => import('./FeaturedVideos/FeaturedVideos'))
const MarketingAgency = React.lazy(() => import('./MarketingAgencyModule/MarketingAgency/MarketingAgencyList'))
const Add_EditAgency = React.lazy(() => import('./MarketingAgencyModule/Add_EditAgency'))
const AgencyDetail = React.lazy(() => import('./MarketingAgencyModule/AgencyDetials/AgencyDetail'))
const AgencyProperty = React.lazy(() => import('./MarketingAgencyModule/AgencyProperties/AgencyProperty'))
const AgencyCustomers = React.lazy(() => import('./MarketingAgencyModule/AgencyCustomers/AgencyCustomers'))
const AgencyExecutives = React.lazy(() => import('./MarketingAgencyModule/AgencyUsers/Add_EditExecutives'))
const ExecutiveList = React.lazy(() => import('./MarketingAgencyModule/AgencyUsers/ExecutiveList'))
const ExecutiveDetails = React.lazy(() => import('./MarketingAgencyModule/AgencyUsers/ExecutiveDetails'))
const CustomerDetails = React.lazy(() => import('./MarketingAgencyModule/AgencyCustomers/CustomerDetails'))
const ExecutiveHome = React.lazy(() => import('./MarketingAgencyModule/AgencyUserPropertyTab/ExecutiveHome'))
const PostingMainPage = React.lazy(() => import('./PropertyPostingFlow/PostingMainPage'))
const BasicDetails = React.lazy(() => import('./PropertyPostingFlow/BasicDetails'))
const Uploads = React.lazy(() => import('./PropertyPostingFlow/Uploads'))
const TermsConditions = React.lazy(() => import('./PropertyPostingFlow/TermsConditions'))
const Corporate = React.lazy(() => import('./CorporateModule/CorporateHome'))
const AddnewCorporate = React.lazy(() => import('./CorporateModule/AddNew/AddNewCorporate'))
const CorporateDetails = React.lazy(() => import('./CorporateModule/CorporateDetails/corporateDetails'))
const CorporateProperty = React.lazy(() => import('./CorporateModule/CorporateProperties/corporateProperty'))
const Brokers = React.lazy(() => import('./Broker/Broker'));
const BrokerApprovedDetail = React.lazy(() => import('./Broker/BrokerApprovedDetail'));
const BrokerDetail = React.lazy(() => import('./Broker/BrokerDetails'));
const BatteryLvlChk = React.lazy(() => import('./BatteryLevelCheck/BatteryLvlChk'));
const HubList = React.lazy(() => import('./Hub/HubList'));
const Kits = React.lazy(() => import('./KitLists/Kits'));
const KitDevices = React.lazy(() => import('./KitLists/Kits/KitDevices'));
const BuilderList = React.lazy(() => import('./Builders/BuilderList/BuilderList'));
const BuilderProfileDetails = React.lazy(() => import('./Builders/BuilderProfileDetails/BuilderProfileDetails'))
const BuilderInfo = React.lazy(() => import('./Builders/BuilderInfo/BuilderInfo'));
const AddNewProjectPost = React.lazy(() => import('./Builders/AddNewProjectPost/AddNewProjectPost'));
const BuilderProjectList = React.lazy(() => import('./Builders/BuilderInfo/BuilderProjects/BuilderProjectList'));
const BuilderLeads = React.lazy(() => import('./Builders/BuilderLeads/BuilderLeads'));
// const ProjectPostingDetails = React.lazy(() => import('./Builders/ProjectPostingDetails/ProjectPostingDetails'));
const ProjectPosting = React.lazy(() => import('./Builders/ProjectPosting/ProjectPosting'));
const ProjectDetailsPage = React.lazy(() => import('./Builders/ProjectDetailsPage/ProjectDetailsPage'));
const SignUp = React.lazy(() => import('../SignUp/SignUp'));
const ContactLeadList = React.lazy(() => import('./ContactLeads/ContactLeadList'));
const LoanLeads = React.lazy(() => import('./HomeLoanLeads/LoanLeads'));
const CityDigestSubscribers = React.lazy(() => import('./CityDigest/CityDigestSubscribers'));
const TermsAndConditions = React.lazy(() => import('../../shared/TermsCOnditions/TermsAndConditions'));

const InstallationCalenderView = React.lazy(() =>
  import('./ExecutionDashboard/InstallationCalender/InstallationCalender'),
);
const ConsumerManagementDetails = React.lazy(() =>
  import('./ConsumerManagementModule/ConsumerDetails/ConsumerDetails'),
);
const ConsumerManagementModule = React.lazy(() =>
  import('./ConsumerManagementModule/ConsumerManagement'),
);
const ExecutionPropertyDetail = React.lazy(() =>
  import('./ExecutionDashboard/PropertyDetail/PropertyDetail'),
);
const NewProperty = React.lazy(() => import('./PropertyModule/NewConsumerProperty/NewProperty'));
const EditProperty = React.lazy(() => import('./PropertyModule/EditConsumerProperty/EditProperty'));
// const BuilderProperty = React.lazy(() =>
//   import('./PropertyModule/BuilderProperty/BuilderProperty'),
// );
const BuilderPropertyListing = React.lazy(() =>
  import('./BuilderProject/BuilderProjectListing/BuilderProjectListing'),
);
const HelpdeskDashboard = React.lazy(() => import('./HelpDeskDashboard/HelpDeskDashboard'));
const HelpdeskServiceRequestDetails = React.lazy(() =>
  import('./HelpDeskDashboard/ServiceRequestDetails/ServiceRequestDetails'),
);
const HelpDeskListingPage = React.lazy(() =>
  import('./HelpDeskDashboard/HelpDeskListing/HelpDeskListing'),
);
const FinanceRefundRequestDetails = React.lazy(() =>
  import('./FinanceModule/FinanceRefundRequestDetails/FinanceRefundRequestDetails'),
);
const ServiceRequest = React.lazy(() =>
  import('./HelpDeskDashboard/ServiceRequest/ServiceRequest'),
);
const CreateTicket = React.lazy(() => import('./HelpDeskDashboard/CreateTicket/CreateTicket'));
const SocietyLeads = React.lazy(() => import('./SalesModule/SocietyLeads/SocietyLeads'));

// const BuilderProjectView = React.lazy(() =>
//   import('./BuilderProject/BuilderProjectView/BuilderProjectView'),
// );
const BuilderProjectEdit = React.lazy(() =>
  import('./BuilderProject/BuilderProjectEdit/BuilderProjectEdit'),
);
const FinanceDashboard = React.lazy(() => import('./FinanceModule/FinanceDashboard'));
const FinanceListingPage = React.lazy(() => import('./FinanceModule/FinanceListingPage/FinanceListingPage'));
const FinanceRefundRequest = React.lazy(() => import('./FinanceModule/FinanceRefundRequest/FinanceRefundRequest'));
// const FinanceRefunds = React.lazy(() => import('./FinanceModule/FinanceRefunds/FinanceRefunds'));
const FinanceInvoice = React.lazy(() => import('./FinanceModule/FinanceInvoice/FinanceInvoice'));

const RealtorManagement = React.lazy(() => import('./RealtorManagement/RealtorManagement'));
const RealtorManagementDetails = React.lazy(() =>
  import('./RealtorManagement/RealtorDetails/RealtorDetails'),
);
const RealtorReviews = React.lazy(() =>
  import('./RealtorManagement/RealtorRatings/RealtorRatings'),
);
const TransactionDashboard = React.lazy(() => import('./TransactionDashboard/Transaction'));
const TransactionDetailsPage = React.lazy(() => import('./TransactionDashboard/TranscationDetails/TransactionDetails'));
const TransactionListingPage = React.lazy(() => import('./TransactionDashboard/TransactionListing/TransactionListing'));
const DealApprovalDetailPage = React.lazy(() => import('./TransactionDashboard/DealApproval/DealApproval'))
const SmartDoorCities = React.lazy(() => import('./SmartdoorCities/SmartDoorCities'))
const AllKitList = React.lazy(() => import('./SmartdoorKit/SDKitList/KitList'))
const SDKitDetails = React.lazy(() => import('./SmartdoorKit/KitDetails/KitDetails'))
const PreconfiguredDevices = React.lazy(() => import('./PreConfiguredDevices/PreconfiguredDevices'))
const ReturnRequests = React.lazy(() => import('./ReturnRequestsDashboard/ReturnRequests'))
const CameraDashboard = React.lazy(() => import('./CameraModule/CameraDashboard/CameraDashboard'))
const CameraMediaDashboard = React.lazy(() => import('./CameraModule/CameraMediaDashboard/CameraMediaDashboard'))
const CameraMediaDetail = React.lazy(() => import('./CameraModule/CameraMediaDashboard/CameraMediaDetail'))
const SmartlockDashboard = React.lazy(() => import('./SmartlockModule/SmartlockDashboard'))
const SimDashboard = React.lazy(() => import('./SimModule/SimDashboard'))
const MasterDataSheet = React.lazy(() => import('./MasterDataSheet/MasterDataSheet'))

// Routing data
const routeData = [
  // Sales Management Route
  // /admin/helpdesk/serviceRequest
  {
    path: '/admin/sales/sales-lead/consumer/property/property-documents',
    name: 'Society Sales Team Dashboard',
    bradcrumb: ['Society Leads', 'Lead Details', 'Consumer', 'Property Details', 'Property Documents'],
    excat: true,
    module: 'EXECUTION SALES LEAD',
    component: PropertyDocModule,
  },
  {
    path: '/admin/sales/sales-lead/consumer/property-details',
    name: 'Society Sales Team Dashboard',
    bradcrumb: ['Society Leads', 'Lead Details', 'Consumer', 'Property Details'],
    excat: true,
    module: 'EXECUTION SALES LEAD',
    component: PropertyDetailsModule,
  },
  {
    path: '/admin/sales/society-leads',
    name: 'Society Sales Team Dashboard',
    bradcrumb: ['< Society Sales Team Dashboard'],
    excat: true,
    module: 'SALES',
    component: SocietyLeads,
  },
  {
    path: '/admin/sales/lead-details/enroll-new-society',
    name: 'Society Sales Team Dashboard',
    bradcrumb: ['Society Leads', 'Lead Details', 'Enroll New Society'],
    excat: true,
    // module: 'SALES',
    module: 'EXECUTION SALES LEAD',
    component: NewSociety,
  },
  {
    path: '/admin/sales/lead-details',
    name: 'Society Sales Team Dashboard',
    bradcrumb: ['Society Leads', 'Lead Details'],
    excat: true,
    // module: 'SALES',
    module: 'EXECUTION SALES LEAD',
    component: LeadDetails,
  },
  {
    path: '/admin/sales/sales-lead/consumer-details/:consumerId',
    name: 'Society Sales Team Dashboard',
    bradcrumb: ['Society Leads', 'Lead Details', 'Consumer Details'],
    excat: true,
    module: 'EXECUTION',
    component: ConsumerManagementDetails,
  },
  {
    path: '/admin/sales/new-entry',
    name: 'Society Sales Team Dashboard',
    bradcrumb: ['Society Leads', 'New Entry'],
    excat: true,
    module: 'SALES',
    component: NewEntry,
  },
  {
    path: '/admin/sales/add-member',
    name: 'Society Sales Team Dashboard',
    bradcrumb: ['Society Leads', 'New Entry'],
    excat: true,
    title: { formTitle: 'New Team Member', buttonText: 'Add Team Member' },
    module: 'SALES',
    component: NewTeamMember,
  },
  {
    path: '/admin/sales',
    name: 'Society Sales Team Dashboard',
    bradcrumb: false,
    excat: true,
    component: SalesDashboard,
  },

  // User Management Route
  {
    path: '/admin/user-management/add-new-member',
    name: 'User Management',
    bradcrumb: ['Team Members', 'Add New User'],
    excat: true,
    title: { formTitle: 'Add New User', buttonText: 'Save' },
    module: 'USER',
    buttonText: 'Save',
    component: NewTeamMember,
  },
  {
    path: '/admin/manage-plan/add-new-plan',
    name: 'Manage Plans',
    bradcrumb: ['Existing Plans', 'Plan'],
    excat: true,
    title: { formTitle: 'Add New Plan', buttonText: 'Save' },
    module: 'USER',
    buttonText: 'Save',
    component: AddNewPlan,
  },
  {
    path: '/admin/user-management/edit-member',
    name: 'User Management',
    bradcrumb: ['Team Members', 'Edit User'],
    excat: true,
    title: { formTitle: 'Edit User', buttonText: 'Save' },
    module: 'USER',
    buttonText: 'Save',
    component: EditTeamMember,
  },
  {
    path: '/admin/user-management',
    name: 'User Management',
    bradcrumb: false,
    excat: true,
    module: 'USER',
    component: UserManagement,
  },

  // Societies Management Route
  {
    path: '/admin/societies/property-details',
    name: 'Societies',
    bradcrumb: ['Societies', 'Society Details', 'Property Details'],
    excat: true,
    module: 'SOCIETY',
    component: PropertyDetailsModule,
  },
  {
    path: '/admin/societies/details',
    name: 'Societies',
    bradcrumb: ['Societies', 'Society Details'],
    excat: true,
    module: 'SOCIETY',
    component: SocietiesDetails,
  },
  {
    path: '/admin/societies/new-societies',
    name: 'Societies',
    bradcrumb: ['Societies Enlisted', 'New Entry'],
    excat: true,
    module: 'SOCIETY',
    component: NewSociety,
  },
  {
    path: '/admin/societies',
    name: 'Societies',
    bradcrumb: false,
    excat: true,
    module: 'SOCIETY',
    component: SocietiesModule,
  },

  // Excuation Module Route -- Installation Requests
  {
    path: '/admin/execution/installation-requests',
    name: 'Installation Team Dashboard',
    bradcrumb: ['< Installation Team Dashboard'],
    excat: true,
    module: 'EXECUTION',
    tabName: "Installation/Un-installation Requests",
    component: ExecutionListingPage,
  },
  {
    path: '/admin/execution/published-property/property-details',
    name: 'Installation Team Dashboard',
    bradcrumb: ['Published Property', 'Property Details'],
    excat: true,
    module: 'EXECUTION',
    component: PropertyDetailsModule,
  },

  //Excuation Module -- Published Property
  {
    path: '/admin/execution/published-property',
    name: 'Installation Team Dashboard',
    bradcrumb: ['< Installation Team Dashboard'],
    excat: true,
    module: 'EXECUTION',
    tabName: "Published Property",
    component: ExecutionListingPage,
  },
  // { "path": "/admin/execution/user-detail", name:"Execution Team Dashboard", bradcrumb: false, tabName: ["Tasks", "Completed"], excat:true, module: "EXECUTION", component: UserDetailsModal  },
  {
    path: '/admin/execution/installation-calender',
    name: 'Installation Team Dashboard',
    bradcrumb: ['Installation Requests', 'Assign Executive'],
    excat: true,
    module: 'EXECUTION',
    component: InstallationCalenderView,
  },
  {
    path: '/admin/execution/installation-detail/property-details',
    name: 'Installation Team Dashboard',
    bradcrumb: ['Installation Requests', 'Task Details', 'Property Details'],
    excat: true,
    module: 'EXECUTION',
    component: PropertyDetailsModule,
  },
  {
    path: '/admin/execution/installation-detail/consumer/property-details',
    name: 'Installation Team Dashboard',
    bradcrumb: ['Installation Requests', 'Task Details', 'Consumer', 'Property Details'],
    excat: true,
    module: 'EXECUTION INSTALLATION REQUESTS',
    component: PropertyDetailsModule,
  },
  {
    path: '/admin/execution/installation-detail/consumer-details/:consumerId',
    name: 'Installation Team Dashboard',
    bradcrumb: ['Installation Requests', 'Task Details', 'Consumer Details'],
    excat: true,
    module: 'EXECUTION INSTALLATION REQUESTS',
    component: ConsumerManagementDetails,
  },
  {
    path: '/admin/execution/installation-detail/property-detail',
    name: 'Property Details',
    bradcrumb: ['Installation Requests', 'Task Details', 'Property Details'],
    excat: true,
    module: 'EXECUTION',
    component: PropertyDetailsModule,
  },
  {
    path: '/admin/execution/installation-detail',
    name: 'Installation Team Dashboard',
    bradcrumb: ['Installation Requests', 'Task Details'],
    excat: true,
    module: 'EXECUTION',
    component: ExecutionPropertyDetail,
  },
  {
    path: '/admin/execution/serviceRequest/consumer/property-details',
    name: 'Installation Team Dashboard',
    bradcrumb: ['Service Requests', 'Service Request Details', 'Consumer', 'Property Details'],
    excat: true,
    module: 'EXECUTION SERVICE REQUESTS',
    component: PropertyDetailsModule,
  },
  {
    path: '/admin/execution/serviceRequest/consumer-details/:consumerId',
    name: 'Installation Team Dashboard',
    bradcrumb: ['Service Requests', 'Service Request Details', 'Consumer Details'],
    excat: true,
    module: 'EXECUTION SERVICE REQUESTS',
    component: ConsumerManagementDetails,
  },
  {
    path: '/admin/execution/serviceRequest-details/:serviceRequestId',
    name: 'Installation Team Dashboard',
    bradcrumb: ['Service Requests', 'Service Request Details'],
    excat: true,
    module: 'EXECUTION',
    component: HelpdeskServiceRequestDetails,
  },
  {
    path: '/admin/execution/serviceRequest',
    name: 'Installation Team Dashboard',
    bradcrumb: ['< Installation Team Dashboard'],
    excat: true,
    module: 'EXECUTION',
    component: ServiceRequest,
  },
  {
    path: '/admin/execution',
    name: 'Installation Team Dashboard',
    bradcrumb: false,
    excat: true,
    module: 'EXECUTION',
    component: ExecutionDashboard,
  },

  // Property module

  {
    path: '/admin/property/property-details/EditPost',
    name: 'Add New Posting',
    bradcrumb: ['Property Postings', 'Add New  Post'],
    excat: true,
    // module:'MARKETING',
    component: PostingMainPage
  },

  {
    path: '/admin/property/property-details',
    name: 'Properties',
    // bradcrumb: [ 'Property Listed', 'Property Details' ],
    bradcrumb: false,
    excat: true,
    module: 'EXECUTION',
    component: PropertyDetailsModule,
  },
  {
    path: '/admin/property/property-documents',
    name: 'Properties',
    bradcrumb: ['Property Listed', 'Property Documents'],
    headerButton: 'Back',
    excat: true,
    module: 'EXECUTION',
    component: PropertyDocModule,
  },
  {
    path: '/admin/property/property-devices',
    name: 'Properties',
    bradcrumb: ['Property Listed', 'Property Devices'],
    headerButton: 'Back',
    excat: true,
    module: 'EXECUTION',
    component: PropertyDevice,
  },
  {
    path: '/admin/property/new-property',
    name: 'Properties',
    bradcrumb: ['Property Listed', 'New Property'],
    excat: true,
    module: 'EXECUTION',
    component: NewProperty,
  },
  {
    path: '/admin/property/edit-property',
    name: 'Properties',
    bradcrumb: ['Property Listed', 'Edit Property'],
    excat: true,
    module: 'EXECUTION',
    component: EditProperty,
  },
  {
    path: '/admin/property/edit-basic-details',
    name: 'Edit Basic Details',
    bradcrumb: [],
    excat: true,
    module: 'EXECUTION',
    component: EditPost1,
  },
  {
    path: '/admin/property/edit-address-details',
    name: 'Edit Address Details',
    bradcrumb: [],
    excat: true,
    module: 'EXECUTION',
    component: EditPost2,
  },
  {
    path: '/admin/property/upload-property-image',
    name: 'Upload Property Images',
    bradcrumb: [],
    excat: true,
    module: 'EXECUTION',
    component: EditPost3,
  },
  {
    path: '/admin/property/edit-more-info',
    name: 'Edit Info',
    bradcrumb: [],
    excat: true,
    module: 'EXECUTION',
    component: EditPost4,
  },
  {
    path: '/admin/deleted-unlisted-property/view-property',
    name: 'Properties',
    bradcrumb: false,
    excat: true,
    module: 'EXECUTION',
    component: PropertyDetailsModule,
  },
  {
    path: '/admin/property',
    name: 'Listed Properties',
    bradcrumb: false,
    excat: true,
    module: 'EXECUTION',
    component: PropertyModule,
  },
  {
    path: '/admin/deleted-unlisted-property',
    name: 'Deleted/ Unlisted Properties',
    bradcrumb: false,
    excat: true,
    module: 'EXECUTION',
    component: DeletedProperties,
  },
  {
    // Admin / Super Admin only (sidebar link and the page itself check the role)
    path: '/admin/transfer-property',
    name: 'Property Transfer',
    bradcrumb: false,
    excat: true,
    module: 'EXECUTION',
    component: PropertyTransfer,
  },

  // Builder property
  // {
  //   path: '/admin/builder-project/details/:builderProjectId',
  //   name: 'Builder Project',
  //   bradcrumb: ['Builder Projects', 'Project Details'],
  //   excat: true,
  //   module: 'BUILDER PROJECT',
  //   component: BuilderProjectView,
  // },
  {
    path: '/admin/builder-project/edit',
    name: 'Builder Projects',
    bradcrumb: ['Builder Project', 'Project Details', "Edit Details"],
    excat: true,
    module: 'BUILDER-PROPERTY',
    component: BuilderProjectEdit,
  },
  {
    path: '/admin/builder-project',
    name: 'Builder Project',
    excat: true,
    module: 'BUILDER-PROPERTY',
    component: BuilderPropertyListing,
  },

  // Consumer Management
  {
    path: '/admin/consumer-management/consumer-details/property-details',
    name: 'Consumer Management',
    bradcrumb: ['Consumers', 'Consumer Details', 'Property Details'],
    excat: true,
    module: 'CONSUMER',
    component: PropertyDetailsModule,
  },
  {
    path: '/admin/consumer-management/consumer-details/:consumerId',
    name: 'Consumer Management',
    bradcrumb: ['Consumers', 'Consumer Details'],
    excat: true,
    module: 'CONSUMER',
    component: ConsumerManagementDetails,
  },
  {
    path: '/admin/consumer-management',
    name: 'Consumer Management',
    bradcrumb: false,
    excat: true,
    module: 'CONSUMER',
    component: ConsumerManagementModule,
  },
  // Helpdesk Dashboard 
  {
    path: '/admin/helpdesk/property-leads/create-ticket',
    name: 'Helpdesk Team Dashboard',
    bradcrumb: ['Property Leads', 'Create Ticket'],
    excat: true,
    module: 'HELPDESK',
    component: CreateTicket,
  },
  {
    path: '/admin/helpdesk/property-leads/consumer-details/:consumerId',
    name: 'Consumer Management',
    bradcrumb: ['Property Leads', 'Consumer Details'],
    excat: true,
    module: 'HELPDESK',
    component: ConsumerManagementDetails,
  },
  {
    path: '/admin/helpdesk/property-leads',
    name: 'Helpdesk Team Dashboard',
    bradcrumb: ['< Helpdesk Team Dashboard'],
    excat: true,
    module: 'HELPDESK',
    tabName: 'Property Leads',
    component: HelpDeskListingPage,
  },
  {
    path: '/admin/helpdesk/new-lead',
    name: 'Helpdesk Team Dashboard',
    bradcrumb: ['New Lead'],
    excat: true,
    module: 'HELPDESK',
    component: NewEntry,
  },
  {
    path: '/admin/helpdesk/serviceRequest/consumer/create-ticket',
    name: 'Helpdesk Team Dashboard',
    bradcrumb: ['Service Requests', 'Service Request Details', 'Consumer', 'Create Ticket'],
    excat: true,
    module: 'HELPDESK',
    component: CreateTicket,
  },
  {
    path: '/admin/helpdesk/create-ticket',
    name: 'Helpdesk Team Dashboard',
    bradcrumb: ['Caller Details', 'Create Ticket'],
    excat: true,
    module: 'HELPDESK',
    component: CreateTicket,
  },
  {
    path: '/admin/helpdesk/consumer-details/:consumerId',
    name: 'Helpdesk Team Dashboard',
    bradcrumb: ['Caller Details'],
    excat: true,
    module: 'HELPDESK',
    component: ConsumerManagementDetails,
  },
  {
    path: '/admin/helpdesk/lead-details',
    name: 'Helpdesk Team Dashboard',
    bradcrumb: ['Property Leads', 'Lead Details'],
    excat: true,
    module: 'HELPDESK',
    component: LeadDetails,
  },
  {
    path: '/admin/helpdesk/serviceRequest-details/:serviceRequestId',
    name: 'Helpdesk Team Dashboard',
    bradcrumb: ['Service Requests', 'Service Request Details'],
    excat: true,
    module: 'HELPDESK',
    component: HelpdeskServiceRequestDetails,
  },
  // {
  //   path: '/admin/helpdesk/serviceRequest/consumer/create-ticket',
  //   name: 'Helpdesk Team Dashboard',
  //   bradcrumb: [  'Service Requests','Service Request Details', 'Consumer', 'Create Ticket' ],
  //   excat: true,
  //   module: 'HELPDESK',
  //   component: CreateTicket,
  // },
  {
    path: '/admin/helpdesk/serviceRequest/consumer/property-details',
    name: 'Helpdesk Team Dashboard',
    bradcrumb: ['Service Requests', 'Service Request Details', 'Consumer', 'Property Details'],
    excat: true,
    module: 'HELPDESK INSTALLATION REQUESTS',
    component: PropertyDetailsModule,
  },
  {
    path: '/admin/helpdesk/serviceRequest/consumer-details/:consumerId',
    name: 'Helpdesk Team Dashboard',
    bradcrumb: ['Service Requests', 'Service Request Details', 'Consumer Details'],
    excat: true,
    module: 'HELPDESK INSTALLATION REQUESTS',
    component: ConsumerManagementDetails,
  },
  {
    path: '/admin/helpdesk/serviceRequest/create-ticket',
    name: 'Helpdesk Team Dashboard',
    bradcrumb: ['Service Request', 'Create Ticket'],
    excat: true,
    module: 'HELPDESK',
    component: CreateTicket,
  },
  {
    path: '/admin/helpdesk/serviceRequest',
    name: 'Helpdesk Team Dashboard',
    bradcrumb: ['< Helpdesk Team Dashboard'],
    excat: true,
    module: 'HELPDESK',
    component: ServiceRequest,
  },
  {
    path: '/admin/helpdesk',
    name: 'Helpdesk Team Dashboard',
    bradcrumb: false,
    excat: true,
    module: 'HELPDESK',
    component: HelpdeskDashboard,
  },

  {
    path: 'admin/finance/refund-request/consumer-transactions/property-details',
    name: 'Finance Team Dashboard',
    bradcrumb: ['Refund Request', 'Consumer Transactions', 'Property Details'],
    excat: true,
    module: 'FINANCE',
    component: PropertyDetailsModule,
  },
  //FINANCE
  {
    path: '/admin/finance/transactions/invoice',
    name: 'Finance Team Dashboard',
    bradcrumb: ['Consumer Transactions', 'Consumer Transactions Details', 'Invoice'],
    excat: true,
    module: 'FINANCE',
    component: FinanceInvoice,
  },
  {
    path: '/admin/finance/consumer-transaction-details/property-details',
    name: 'Finance Team Dashboard',
    bradcrumb: ['Consumer Transactions', 'Consumer Transaction Details', 'Property Details'],
    excat: true,
    module: 'FINANCE',
    component: PropertyDetailsModule,
  },
  {
    path: '/admin/finance/refundRequest-details/property-details',
    name: 'Finance Team Dashboard',
    bradcrumb: ['Refund Request', 'Refund Request Details', 'Property Details'],
    excat: true,
    module: 'FINANCE',
    component: PropertyDetailsModule,
  },
  {
    path: '/admin/finance/refundRequest/:userid',
    name: 'Finance Team Dashboard',
    bradcrumb: ['Consumer Transactions', 'Consumer Transaction Details'],
    excat: true,
    module: 'FINANCE',
    component: FinanceRefundRequest,
  },



  //FinanceRefundRequestDetails
  {
    path: '/admin/finance/refundRequest-details/:buybackRequestId',
    name: 'Finance Team Dashboard',
    bradcrumb: ['Refund Request', 'Refund Request Details'],
    excat: true,
    module: 'FINANCE',
    component: FinanceRefundRequestDetails,
  },
  {
    path: '/admin/finance/transactions',
    name: 'Finance Team Dashboard',
    bradcrumb: ['< Finance Team Dashboard'],
    excat: true,
    module: 'FINANCE',
    tabName: 'Consumer Transactions',
    component: FinanceListingPage,
  },
  //Buyback Request
  {
    path: '/admin/finance/buyback-request',
    name: 'Finance Team Dashboard',
    bradcrumb: ['< Finance Team Dashboard'],
    excat: true,
    module: 'FINANCE',
    tabName: 'Buyback Request',
    component: FinanceListingPage,
  },
  {
    path: '/admin/finance',
    name: 'Finance Team Dashboard',
    bradcrumb: false,
    excat: true,
    module: 'FINANCE',
    component: FinanceDashboard,
  },
  {
    path: '/admin/addCity',
    name: 'Add New City',
    bradcrumb: false,
    excat: true,
    module: 'CITY',
    component: AddNewCity,
  },
  {
    path: '/admin/addPlans',
    name: 'Manage Plans',
    bradcrumb: false,
    excat: true,
    module: 'CITY',
    component: ManagePlan,
  },
  {
    path: '/admin/nonsdproperty',
    name: 'Non SmartDoor Properties',
    bradcrumb: false,
    excat: true,
    module: 'CITY',
    component: NonSDProperties,
  },

  //realtor management
  {
    path: '/admin/realtor-advisor-management/advisor-details/:userId/reviews',
    name: 'Realtor Advisor Management',
    bradcrumb: ['Realtors', 'Realtor Details', 'Reviews'],
    excat: true,
    module: 'REALTOR',
    component: RealtorReviews,
  },
  {
    path: '/admin/realtor-advisor-management/advisor-details/property-details',
    name: 'Realtor Team Dashboard',
    bradcrumb: ['Realtors', 'Realtor Details', 'Property Details'],
    excat: true,
    module: 'REALTOR',
    component: PropertyDetailsModule,
  },
  {
    path: '/admin/realtor-advisor-management/advisor-details/:advisorId',
    name: 'Realtor Advisor Management',
    bradcrumb: ['Realtors', 'Realtor Details'],
    excat: true,
    module: 'REALTOR',
    component: RealtorManagementDetails,
  },
  {
    path: '/admin/realtor-advisor-management',
    name: 'Realtor Advisor Management',
    bradcrumb: false,
    excat: true,
    module: 'REALTOR',
    component: RealtorManagement,
  },

  //transaction team
  {
    path: '/admin/transaction/meeting-details/:id',
    name: 'Transaction Team Dashboard',
    bradcrumb: ['Meeting Requests', 'Meeting Details'],
    excat: true,
    module: 'TRANSACTION',
    component: TransactionDetailsPage,
  },
  {
    path: '/admin/transaction/lead-details/:id',
    name: 'Transaction Team Dashboard',
    bradcrumb: ['Transaction Leads', 'Lead Details'],
    excat: true,
    module: 'TRANSACTION',
    component: TransactionDetailsPage,
  },
  {
    path: '/admin/transaction/transaction-leads',
    name: 'Transaction Team Dashboard',
    bradcrumb: ['< Transaction Team Dashboard'],
    excat: true,
    module: 'TRANSACTION',
    tabName: 'Transaction Leads',
    component: TransactionListingPage,
  },
  {
    path: '/admin/transaction/meeting-requests',
    name: 'Transaction Team Dashboard',
    bradcrumb: ['< Transaction Team Dashboard'],
    excat: true,
    module: 'TRANSACTION',
    tabName: 'Meeting Requests',
    component: TransactionListingPage,
  },
  {
    path: '/admin/transaction/deal-approvals',
    name: 'Transaction Team Dashboard',
    bradcrumb: ['< Transaction Team Dashboard'],
    excat: true,
    module: 'TRANSACTION',
    tabName: 'Deal Approvals',
    component: TransactionListingPage,
  },
  {
    path: '/admin/transaction/getApprovalDetail/:id',
    name: 'Transaction Team Dashboard',
    bradcrumb: ['Deal Approvals', 'Deal Approval Details'],
    excat: true,
    module: 'TRANSACTION',
    tabName: 'Deal Approvals',
    component: DealApprovalDetailPage,
  },
  {
    path: '/admin/transaction',
    name: 'Transaction Team Dashboard',
    bradcrumb: false,
    excat: true,
    module: 'TRANSACTION',
    component: TransactionDashboard,
  },
  {
    path: '/admin/transaction-leads/property-details',
    name: 'Transaction Team Dashboard',
    bradcrumb: ['Transaction Leads', 'Lead Details', 'Property Details'],
    excat: true,
    module: 'TRANSACTION',
    component: PropertyDetailsModule,
  },

  // '/admin/meeting-requests/property-details'
  {
    path: '/admin/meeting-requests/property-details',
    name: 'Transaction Team Dashboard',
    bradcrumb: ['Meeting Requests', 'Meeting Details', 'Property details'],
    excat: true,
    module: 'TRANSACTION',
    component: PropertyDetailsModule,
  },

  {
    path: '/admin/advisors',
    name: 'Add New Posting',
    bradcrumb: false,
    excat: true,
    component: Advisors,
  },
  {
    path: '/admin/posts/add-new-post/basic-details',
    name: 'Add New Post',
    bradcrumb: ['Users', 'Add new Posting'],
    excat: true,
    component: AddNewPost,
    stepper: '1',
    module: 'NEW POST'
  },
  {
    path: '/admin/posts/add-new-post/address',
    name: 'Add New Post',
    bradcrumb: ['Users', 'Add new Posting'],
    excat: true,
    component: AddNewPost2,
    stepper: '2',
    module: 'NEW POST'
  },
  {
    path: '/admin/posts/add-new-post/pics',
    name: 'Add New Post',
    bradcrumb: ['Users', 'Add new Posting'],
    excat: true,
    component: AddNewPost3,
    stepper: '3',
    module: 'NEW POST'
  },
  {
    path: '/admin/posts/add-new-post/info',
    name: 'Add New Post',
    bradcrumb: ['Users', 'Add new Posting'],
    excat: true,
    component: AddNewPost4,
    stepper: '4',
    module: 'NEW POST'
  },
  {
    path: '/admin/posts/add-new-post/select_plan',
    name: 'Add New Post',
    bradcrumb: ['Users', 'Add new Posting'],
    excat: true,
    component: AddNewPost5,
    stepper: '5',
    module: 'NEW POST'
  },

  //Static Mobile Numbers
  {
    path: '/admin/static-mobile-numbers',
    name: 'Static Mobile Numbers',
    bradcrumb: [],
    excat: true,
    component: StaticMobNumbers
  },

  //Add coins
  {
    path: '/admin/add-coins',
    name: 'Add Coins',
    bradcrumb: [],
    excat: true,
    component: AddCoins
  },

  {
    path: '/admin/smartdoor-cities',
    name: 'Smartdoor Cities',
    bradcrumb: false,
    excat: true,
    component: SmartDoorCities
  },

  {
    path: '/admin/chat-history',
    name: 'Chat History',
    bradcrumb: ['Back'],
    excat: true,
    module: 'EXECUTION',
    component: ChatWithOwner
  },

  {
    path: '/admin/featured-videos',
    name: 'Featured Videos',
    bradcrumb: false,
    excat: true,
    component: FeaturedVideos
  },

  {
    path: '/admin/marketingAgency/addAgency',
    name: 'Marketing Agency',
    bradcrumb: ['Marketing Agency', 'Add New'],
    excat: false,
    module: 'MARKETING',
    component: Add_EditAgency
  },

  {
    path: '/admin/marketingAgency/agencyDetails/edit-agency',
    name: 'Edit Agency Details',
    bradcrumb: ['Marketing Agency', 'Agency Details', 'Edit Agency Details'],
    excat: false,
    module: 'MARKETING',
    component: Add_EditAgency
  },

  {
    path: '/admin/marketingAgency/agencyDetails',
    name: 'Agency Details',
    bradcrumb: ['Marketing Agency', 'Agency Details'],
    excat: false,
    module: 'MARKETING',
    component: AgencyDetail
  },

  {
    path: '/admin/marketingAgency',
    name: 'Marketing Agency',
    bradcrumb: false,
    excat: true,
    module: 'MARKETING',
    component: MarketingAgency
  },

  {
    path: '/admin/agencyProperties',
    name: 'Properties',
    bradcrumb: false,
    excat: true,
    title: { formTitle: 'agencyName' },
    module: 'MARKETING',
    component: AgencyProperty
  },

  {
    path: '/admin/agencyCustomers/customer-details',
    name: 'Customer Details',
    bradcrumb: ['Customers', 'Customer Details'],
    excat: true,
    // module:'MARKETING',
    component: CustomerDetails
  },

  {
    path: '/admin/agencyCustomers',
    name: 'Customers',
    bradcrumb: false,
    excat: true,
    title: { formTitle: 'agencyName' },
    // module:'MARKETING',
    component: AgencyCustomers
  },

  {
    path: '/admin/executives/add-new-executive',
    name: 'Add New Executive',
    bradcrumb: ['Executive management', 'Add New'],
    excat: true,
    // module:'MARKETING',
    component: AgencyExecutives
  },

  {
    path: '/admin/executives/executive-details/edit-executive',
    name: 'Edit Executive',
    bradcrumb: ['Executive management', 'Executive Details', 'Edit Executive'],
    excat: true,
    // module:'MARKETING',
    component: AgencyExecutives
  },

  {
    path: '/admin/executives/executive-details',
    name: 'Executive Details',
    bradcrumb: ['Executive management', 'Executive Details'],
    excat: true,
    // module:'MARKETING',
    component: ExecutiveDetails
  },

  {
    path: '/admin/executives',
    name: 'Executive Management',
    bradcrumb: false,
    excat: true,
    // module:'MARKETING',
    component: ExecutiveList
  },

  {
    path: '/admin/executive/properties/NewPost/BasicDetails',
    name: 'Basic Details',
    bradcrumb: ['Property Postings', 'Add New  Post', 'Basic Details'],
    excat: true,
    // module:'MARKETING',
    component: BasicDetails
  },

  {
    path: '/admin/executive/properties/NewPost/Uploads',
    name: 'Uploads',
    bradcrumb: ['Property Postings', 'Add New  Post', 'Uploads'],
    excat: true,
    // module:'MARKETING',
    component: Uploads
  },

  {
    path: '/admin/executive/properties/NewPost/TermsConditions',
    name: 'TermsConditions',
    bradcrumb: ['Property Postings', 'Add New  Post', 'TermsConditions'],
    excat: true,
    // module:'MARKETING',
    component: TermsConditions
  },

  {
    path: '/admin/properties/property-details',
    name: 'Properties',
    bradcrumb: ['Add New Posting', 'Property Details'],
    excat: true,
    // module:'MARKETING',
    component: PropertyDetailsModule
  },

  {
    path: '/admin/executive/properties/NewPost',
    name: 'Add New Posting',
    bradcrumb: ['Property Postings', 'Add New  Post'],
    excat: true,
    // module:'MARKETING',
    component: PostingMainPage
  },

  {
    path: '/admin/executive/properties',
    name: 'Add New Posting',
    bradcrumb: false,
    excat: true,
    // module:'MARKETING',
    component: ExecutiveHome
  },

  {
    path: '/admin/corporate/editCorporate',
    name: 'Edit corporate',
    bradcrumb: ['Corporate', 'Edit corporate'],
    excat: false,
    // module:'Corporate',
    component: AddnewCorporate
  },
  {
    path: '/admin/corporate/addNewCorporate',
    name: 'Add New corporate',
    bradcrumb: ['Corporate', 'Add New corporate'],
    excat: false,
    // module:'Corporate',
    component: AddnewCorporate
  },

  {
    path: '/admin/corporate/corporateProperties/propertyDetails',
    name: 'Property Details',
    bradcrumb: ['Corporate', 'corporate properties'],
    excat: false,
    // module:'Corporate',
    component: PropertyDetailsModule
  },

  {
    path: '/admin/corporate/corporateProperties',
    name: 'Add New corporate',
    bradcrumb: ['Corporate', 'corporate properties'],
    excat: false,
    // module:'Corporate',
    component: CorporateProperty
  },

  {
    path: '/admin/corporate/corporateDetails',
    name: 'Corporate Companies',
    bradcrumb: ['Corporate', 'Corporate Details'],
    excat: false,
    // module:'Corporate',
    component: CorporateDetails
  },

  {
    path: '/admin/corporate',
    name: 'Corporate',
    bradcrumb: false,
    excat: false,
    module: 'Corporate',
    component: Corporate
  },

  {
    path: '/admin/broker',
    name: 'Brokers',
    bradcrumb: false,
    excat: true,
    component: Brokers,
  },
  {
    path: '/admin/getBrokerDetailsForApprove/:brokerdetailId',
    name: 'Brokers',
    bradcrumb: ['Brokers', 'Brokers Approved'],
    excat: true,
    component: BrokerApprovedDetail,
  },
  {
    path: '/admin/BrokerDetails',
    name: 'Brokers',
    bradcrumb: ['Brokers', 'Broker Details'],
    breadcrumb: false,
    excat: true,
    component: BrokerDetail,
  },

  {
    path: '/admin/batteryLevelCheck/viewProperty',
    name: 'Property Details',
    bradcrumb: ['Battery Level Check', 'Property Details'],
    excat: true,
    component: PropertyDetailsModule,
  },

  {
    path: '/admin/batteryLevelCheck',
    name: 'Battery Level Check',
    bradcrumb: false,
    excat: true,
    component: BatteryLvlChk,
  },

  {
    path: '/admin/hub-list',
    name: 'Hub List',
    bradcrumb: false,
    excat: true,
    component: HubList
  },

  {
    path: '/admin/kit-list/kit-devices',
    name: 'Kit Devices',
    bradcrumb: ['Kit List', 'Kit Devices'],
    excat: true,
    component: KitDevices
  },
  {
    path: '/admin/kit-list',
    name: 'Kit List',
    bradcrumb: false,
    excat: true,
    component: Kits
  },

  {
    path: '/admin/builders/builder-details/add-new-project',
    name: 'Add New Project',
    bradcrumb: ["Project Posting", "Add New Project"],
    excat: true,
    component: ProjectPosting
  },

  {
    path: '/admin/builders/builder-details/project-details',
    name: 'Builder Details',
    bradcrumb: ["Builders", "Builder Details", "Project Details"],
    excat: true,
    component: ProjectDetailsPage
  },

  {
    path: '/admin/builders/builder-details',
    name: 'Builder Details',
    bradcrumb: ["Builders", "Builder Details"],
    excat: true,
    component: BuilderInfo
  },

  {
    path: '/admin/builders/builder-profile',
    name: 'Builder Profile',
    bradcrumb: ["Builders", "Builder Profile"],
    excat: true,
    component: BuilderProfileDetails
  },

  {
    path: '/admin/builders',
    name: 'Builders',
    bradcrumb: false,
    excat: true,
    component: BuilderList
  },
  
  {
    path: '/admin/builder-profile',
    name: 'Builder Profile',
    bradcrumb: false,
    excat: true,
    component: BuilderProfileDetails
  },

  {
    path: '/admin/builder-projects',
    name: 'Builder Projects',
    bradcrumb: false,
    excat: true,
    component: BuilderProjectList
  },

  {
    path: '/admin/builder-project-leads',
    name: 'Download Builder Project Leads',
    bradcrumb: false,
    excat: true,
    component: BuilderLeads
  },

  {
    path: '/sign-up',
    name: '',
    bradcrumb: false,
    excat: true,
    component: SignUp
  },

  {
    path: '/admin/contact-leads',
    name: 'Contact Leads',
    bradcrumb: false,
    excat: true,
    component: ContactLeadList
  },

  {
    path: '/admin/loan-leads',
    name: 'Home Loan Leads',
    bradcrumb: false,
    excat: true,
    component: LoanLeads
  },

  {
    path: '/admin/city-digest-subscribers',
    name: 'City Digest Subscribers',
    bradcrumb: false,
    excat: true,
    component: CityDigestSubscribers
  },

  {
    path: '/admin/terms-and-conditions',
    name: 'Terms and Conditions',
    bradcrumb: false,
    excat: true,
    component: TermsAndConditions
  }, 
  
  {
    path: '/admin/all-kit-list/kit-details',
    name: 'Kit Details',
    bradcrumb: ["Kit List", "Kit Details"],
    excat: true,
    component: SDKitDetails
  }, 
  
  {
    path: '/admin/all-kit-list',
    name: 'Kit List',
    bradcrumb: false,
    excat: true,
    component: AllKitList
  }, 
  
  {
    path: '/admin/preconfigured-devices',
    name: 'Preconfigured Devices',
    bradcrumb: false,
    excat: true,
    component: PreconfiguredDevices
  }, 

  {
    path: '/admin/return-requests',
    name: 'Return Requests',
    bradcrumb: false,
    excat: true,
    component: ReturnRequests
  }, 

  {
    path: '/admin/camera-dashboard/viewProperty',
    name: 'Property Details',
    bradcrumb: ['Camera Dashboard', 'Property Details'],
    excat: true,
    component: PropertyDetailsModule,
  },
  
  {
    path: '/admin/camera-dashboard',
    name: 'Camera Dashboard',
    bradcrumb: false,
    excat: true,
    component: CameraDashboard
  },

  {
    path: '/admin/camera-media-dashboard/:cameraId',
    name: 'Camera Media Detail',
    bradcrumb: ['Camera Media Dashboard', 'Camera Media Detail'],
    excat: true,
    component: CameraMediaDetail
  },

  {
    path: '/admin/camera-media-dashboard',
    name: 'Camera Media Dashboard',
    bradcrumb: false,
    excat: true,
    component: CameraMediaDashboard
  },

  {
    path: '/admin/smartlock-dashboard/viewProperty',
    name: 'Property Details',
    bradcrumb: ['Smartlock Dashboard', 'Property Details'],
    excat: true,
    component: PropertyDetailsModule,
  },
  
  {
    path: '/admin/smartlock-dashboard',
    name: 'Smartlock Dashboard',
    bradcrumb: false,
    excat: true,
    component: SmartlockDashboard
  },

  {
    path: '/admin/sim-dashboard/viewProperty',
    name: 'Property Details',
    bradcrumb: ['SIM Dashboard', 'Property Details'],
    excat: true,
    component: PropertyDetailsModule,
  },

  {
    path: '/admin/sim-dashboard',
    name: 'SIM Dashboard',
    bradcrumb: false,
    excat: true,
    component: SimDashboard
  },

  {
    path: '/admin/master-data-sheet',
    name: 'Master Data Sheet',
    bradcrumb: false,
    excat: true,
    component: MasterDataSheet
  },
  
  {
    path: '/admin/property-details/:notificationId',
    name: 'Property Details',
    bradcrumb: false,
    excat: true,
    component: PropertyDetailsModule
  }, 
  
  // {
  //   path: '/admin/execution/installation-detail/property-details',
  //   name: 'Installation Team Dashboard',
  //   bradcrumb: [ 'Installation Team', 'Task Details', 'Property Details' ],
  //   excat: true,
  //   module: 'EXECUTION',
  //   component: PropertyDetailsModule,
  // },

  // Builder Project
  // { "path": "/builder/projects/detail/:builderProjectId", name:"Builder Project", bradcrumb:["Builder Projects", "Project Details"], excat:true, module: "BUILDER", component: BuilderProjectView},
  // { "path": "/builder/builder-property/new-builder-property", name:"Builder Project - Posting", bradcrumb: ["Builder Project",	"Add New"], excat:true, module: "BUILDER", component: BuilderProperty },
  // { "path": "/builder/projects", name:"Builder Project", excat:true, module: "BUILDER", component:  BuilderPropertyListing },
];

export default routeData;

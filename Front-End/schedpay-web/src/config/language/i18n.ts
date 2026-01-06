export const i18n = {
  "en-EN": {
    // NAV
    dashboard: "Dashboard",
    appointments: "Appointments",
    list: "List",
    create: "Create",
    customers: "Customers",
    services: "Services",
    settings: "Settings",

    // GENERAL
    loading: "Loading",
    invalidLink: "Invalid link.",

    // NOTE: You have both "sells" and "sales" in UI. Keep both to avoid breaking existing screens.
    sells: "Sells",
    sales: "Sales",

    // COMMON
    total: "Total",
    paid: "Paid",
    remaining: "Remaining",
    status: "Status",
    all: "All",
    records: "records",
    page: "Page",
    detail: "Detail",
    cancel: "Cancel",
    previous: "Previous",
    next: "Next",
    first: "First",
    last: "Last",
    clearFilters: "Clear Filters",
    refresh: "Refresh",
    retry: "Retry",

    // FILTER COMMON
    searchPlaceholder: "Customer name, status…",
    customerSearchPlaceholder: "Search: title, customer name",
    onlyOpen: "Only Open",
    onlyClosed: "Only Closed",
    onlyUnpaid: "Only Unpaid",
    pending: "Pending",
    totalCount: "Total",
    noRecords: "No records found.",

    // AUTH / SESSION
    logout: "Log Out",
    logoutTitle: "Log out?",
    logoutDescription: "Your current session will be terminated.",

    // DASHBOARD
    freeTier: "Free tier",
    freeTierDescription: "Core features enabled. Premium modules optional.",
    dashboardSubtitle: "Key metrics, compact view",
    dashboardLoadError: "Dashboard data could not be loaded",
    dashboardUnavailable: "Server is unavailable. Please try again later.",
    today: "Today",
    thisWeek: "Week",
    thisMonth: "Month",
    thisYear: "Year",

    // ERRORS (GENERIC)
    timeoutMessage: "Request timed out.",
    networkErrorMessage: "Cannot reach server. Check Internet/VPN/SSL.",
    unknownErrorMessage: "Unexpected error.",
    unauthorized: "Session expired or not found.",
    forbidden: "You are not authorized to perform this action.",
    notFound: "Resource not found.",
    conflict: "Conflict occurred.",
    rateLimit: "Too many requests.",
    serverError: "Server error.",
    httpError: "Request failed.",

    // APPOINTMENTS (COMMON)
    allAppointments: "All appointments",
    sellAdded: "Sell added",
    appointmentDetailFetchError: "Appointment detail could not be loaded.",
    appointmentDetailCheckTitle: "Appointment Review",

    // APPOINTMENT CREATE
    appointmentCreateTitle: "Create Appointment",
    appointmentCreateSubtitle: "Customer verification → appointment details → service items",

    appointmentCreateCustomerQueryTitle: "Customer Lookup",
    appointmentCreateVerified: "Verified",
    appointmentCreateWaiting: "Waiting",

    appointmentCreateCustomerPhoneLabel: "Customer Phone",
    appointmentCreateCustomerPhonePlaceholder: "5001002030",
    appointmentCreateFetchCustomer: "Fetch",

    appointmentCreateFullNameLabel: "Full name",
    appointmentCreateEmailLabel: "Email",
    appointmentCreateKeyLabel: "Key",

    appointmentCreateDetailsTitle: "Appointment Details",
    appointmentCreateAddService: "Add service",
    appointmentCreateSave: "Save",

    appointmentCreateTitleLabel: "Title",
    appointmentCreateTitlePlaceholder: "e.g. Follow-up appointment",

    appointmentCreateDateLabel: "Appointment Date",
    appointmentCreateNoteLabel: "Note",
    appointmentCreateOptionalPlaceholder: "Optional",

    appointmentCreateServiceItemsTitle: "Service Items",
    appointmentCreateServiceLabel: "Service",
    appointmentCreateServicePlaceholder: "Select...",
    appointmentCreateQuantityLabel: "Quantity",
    appointmentCreateRemoveAria: "Remove",

    appointmentCreateRulesHint: "The same service cannot be selected more than once. At least 1 service is required.",
    appointmentCreatePayloadPreviewTitle: "Payload Preview",

    // APPOINTMENT CREATE - VALIDATION / ERRORS
    appointmentCreatePhoneMinLengthError: "Phone number must be at least 9 digits.",
    appointmentCreateCustomerNotFound: "Customer not found.",
    appointmentCreateCustomerLookupFailed: "Customer lookup failed.",
    appointmentCreateRequireCustomerBeforeSave: "You must lookup the customer by phone first.",
    appointmentCreateTitleRequired: "Title is required.",
    appointmentCreateDateRequired: "Appointment date is required.",
    appointmentCreateAtLeastOneService: "You must select at least 1 service.",
    appointmentCreateQuantityMinError: "Service quantity must be 1 or greater.",
    appointmentCreateDuplicateServiceError: "The same service cannot be selected multiple times.",
    appointmentCreateGenericSaveError: "Appointment could not be created.",

    // APPOINTMENT DETAIL
    appointmentDetailTitle: "Appointment Detail",
    appointmentDetailLoading: "Loading…",
    appointmentDetailNotFound: "Record not found.",
    appointmentDetailInvalidLink: "Invalid link.",

    appointmentDetailSellAdded: "Sell added",
    appointmentDetailNoSell: "No sell",

    appointmentDetailAddSell: "Add sell",
    appointmentDetailRefresh: "Refresh",

    appointmentDetailCustomerLabel: "Customer",
    appointmentDetailCustomerDetail: "Customer detail",
    appointmentDetailServiceTotal: "Service total",
    appointmentDetailNote: "Note",

    appointmentDetailServicesTitle: "Services",
    appointmentDetailItems: "items",
    appointmentDetailServiceCol: "Service",
    appointmentDetailQtyCol: "Qty",
    appointmentDetailUnitCol: "Unit",
    appointmentDetailTotalCol: "Total",
    appointmentDetailGrandTotal: "Grand total",

    appointmentDetailSaleTitle: "Sale detail",
    appointmentDetailSaleSummaryTotal: "Total",
    appointmentDetailSaleSummaryFirstPayment: "First payment",
    appointmentDetailSaleSummaryInstallments: "Installments",

    appointmentDetailSystemTotal: "System total",
    appointmentDetailSaleTotal: "Sale total",
    appointmentDetailRemainingInstallment: "Remaining installment",
    appointmentDetailState: "State",
    appointmentDetailClosed: "Closed",
    appointmentDetailOngoing: "Ongoing",

    appointmentDetailInstallmentNo: "No",
    appointmentDetailInstallmentAmount: "Amount",
    appointmentDetailInstallmentDue: "Due",
    appointmentDetailInstallmentPayment: "Payment",
    appointmentDetailInstallmentStatus: "Status",
    appointmentDetailPaid: "Paid",
    appointmentDetailPay: "Pay",

    // APPOINTMENT DETAIL - DIALOG
    appointmentDetailAddSellDialogTitle: "Add sell",
    appointmentDetailAddSellDialogDesc: "Create a sale linked to this appointment and define the installment plan.",
    appointmentDetailTotalAmountLabel: "Total amount *",
    appointmentDetailFirstPaymentLabel: "First payment *",
    appointmentDetailTotalCheckTitle: "Total check",
    appointmentDetailAmountsMatch: "Amounts match",
    appointmentDetailDiff: "Diff",
    appointmentDetailInstallmentPlanTitle: "Installment plan",
    appointmentDetailAddInstallment: "Add installment",
    appointmentDetailDelete: "Delete",
    appointmentDetailInstallmentEmptyHint: "You can create a sale with only the first payment without adding installments.",
    appointmentDetailCancel: "Cancel",
    appointmentDetailCreateSell: "Create sell",
    appointmentDetailSaving: "Saving...",

    // APPOINTMENT DETAIL - NETWORK/BUSINESS ERRORS
    appointmentDetailLoadError: "Appointment detail could not be loaded.",
    appointmentDetailPaymentFailed: "Payment registration could not be completed.",
    appointmentDetailSellCreateFailed: "Sell could not be created.",

    // APPOINTMENT DETAIL - ZOD VALIDATION MESSAGES
    appointmentDetailValFirstPaymentMin: "First payment must be 0 or greater.",
    appointmentDetailValTotalAmountMin: "Total amount must be greater than 0.",
    appointmentDetailValInstallmentAmountPositive: "Amount must be greater than 0.",
    appointmentDetailValDueDateRequired: "Due date is required.",
    appointmentDetailValTotalNotEqual: "Total does not match system total!",
    appointmentDetailValDueDateOrder: "Due dates must be in ascending order.",

    // SALES LIST (PAGE)
    salesTitle: "Sales",
    salesSubtitle: "Filter sales records and monitor payment status.",
    salesLoadError: "Sales list could not be loaded.",

    searchLabel: "Search",
    salesSearchPlaceholder: "Customer name, status…",

    minTotal: "Min total",
    maxTotal: "Max total",
    exampleAmount: "e.g. 1000",

    onlyOpenTitle: "Only Open",
    onlyOpenDesc: "Ongoing sales",
    onlyClosedTitle: "Only Closed",
    onlyClosedDesc: "Fully paid sales",
    onlyUnpaidTitle: "Only Unpaid",
    onlyUnpaidDesc: "Paid amount is 0",

    kpiRecords: "Records",
    kpiTotal: "Total",
    kpiPaid: "Paid",
    kpiRemaining: "Remaining",
    kpiOpenClosed: "Open / Closed",

    shown: "Shown",
    pageSizeLabel: "Page size",

    statusUnpaid: "Unpaid",
    statusClosed: "Closed",
    statusOngoing: "Ongoing",

    customerCol: "Customer",
    totalCol: "Total",
    paidCol: "Paid",
    remainingCol: "Remaining",
    statusCol: "Status",

    noMatchingRecords: "No records match your filters.",

    // CUSTOMER LIST
    customersTitle: "Customers",
    customersSubtitle: "Customer list • {count} records",
    customersSearchPlaceholder: "Search: name, phone",
    customersNoRecords: "No records found.",
    customersShowing: "Showing {from}–{to} of {total}",
    customersAppointmentsLabel: "Appointments: {count}",
    customersTotalLabel: "Total: {amount}",

    // CUSTOMER DETAIL
    customerDetailTitle: "Customer Detail",
    customerDetailLoading: "Loading…",
    customerDetailNotFound: "Record not found.",
    customerDetailInvalidLink: "Invalid link.",
    customerDetailLoadError: "Customer detail could not be loaded.",

    customersBackToList: "Customer list",

    customerDetailNoEmail: "No email",
    customerDetailNoAddress: "-",
    customerDetailCreatedAt: "Created: {date}",

    customerDetailTotalAppointments: "Total appointments",
    customerDetailTotalServices: "Total services",
    customerDetailAddress: "Address",

    customerDetailAppointmentsTitle: "Appointments",
    customerDetailRecords: "{count} records",

    customerDetailColTitle: "Title",
    customerDetailColDate: "Date",
    customerDetailColServices: "Services",
    customerDetailColSale: "Sale",

    customerDetailSaleYes: "Yes",
    customerDetailSaleNo: "No",
    customerDetailNoAppointments: "This customer has no appointments.",

    // CUSTOMER CREATE
    customerCreateTitle: "Create customer",
    customerCreateSubtitle: "Required: Name, Surname, Phone. If Company is enabled, Company name becomes required.",

    customerCreateErrorGeneric: "Customer could not be created.",

    customerCreateNameLabel: "Name *",
    customerCreateNamePlaceholder: "e.g. Ahmet",
    customerCreateSurnameLabel: "Surname *",
    customerCreateSurnamePlaceholder: "e.g. Yılmaz",
    customerCreatePhoneLabel: "Phone *",
    customerCreatePhonePlaceholder: "5xxxxxxxxx (e.g. 5001002030)",
    customerCreateEmailLabel: "Email",
    customerCreateEmailPlaceholder: "optional",

    customerCreateCompanyToggleTitle: "Company customer",
    customerCreateCompanyToggleDesc: "When enabled, company name becomes mandatory.",
    customerCreateCompanyNameLabel: "Company name *",
    customerCreateCompanyNamePlaceholder: "e.g. Test Company Ltd.",

    customerCreateCancel: "Cancel",
    customerCreateSave: "Save",
    customerCreateSaving: "Saving...",

    valNameRequired: "Name is required.",
    valNameRegex: "Name can contain only letters and spaces (including Turkish characters).",
    valSurnameRequired: "Surname is required.",
    valSurnameRegex: "Surname can contain only letters and spaces (including Turkish characters).",
    valPhoneRequired: "Phone is required.",
    valPhoneRegex: "Phone format must be 5xxxxxxxxx (e.g. 5001002030).",
    valEmailInvalid: "Please enter a valid email.",
    valCompanyNameRegex: "Company name can contain only letters and spaces (including Turkish characters).",
    valCompanyNameRequired: "Company name is required.",

    // SERVICES LIST
    servicesTitle: "Services",
    servicesSubtitle: "List services, filter them, and track usage metrics.",
    servicesLoadError: "Service list could not be loaded.",
    servicesActiveUpdateFailed: "Active status could not be updated.",

    servicesSearchPlaceholder: "Service name…",
    minPrice: "Min price",
    maxPrice: "Max price",
    confirmBadge: "Confirm",

    servicesKpiRecordsHint: "Number of filtered services",
    servicesKpiTotalUsage: "Total usage",
    servicesKpiTotalUsageHint: "Total usage count",
    servicesKpiConfirmedUsage: "Confirmed usage",
    servicesKpiConfirmedUsageHint: "Confirmed usage count",
    servicesKpiAvgPrice: "Average price",
    servicesKpiAvgPriceHint: "Average based on filters",
    servicesKpiActive: "Active",
    servicesKpiActiveHint: "Active service count",

    servicesCol: "Service",
    priceCol: "Price",
    usageCol: "Usage",
    confirmedCol: "Confirmed",
    activeCol: "Active",
    keyLabel: "Key",
    active: "Active",
    passive: "Passive",

    // SERVICES DETAIL
    serviceDetailTitle: "Service detail",
    serviceDetailLoadError: "Service detail could not be loaded.",
    serviceUpdateFailed: "Service could not be updated.",
    serviceAmountUpdateFailed: "Price could not be updated.",

    unitAmount: "Unit amount",
    updatePrice: "Update price",
    edit: "Edit",
    backToList: "Back to list",

    note: "Note",
    emptyValue: "—",
    appointmentRecord: "Appointment records",

    serviceAppointmentsSubtitle: "Filter the appointments where this service is used and navigate to details.",
    serviceAppointmentsSearchPlaceholder: "Appointment title, customer…",

    onlySellAddedTitle: "Only with sale",
    onlySellAddedDesc: "Appointments with a sale",
    onlySellNotAddedTitle: "Only without sale",
    onlySellNotAddedDesc: "Appointments without a sale",

    withSell: "With sale",
    withoutSell: "Without sale",

    appointmentCol: "Appointment",
    dateCol: "Date",
    sellCol: "Sale",
    customerDetail: "Customer detail",
    yes: "Yes",
    no: "No",

    current: "Current",
    newPrice: "New price",
    save: "Save",
    saving: "Saving...",
    valPriceNonNegative: "Enter a valid price (0 or greater).",

    serviceAmountDialogDesc: "Update the unit price of the service.",

    serviceUpdateTitle: "Update service",
    serviceUpdateDesc: "Update name and note fields.",
    serviceName: "Service name",
    valServiceNameRequired: "Service name is required.",

    // SERVICES CREATE
    serviceCreateTitle: "Add Services",
    serviceCreateSubtitle: "Create multiple services in a single operation.",

    serviceCreateAddRow: "Add Row",
    serviceCreateSave: "Save",
    serviceCreateSaving: "Saving...",

    serviceCreateColName: "Service Name *",
    serviceCreateColAmount: "Amount",
    serviceCreateColNote: "Note",
    serviceCreateColActive: "Active",

    serviceCreateNamePlaceholder: "e.g. Service 1",
    serviceCreateNotePlaceholder: "Optional (max 300 characters)",
    serviceCreateActiveLabel: "Active",

    serviceCreateDeleteRow: "Delete",
    serviceCreateNoRows: "No rows yet.",
    serviceCreateTotalRows: "Total rows",
    serviceCreateClear: "Clear",

    // errors / toast
    serviceCreateErrorGeneric: "Service creation failed.",

    // validation
    serviceCreateValFixErrors: "Please fix the invalid fields.",
    serviceCreateValDuplicateName: "The same service name appears in multiple rows. Please make them unique.",

    serviceCreateValNameRequired: "Service name is required.",
    serviceCreateValNameMin: "Service name must be at least 2 characters.",
    serviceCreateValNameInvalidChars: "Service name contains invalid characters.",

    serviceCreateValAmountInvalid: "Invalid amount.",
    serviceCreateValAmountMin: "Amount must be 0 or greater.",

    serviceCreateValNoteMax: "Note can be up to 300 characters.",

    // SETTINGS
    settingsTitle: "Settings",
    settingsSubtitle: "Manage profile, password, and system backup operations from a single panel.",
    settingsBeta: "Beta",

    settingsTabProfile: "Profile",
    settingsTabPassword: "Password",
    settingsTabBackup: "DB Backup",

    // Profile
    settingsProfileTitle: "Profile",
    settingsProfileSubtitle: "Basic profile fields. In later versions, role/org/preferences will be expanded.",

    settingsProfileNameLabel: "Name *",
    settingsProfileSurnameLabel: "Surname *",
    settingsProfilePhoneLabel: "Phone",
    settingsProfileEmailLabel: "Email",
    settingsProfilePhonePlaceholder: "5xxxxxxxxx",

    settingsClear: "Clear",
    settingsSave: "Save",
    settingsSaving: "Saving...",

    settingsProfileToastBase: "Profile is in baseline mode. UI is ready; API integration will follow.",

    // Profile validation
    settingsValNameRequired: "Name is required.",
    settingsValNameRegex: "Name can contain only letters and spaces.",
    settingsValSurnameRequired: "Surname is required.",
    settingsValSurnameRegex: "Surname can contain only letters and spaces.",
    settingsValPhoneRegex: "Phone format must be 5xxxxxxxxx (e.g. 5001002030).",
    settingsValEmailInvalid: "Please enter a valid email.",

    // Password
    settingsPasswordTitle: "Update Password",
    settingsPasswordSubtitle: "Update your password according to your security policy. (Baseline)",

    settingsPasswordCurrentLabel: "Current Password *",
    settingsPasswordNewLabel: "New Password *",
    settingsPasswordConfirmLabel: "Confirm New Password *",

    settingsPasswordUpdate: "Update Password",
    settingsPasswordUpdating: "Updating...",

    settingsPasswordToastBase: "Password update is in baseline mode. API integration will be added later.",

    // Password validation
    settingsValCurrentPasswordRequired: "Current password is required.",
    settingsValNewPasswordRequired: "New password is required.",
    settingsValConfirmPasswordRequired: "Password confirmation is required.",
    settingsValNewPasswordMin: "New password must be at least 8 characters.",
    settingsValPasswordMismatch: "Passwords do not match.",
    settingsValNewPasswordSameAsCurrent: "New password cannot be the same as the current password.",

    // Backup
    settingsBackupTitle: "Database Backup",
    settingsBackupSubtitle:
      "System backup operation. This may consume resources in production; run in a controlled manner.",

    settingsBackupManualTitle: "Run Manual Backup",
    settingsBackupEndpointHint: "Endpoint:",
    settingsBackupRoadmap:
      "Roadmap: scheduled backups, storage target selection (local/s3), backup history and download links.",

    settingsBackupAction: "Backup Now",
    settingsBackupWorking: "Backing up...",
    settingsBackupErrorGeneric: "Backup operation could not be completed.",

    // LOGIN
    loginTitle: "Sign in to your account",
    loginSubtitle: "Enter your credentials to continue",
    loginUsernameLabel: "Email",
    loginUsernamePlaceholder: "Email",
    loginPasswordLabel: "Password",
    loginPasswordPlaceholder: "Your password",
    loginShowPassword: "Show password",
    loginHidePassword: "Hide password",
    loginButton: "Sign In",
    loginLoading: "Signing in...",
    loginAlreadyLoggedIn: "You are already signed in.",
    loginRequiredFields: "Email and password are required.",
    loginSuccess: "Signed in successfully.",
    loginInvalidCredentials: "Invalid email or password.",
    loginFooterBrand: "SchedPay",
    loginFooterRights: "All rights reserved.",

    btnApiTest: "Test API",

    // USER CREATE
    userCreateTitle: "Create User",
    userCreateSubtitle: "Fill in name, surname, username, email and password information.",
    userCreateNameLabel: "Name *",
    userCreateNamePlaceholder: "e.g. John",
    userCreateSurnameLabel: "Surname *",
    userCreateSurnamePlaceholder: "e.g. Doe",
    userCreateUsernameLabel: "Username *",
    userCreateUsernamePlaceholder: "e.g. john.doe",
    userCreateEmailLabel: "Email *",
    userCreateEmailPlaceholder: "e.g. john@company.com",
    userCreatePasswordLabel: "Password *",
    userCreatePasswordPlaceholder: "At least 8 characters",
    userCreatePasswordHint: "Minimum 8 characters is recommended. Your org policy may require upper/lowercase and special characters.",
    userCreateShowPassword: "Show password",
    userCreateHidePassword: "Hide password",
    userCreateSuccess: "User created successfully.",
    userCreateErrorGeneric: "User could not be created.",

    userCreateValNameRequired: "Name is required.",
    userCreateValNameRegex: "Name can only contain letters and spaces.",
    userCreateValSurnameRequired: "Surname is required.",
    userCreateValSurnameRegex: "Surname can only contain letters and spaces.",
    userCreateValUsernameMin: "Username must be at least 3 characters.",
    userCreateValUsernameMax: "Username must be at most 50 characters.",
    userCreateValUsernameRegex: "Username can contain only letters, numbers, dot, underscore and hyphen.",
    userCreateValEmailRequired: "Email is required.",
    userCreateValEmailInvalid: "Enter a valid email.",
    userCreateValPasswordMin: "Password must be at least 8 characters.",

    commonSave: "Save",
    commonSaving: "Saving...",
    commonClear: "Clear",

    secretPassTitle: "Secret Key",
    secretPassPlaceholder: "Enter secret key",
    secretPassRequired: "Secret key is required.",

    goCreatePrivateUser: "Go to the private user creation page.",
  },

  "tr-TR": {
    // NAV
    dashboard: "Gösterge Paneli",
    appointments: "Randevular",
    list: "Liste",
    create: "Oluştur",
    customers: "Müşteriler",
    services: "Hizmetler",
    settings: "Ayarlar",

    // GENERAL
    loading: "Yükleniyor",
    invalidLink: "Geçersiz bağlantı.",

    // NOTE: Keep both to avoid breaking existing screens.
    sells: "Satışlar",
    sales: "Satışlar",

    // COMMON
    total: "Toplam",
    paid: "Ödenen",
    remaining: "Kalan",
    status: "Durum",
    all: "Tümü",
    records: "kayıt",
    page: "Sayfa",
    detail: "Detay",
    cancel: "Vazgeç",
    previous: "Önceki",
    next: "Sonraki",
    first: "İlk",
    last: "Son",
    clearFilters: "Filtreleri Temizle",
    refresh: "Yenile",
    retry: "Tekrar dene",

    // FILTER COMMON
    searchPlaceholder: "Müşteri adı, durum…",
    customerSearchPlaceholder: "Ara: başlık, müşteri adı",
    onlyOpen: "Sadece Açık",
    onlyClosed: "Sadece Kapalı",
    onlyUnpaid: "Sadece Ödenmedi",
    pending: "Beklemede",
    totalCount: "Toplam",
    noRecords: "Kayıt bulunamadı.",

    // AUTH / SESSION
    logout: "Çıkış Yap",
    logoutTitle: "Oturum kapatılsın mı?",
    logoutDescription: "Mevcut oturumunuz sonlandırılacaktır.",

    // DASHBOARD
    freeTier: "Free tier",
    freeTierDescription: "Core features enabled. Premium modules optional.",
    dashboardSubtitle: "Kritik metrikler, kompakt görünüm",
    dashboardLoadError: "Dashboard verisi alınamadı",
    dashboardUnavailable: "Sunucuya erişilemiyor. Lütfen daha sonra tekrar deneyin.",
    today: "Bugün",
    thisWeek: "Hafta",
    thisMonth: "Ay",
    thisYear: "Yıl",

    // ERRORS (GENERIC)
    timeoutMessage: "İstek zaman aşımına uğradı.",
    networkErrorMessage: "Sunucuya ulaşılamadı. İnternet/VPN/SSL kontrol edin.",
    unknownErrorMessage: "Beklenmeyen hata.",
    unauthorized: "Oturum süresi doldu ya da Oturum bulunamadı.",
    forbidden: "Bu işlem için yetkiniz yok.",
    notFound: "Kaynak bulunamadı.",
    conflict: "Çakışma oluştu.",
    rateLimit: "Çok fazla istek.",
    serverError: "Sunucu hatası.",
    httpError: "İstek başarısız.",

    // APPOINTMENTS (COMMON)
    allAppointments: "Tüm randevular",
    sellAdded: "Satış eklenenler",
    appointmentDetailFetchError: "Randevu detayı alınamadı.",
    appointmentDetailCheckTitle: "Randevu Kontrolü",

    // APPOINTMENT CREATE
    appointmentCreateTitle: "Randevu Oluştur",
    appointmentCreateSubtitle: "Müşteri doğrulama → randevu bilgileri → servis kalemleri",

    appointmentCreateCustomerQueryTitle: "Müşteri Sorgu",
    appointmentCreateVerified: "Doğrulandı",
    appointmentCreateWaiting: "Bekliyor",

    appointmentCreateCustomerPhoneLabel: "Müşteri Telefonu",
    appointmentCreateCustomerPhonePlaceholder: "5001002030",
    appointmentCreateFetchCustomer: "Getir",

    appointmentCreateFullNameLabel: "Ad Soyad",
    appointmentCreateEmailLabel: "Mail",
    appointmentCreateKeyLabel: "Key",

    appointmentCreateDetailsTitle: "Randevu Bilgileri",
    appointmentCreateAddService: "Servis Ekle",
    appointmentCreateSave: "Kaydet",

    appointmentCreateTitleLabel: "Başlık",
    appointmentCreateTitlePlaceholder: "Örn: Kontrol randevusu",

    appointmentCreateDateLabel: "Randevu Tarihi",
    appointmentCreateNoteLabel: "Not",
    appointmentCreateOptionalPlaceholder: "Opsiyonel",

    appointmentCreateServiceItemsTitle: "Servis Kalemleri",
    appointmentCreateServiceLabel: "Servis",
    appointmentCreateServicePlaceholder: "Seçiniz...",
    appointmentCreateQuantityLabel: "Adet",
    appointmentCreateRemoveAria: "Kaldır",

    appointmentCreateRulesHint: "Aynı servis birden fazla kez seçilemez. En az 1 servis zorunludur.",
    appointmentCreatePayloadPreviewTitle: "Payload Preview",

    // APPOINTMENT CREATE - VALIDATION / ERRORS
    appointmentCreatePhoneMinLengthError: "Telefon numarası en az 9 haneli olmalı.",
    appointmentCreateCustomerNotFound: "Müşteri bulunamadı.",
    appointmentCreateCustomerLookupFailed: "Müşteri sorgulanamadı.",
    appointmentCreateRequireCustomerBeforeSave: "Önce müşteri telefonundan sorgulama yapmalısın.",
    appointmentCreateTitleRequired: "Başlık zorunlu.",
    appointmentCreateDateRequired: "Randevu tarihi zorunlu.",
    appointmentCreateAtLeastOneService: "En az 1 servis seçmelisin.",
    appointmentCreateQuantityMinError: "Servis adedi 1 veya daha büyük olmalı.",
    appointmentCreateDuplicateServiceError: "Aynı servis birden fazla kez seçilemez.",
    appointmentCreateGenericSaveError: "Randevu oluşturulamadı.",

    // APPOINTMENT DETAIL
    appointmentDetailTitle: "Randevu Detayı",
    appointmentDetailLoading: "Yükleniyor…",
    appointmentDetailNotFound: "Kayıt bulunamadı.",
    appointmentDetailInvalidLink: "Geçersiz bağlantı.",

    appointmentDetailSellAdded: "Satış Eklendi",
    appointmentDetailNoSell: "Satış Yok",

    appointmentDetailAddSell: "Satış Ekle",
    appointmentDetailRefresh: "Yenile",

    appointmentDetailCustomerLabel: "Müşteri",
    appointmentDetailCustomerDetail: "Müşteri Detay",

    appointmentDetailServiceTotal: "Hizmet Toplamı",
    appointmentDetailNote: "Not",

    appointmentDetailServicesTitle: "Hizmetler",
    appointmentDetailItems: "kalem",
    appointmentDetailServiceCol: "Hizmet",
    appointmentDetailQtyCol: "Adet",
    appointmentDetailUnitCol: "Birim",
    appointmentDetailTotalCol: "Toplam",
    appointmentDetailGrandTotal: "Genel Toplam",

    appointmentDetailSaleTitle: "Satış Detayı",
    appointmentDetailSaleSummaryTotal: "Toplam",
    appointmentDetailSaleSummaryFirstPayment: "İlk Ödeme",
    appointmentDetailSaleSummaryInstallments: "Taksit",

    appointmentDetailSystemTotal: "Sistem Toplam",
    appointmentDetailSaleTotal: "Satış Toplam",
    appointmentDetailRemainingInstallment: "Kalan Taksit",
    appointmentDetailState: "Durum",
    appointmentDetailClosed: "Kapandı",
    appointmentDetailOngoing: "Devam",

    appointmentDetailInstallmentNo: "No",
    appointmentDetailInstallmentAmount: "Tutar",
    appointmentDetailInstallmentDue: "Vade",
    appointmentDetailInstallmentPayment: "Ödeme",
    appointmentDetailInstallmentStatus: "Durum",
    appointmentDetailPaid: "Ödendi",
    appointmentDetailPay: "Öde",

    // APPOINTMENT DETAIL - DIALOG
    appointmentDetailAddSellDialogTitle: "Satış Ekle",
    appointmentDetailAddSellDialogDesc: "Randevuya bağlı satış oluşturun ve taksit planını tanımlayın.",
    appointmentDetailTotalAmountLabel: "Toplam Tutar *",
    appointmentDetailFirstPaymentLabel: "İlk Ödeme *",
    appointmentDetailTotalCheckTitle: "Toplam Kontrol",
    appointmentDetailAmountsMatch: "Tutarlar eşleşiyor",
    appointmentDetailDiff: "Fark",
    appointmentDetailInstallmentPlanTitle: "Taksit Planı",
    appointmentDetailAddInstallment: "Taksit Ekle",
    appointmentDetailDelete: "Sil",
    appointmentDetailInstallmentEmptyHint: "Taksit eklemeden sadece ilk ödeme ile satış oluşturabilirsiniz.",
    appointmentDetailCancel: "Vazgeç",
    appointmentDetailCreateSell: "Satış Oluştur",
    appointmentDetailSaving: "Kaydediliyor...",

    // APPOINTMENT DETAIL - NETWORK/BUSINESS ERRORS
    appointmentDetailLoadError: "Randevu detayı alınamadı.",
    appointmentDetailPaymentFailed: "Ödeme kayıt işlemi tamamlanamadı.",
    appointmentDetailSellCreateFailed: "Satış eklenemedi.",

    // APPOINTMENT DETAIL - ZOD VALIDATION MESSAGES
    appointmentDetailValFirstPaymentMin: "İlk ödeme 0 veya daha büyük olmalı.",
    appointmentDetailValTotalAmountMin: "Toplam tutar 0'dan büyük olmalı.",
    appointmentDetailValInstallmentAmountPositive: "Tutar 0'dan büyük olmalı.",
    appointmentDetailValDueDateRequired: "Vade tarihi zorunlu.",
    appointmentDetailValTotalNotEqual: "Tutar sistem toplamına eşit değil!",
    appointmentDetailValDueDateOrder: "Vade tarihleri artan sırada olmalı.",

    // SALES LIST (PAGE)
    salesTitle: "Satışlar",
    salesSubtitle: "Satış kayıtlarını filtreleyin, ödeme durumunu takip edin.",
    salesLoadError: "Satış listesi alınamadı.",

    searchLabel: "Arama",
    salesSearchPlaceholder: "Müşteri adı, durum…",

    minTotal: "Min Toplam",
    maxTotal: "Max Toplam",
    exampleAmount: "örn. 1000",

    onlyOpenTitle: "Sadece Açık",
    onlyOpenDesc: "Devam eden satışlar",
    onlyClosedTitle: "Sadece Kapalı",
    onlyClosedDesc: "Tamamı ödenmiş satışlar",
    onlyUnpaidTitle: "Sadece Ödenmedi",
    onlyUnpaidDesc: "Ödenen 0 olanlar",

    kpiRecords: "Kayıt",
    kpiTotal: "Toplam",
    kpiPaid: "Ödenen",
    kpiRemaining: "Kalan",
    kpiOpenClosed: "Açık / Kapalı",

    shown: "Gösterilen",
    pageSizeLabel: "Sayfa Boyutu",

    statusUnpaid: "Ödenmedi",
    statusClosed: "Kapandı",
    statusOngoing: "Devam",

    customerCol: "Müşteri",
    totalCol: "Toplam",
    paidCol: "Ödenen",
    remainingCol: "Kalan",
    statusCol: "Durum",

    noMatchingRecords: "Filtreye uygun kayıt bulunamadı.",

    // CUSTOMER LIST
    customersTitle: "Müşteriler",
    customersSubtitle: "Müşteri listesi • {count} kayıt",
    customersSearchPlaceholder: "Ara: ad soyad, telefon",
    customersNoRecords: "Kayıt bulunamadı.",
    customersShowing: "Gösterilen {from}–{to} / {total}",
    customersAppointmentsLabel: "Randevu: {count}",
    customersTotalLabel: "Toplam: {amount}",

    // CUSTOMER DETAIL
    customerDetailTitle: "Müşteri Detayı",
    customerDetailLoading: "Yükleniyor…",
    customerDetailNotFound: "Kayıt bulunamadı.",
    customerDetailInvalidLink: "Geçersiz bağlantı.",
    customerDetailLoadError: "Müşteri detayı alınamadı.",

    customersBackToList: "Müşteri Listesi",

    customerDetailNoEmail: "E-posta yok",
    customerDetailNoAddress: "-",
    customerDetailCreatedAt: "Oluşturma: {date}",

    customerDetailTotalAppointments: "Toplam Randevu",
    customerDetailTotalServices: "Toplam Hizmet",
    customerDetailAddress: "Adres",

    customerDetailAppointmentsTitle: "Randevular",
    customerDetailRecords: "{count} kayıt",

    customerDetailColTitle: "Başlık",
    customerDetailColDate: "Tarih",
    customerDetailColServices: "Hizmet",
    customerDetailColSale: "Satış",

    customerDetailSaleYes: "Var",
    customerDetailSaleNo: "Yok",
    customerDetailNoAppointments: "Bu müşteriye ait randevu yok.",

    // CUSTOMER CREATE
    customerCreateTitle: "Müşteri Oluştur",
    customerCreateSubtitle: "Zorunlu alanlar: Ad, Soyad, Telefon. Firma seçilirse Firma Adı zorunlu olur.",

    customerCreateErrorGeneric: "Müşteri oluşturulamadı.",

    customerCreateNameLabel: "Ad *",
    customerCreateNamePlaceholder: "Örn. Ahmet",
    customerCreateSurnameLabel: "Soyad *",
    customerCreateSurnamePlaceholder: "Örn. Yılmaz",
    customerCreatePhoneLabel: "Telefon *",
    customerCreatePhonePlaceholder: "5xxxxxxxxx (örn. 5001002030)",
    customerCreateEmailLabel: "E-posta",
    customerCreateEmailPlaceholder: "opsiyonel",

    customerCreateCompanyToggleTitle: "Firma Müşterisi",
    customerCreateCompanyToggleDesc: "Aktif edersen firma adı zorunlu olur.",
    customerCreateCompanyNameLabel: "Firma Adı *",
    customerCreateCompanyNamePlaceholder: "Örn. Test Firması LTD. ŞTİ.",

    customerCreateCancel: "Vazgeç",
    customerCreateSave: "Kaydet",
    customerCreateSaving: "Kaydediliyor...",

    valNameRequired: "Ad zorunludur.",
    valNameRegex: "Ad yalnızca harf ve boşluk içerebilir (Türkçe harfler dahil).",
    valSurnameRequired: "Soyad zorunludur.",
    valSurnameRegex: "Soyad yalnızca harf ve boşluk içerebilir (Türkçe harfler dahil).",
    valPhoneRequired: "Telefon zorunludur.",
    valPhoneRegex: "Telefon formatı 5xxxxxxxxx olmalı (örn. 5001002030).",
    valEmailInvalid: "Geçerli bir e-posta girin.",
    valCompanyNameRegex: "Firma adı yalnızca harf ve boşluk içerebilir (Türkçe harfler dahil).",
    valCompanyNameRequired: "Firma adı zorunludur.",

    // SERVICES LIST
    servicesTitle: "Servisler",
    servicesSubtitle: "Servisleri listeleyin, filtreleyin ve kullanım metriklerini takip edin.",
    servicesLoadError: "Servis listesi alınamadı.",
    servicesActiveUpdateFailed: "Aktiflik güncellenemedi.",

    servicesSearchPlaceholder: "Servis adı…",
    minPrice: "Min Fiyat",
    maxPrice: "Max Fiyat",
    confirmBadge: "Confirm",

    servicesKpiRecordsHint: "Filtrelenmiş servis sayısı",
    servicesKpiTotalUsage: "Toplam Kullanım",
    servicesKpiTotalUsageHint: "Toplam kullanım adedi",
    servicesKpiConfirmedUsage: "Onaylı Kullanım",
    servicesKpiConfirmedUsageHint: "Onaylanmış kullanım adedi",
    servicesKpiAvgPrice: "Ortalama Fiyat",
    servicesKpiAvgPriceHint: "Filtreye göre ortalama",
    servicesKpiActive: "Aktif",
    servicesKpiActiveHint: "Aktif servis adedi",

    servicesCol: "Servis",
    priceCol: "Fiyat",
    usageCol: "Kullanım",
    confirmedCol: "Onaylı",
    activeCol: "Aktif",
    keyLabel: "Key",
    active: "Aktif",
    passive: "Pasif",

    // SERVICES DETAIL
    serviceDetailTitle: "Servis Detayı",
    serviceDetailLoadError: "Servis detayı alınamadı.",
    serviceUpdateFailed: "Servis güncellenemedi.",
    serviceAmountUpdateFailed: "Fiyat güncellenemedi.",

    unitAmount: "Birim Tutar",
    updatePrice: "Fiyat Güncelle",
    edit: "Düzenle",
    backToList: "Listeye Dön",

    note: "Not",
    emptyValue: "—",
    appointmentRecord: "Randevu Kaydı",

    serviceAppointmentsSubtitle: "Bu servisin kullanıldığı randevuları filtreleyin ve detaylara gidin.",
    serviceAppointmentsSearchPlaceholder: "Randevu başlığı, müşteri…",

    onlySellAddedTitle: "Sadece Satışlı",
    onlySellAddedDesc: "Satış eklenen randevular",
    onlySellNotAddedTitle: "Sadece Satışsız",
    onlySellNotAddedDesc: "Satış eklenmeyen randevular",

    withSell: "Satışlı",
    withoutSell: "Satışsız",

    appointmentCol: "Randevu",
    dateCol: "Tarih",
    sellCol: "Satış",
    customerDetail: "Müşteri Detay",
    yes: "Var",
    no: "Yok",

    current: "Mevcut",
    newPrice: "Yeni Fiyat",
    save: "Kaydet",
    saving: "Kaydediliyor...",
    valPriceNonNegative: "Geçerli bir fiyat girin (0 veya üzeri).",

    serviceAmountDialogDesc: "Servisin birim fiyatını güncelleyin.",

    serviceUpdateTitle: "Servis Güncelle",
    serviceUpdateDesc: "Ad ve not alanlarını güncelleyin.",
    serviceName: "Servis Adı",
    valServiceNameRequired: "Servis adı zorunlu.",

    // SERVICES CREATE
    serviceCreateTitle: "Servis Ekle",
    serviceCreateSubtitle: "Çoklu ekleme ile servisleri tek seferde oluşturun.",

    serviceCreateAddRow: "Satır Ekle",
    serviceCreateSave: "Kaydet",
    serviceCreateSaving: "Kaydediliyor...",

    serviceCreateColName: "Servis Adı *",
    serviceCreateColAmount: "Tutar",
    serviceCreateColNote: "Not",
    serviceCreateColActive: "Aktif",

    serviceCreateNamePlaceholder: "Örn. Servis 1",
    serviceCreateNotePlaceholder: "Opsiyonel (max 300 karakter)",
    serviceCreateActiveLabel: "Aktif",

    serviceCreateDeleteRow: "Sil",
    serviceCreateNoRows: "Henüz satır yok.",
    serviceCreateTotalRows: "Toplam satır",
    serviceCreateClear: "Temizle",

    // errors / toast
    serviceCreateErrorGeneric: "Servis ekleme işlemi başarısız.",

    // validation
    serviceCreateValFixErrors: "Lütfen hatalı alanları düzeltin.",
    serviceCreateValDuplicateName: "Aynı servis adı birden fazla satırda var. Lütfen benzersiz yapın.",

    serviceCreateValNameRequired: "Servis adı zorunludur.",
    serviceCreateValNameMin: "Servis adı en az 2 karakter olmalı.",
    serviceCreateValNameInvalidChars: "Servis adı geçersiz karakter içeriyor.",

    serviceCreateValAmountInvalid: "Tutar geçersiz.",
    serviceCreateValAmountMin: "Tutar 0 veya daha büyük olmalı.",

    serviceCreateValNoteMax: "Not en fazla 300 karakter olmalı.",

    // SETTINGS
    settingsTitle: "Ayarlar",
    settingsSubtitle: "Profil, şifre ve sistem yedekleme operasyonlarını tek panelden yönetin.",
    settingsBeta: "Beta",

    settingsTabProfile: "Profil",
    settingsTabPassword: "Şifre",
    settingsTabBackup: "DB Yedek",

    // Profile
    settingsProfileTitle: "Profil",
    settingsProfileSubtitle: "Temel profil alanları. Sonraki sürümde rol/organizasyon/tercihler genişletilecek.",

    settingsProfileNameLabel: "Ad *",
    settingsProfileSurnameLabel: "Soyad *",
    settingsProfilePhoneLabel: "Telefon",
    settingsProfileEmailLabel: "E-posta",
    settingsProfilePhonePlaceholder: "5xxxxxxxxx",

    settingsClear: "Temizle",
    settingsSave: "Kaydet",
    settingsSaving: "Kaydediliyor...",

    settingsProfileToastBase: "Profil alanı temel sürümde. Şimdilik sadece UI hazır.",

    // Profile validation
    settingsValNameRequired: "Ad zorunlu.",
    settingsValNameRegex: "Ad yalnızca harf ve boşluk içerebilir.",
    settingsValSurnameRequired: "Soyad zorunlu.",
    settingsValSurnameRegex: "Soyad yalnızca harf ve boşluk içerebilir.",
    settingsValPhoneRegex: "Telefon formatı 5xxxxxxxxx olmalı (örn. 5001002030).",
    settingsValEmailInvalid: "Geçerli bir e-posta girin.",

    // Password
    settingsPasswordTitle: "Şifre Güncelle",
    settingsPasswordSubtitle: "Güvenlik politikanıza uygun şekilde şifre yenileyin. (Temel sürüm)",

    settingsPasswordCurrentLabel: "Mevcut Şifre *",
    settingsPasswordNewLabel: "Yeni Şifre *",
    settingsPasswordConfirmLabel: "Yeni Şifre (Tekrar) *",

    settingsPasswordUpdate: "Şifreyi Güncelle",
    settingsPasswordUpdating: "Güncelleniyor...",

    settingsPasswordToastBase: "Şifre güncelleme temel sürümde. API entegrasyonu sonra eklenecek.",

    // Password validation
    settingsValCurrentPasswordRequired: "Mevcut şifre zorunlu.",
    settingsValNewPasswordRequired: "Yeni şifre zorunlu.",
    settingsValConfirmPasswordRequired: "Yeni şifre tekrar zorunlu.",
    settingsValNewPasswordMin: "Yeni şifre en az 8 karakter olmalı.",
    settingsValPasswordMismatch: "Yeni şifreler aynı değil.",
    settingsValNewPasswordSameAsCurrent: "Yeni şifre mevcut şifre ile aynı olamaz.",

    // Backup
    settingsBackupTitle: "DB Yedekleme",
    settingsBackupSubtitle:
      "Sistem yedekleme operasyonu. Bu işlem canlı ortamda kaynak tüketebilir; kontrollü çalıştırın.",

    settingsBackupManualTitle: "Manuel Yedek Al",
    settingsBackupEndpointHint: "Endpoint:",
    settingsBackupRoadmap:
      "Roadmap: otomatik periyodik yedekleme, storage hedefi seçimi (local/s3), yedek geçmişi ve indirme linki.",

    settingsBackupAction: "Yedek Al",
    settingsBackupWorking: "Yedekleniyor...",
    settingsBackupErrorGeneric: "Yedekleme işlemi tamamlanamadı.",

    // LOGIN
    loginTitle: "Hesabınıza Giriş Yapın",
    loginSubtitle: "Devam etmek için bilgilerinizi girin",
    loginUsernameLabel: "Kullanıcı Adı",
    loginUsernamePlaceholder: "Email",
    loginPasswordLabel: "Şifre",
    loginPasswordPlaceholder: "Şifreniz",
    loginShowPassword: "Şifreyi göster",
    loginHidePassword: "Şifreyi gizle",
    loginButton: "Giriş Yap",
    loginLoading: "Giriş yapılıyor...",
    loginAlreadyLoggedIn: "Zaten giriş yapılmış durumda.",
    loginRequiredFields: "Kullanıcı adı ve şifre zorunludur.",
    loginSuccess: "Giriş başarılı.",
    loginInvalidCredentials: "Kullanıcı adı veya şifre hatalı.",
    loginFooterBrand: "SchedPay",
    loginFooterRights: "Tüm hakları saklıdır.",

    btnApiTest: "API Test et",

    // USER CREATE
    userCreateTitle: "Kullanıcı Oluştur",
    userCreateSubtitle: "Ad, soyad, kullanıcı adı, e-posta ve şifre bilgilerini doldurun.",
    userCreateNameLabel: "Ad *",
    userCreateNamePlaceholder: "Örn. Ahmet",
    userCreateSurnameLabel: "Soyad *",
    userCreateSurnamePlaceholder: "Örn. Yılmaz",
    userCreateUsernameLabel: "Kullanıcı Adı *",
    userCreateUsernamePlaceholder: "örn. ahmet.yilmaz",
    userCreateEmailLabel: "E-posta *",
    userCreateEmailPlaceholder: "örn. ahmet@firma.com",
    userCreatePasswordLabel: "Şifre *",
    userCreatePasswordPlaceholder: "En az 8 karakter",
    userCreatePasswordHint: "Minimum 8 karakter önerilir. Kurumsal politikaya göre büyük/küçük harf ve özel karakter zorunlu kılınabilir.",
    userCreateShowPassword: "Şifreyi göster",
    userCreateHidePassword: "Şifreyi gizle",
    userCreateSuccess: "Kullanıcı oluşturuldu.",
    userCreateErrorGeneric: "Kullanıcı oluşturulamadı.",

    userCreateValNameRequired: "Ad zorunludur.",
    userCreateValNameRegex: "Ad yalnızca harf ve boşluk içerebilir (Türkçe harfler dahil).",
    userCreateValSurnameRequired: "Soyad zorunludur.",
    userCreateValSurnameRegex: "Soyad yalnızca harf ve boşluk içerebilir (Türkçe harfler dahil).",
    userCreateValUsernameMin: "Kullanıcı adı en az 3 karakter olmalı.",
    userCreateValUsernameMax: "Kullanıcı adı en fazla 50 karakter olmalı.",
    userCreateValUsernameRegex: "Kullanıcı adı sadece harf, rakam, nokta, alt çizgi ve tire içerebilir.",
    userCreateValEmailRequired: "E-posta zorunludur.",
    userCreateValEmailInvalid: "Geçerli bir e-posta girin.",
    userCreateValPasswordMin: "Şifre en az 8 karakter olmalı.",

    commonSave: "Kaydet",
    commonSaving: "Kaydediliyor...",
    commonClear: "Temizle",

    secretPassTitle: "Gizli Anahtar",
    secretPassPlaceholder: "Gizli anahtarı girin",
    secretPassRequired: "Gizli anahtar zorunludur.",

    goCreatePrivateUser: "Özel kullanıcı oluşturma sayfasına git.",
  },
} as const;

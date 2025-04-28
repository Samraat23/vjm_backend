const express = require("express");
const app = express();
const cookieParser = require("cookie-parser");
const compression = require("compression");
const cors = require("cors");
const errorMiddleware = require("@middlewares/error");
const path = require("path");

// Middleware to parse JSON and URL-encoded data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(compression());
app.use(cookieParser());
app.use("/public", express.static(path.join(__dirname, "public")));

// CORS ORIGIN
app.use(
  cors({
    origin: [
      "http://localhost:3008",
      "http://localhost:3008/",
      "http://localhost:3005/",
      "http://localhost:3005",
      "http://localhost:3000/",
      "http://vjm.aarvytechnologies.in",
      "https://vjm.aarvytechnologies.in",
      "http://vjmpanel.aarvytechnologies.in",
      "https://vjmpanel.aarvytechnologies.in",
    ],
    methods: "GET,POST,PUT,DELETE,PATCH",
    credentials: true,
    allowedHeaders: "Content-Type,Authorization",
  })
);

// Routes Import
const employeeRoutes = require("@routes/employeeRoutes");
const departmentRoutes = require("@routes/departmentRoutes");
const moduleRoutes = require("@routes/moduleRoutes");
const courseRoutes = require("@routes/courseRoutes");
const wallpaperRoutes = require("@routes/wallpaperRoutes");
// const wisdomRoutes = require("@routes/wisdomRoutes");
const tagsRoutes = require("@routes/tagsRoutes");
const uploadFileRoutes = require("@routes/uploadFileRoutes");
// const configRoutes = require("@routes/configRoutes");
// const settingRoutes = require("@routes/settingRoutes");
// const publicationRoutes = require("@routes/publicationRoutes");
const pagesRoutes = require("@routes/pagesRoutes");
// const newsRoutes = require("@routes/newsRoutes");
const cartRoutes = require("@routes/cartRoutes");

// Custom Event Routes

const eventRoutes = require("@routes/events/route");

// const yugrishiPoojaRoutes = require("@routes/yugrishiPoojaRoutes");

// const featuredStoriesRoutes = require("@routes/news/featuredStories");
// const pressReleaseRoutes = require("@routes/news/pressRelease");
const vjmNewsRoutes = require("@routes/news/route");

// const wisdomCategoryRoutes = require("@routes/wisdom/wisdomCategory");
// const wisdomListRoutes = require("@routes/wisdom/wisdomList");
// const youtubeShortRoutes = require("@routes/wisdom/youtubeShorts");
// const podcastAlbumRoutes = require("@routes/wisdom/wisdomPodcastAlbum");
// const podcastEpisodeRoutes = require("@routes/wisdom/wisdomPodcastAlbumEpisode");
const wisdomRoutes = require("@routes/wisdom/route");

const awsRoutes = require("@routes/awsRoutes");
// configPages --> wisdom
// const wisdomPodcastPageRoutes = require("@routes/configPages/wisdom/wisdomPodcastPage");
// const wisdomPrayerRoutes = require("@routes/configPages/wisdom/wisdomPrayer");
// const wisdomPageRoutes = require("@routes/configPages/wisdom/wisdomPage");
// const wisdomDetailRoutes = require("@routes/configPages/wisdom/wisdomDetail");
// const wisdomCategoryPageRoutes = require("@routes/configPages/wisdom/wisdomCategory");
const wisdomConfigPageRoutes = require("@routes/configPages/wisdom/route");

// const publicationAuthorRoutes = require("@routes/publication/books/author");
// const publicationCategoryRoutes = require("@routes/publication/books/publicationCategory");
// const publicationPublisherRoutes = require("@routes/publication/books/publisher");
// const publicationBookRoutes = require("@routes/publication/books/bookList");
// const publicationBookListFAQRoutes = require("@routes/publication/books/bookListFaq");
// const jeevanSanchetnaListRoutes = require("@routes/publication/jeevanSanchetnaList/jeevanSanchetna");
// const publicationEnewsListRoutes = require("@routes/publication/enews/enewsList");
const publicationRoutes = require("@routes/publication/route");

// configPages --> publication
// const publicationEbookPageRotues = require("@routes/configPages/publication/ebook");
// const publicationSpiritualPageRotues = require("@routes/configPages/publication/spiritual");
// const publicationJeevanPageRotues = require("@routes/configPages/publication/jeevanSanchetna");
// const publicationNewsLetterPageRotues = require("@routes/configPages/publication/newsLetter");
// const publicationMainPageRoutes = require("@routes/configPages/publication/publication");
const publicationConfigPageRoutes = require("@routes/configPages/publication/route");

//Yugrishi Pooja Center Routes
// const poojaCategoryRoutes = require("@routes/yugrishiPoojaCenter/category");
// const poojaItemRoutes = require("@routes/yugrishiPoojaCenter/items");
// const poojaListRoutes = require("@routes/yugrishiPoojaCenter/list");
// const poojaEventRoutes = require("@routes/yugrishiPoojaCenter/event");
// const poojaPurnimaRoutes = require("@routes/yugrishiPoojaCenter/purnima");
// const poojaFAQRoutes = require("@routes/yugrishiPoojaCenter/faq");
// const poojaPageSliderRoutes = require("@routes/yugrishiPoojaCenter/slider");
const yugrishiPoojaCenterRoutes = require("@routes/yugrishiPoojaCenter/route");
const poojaConfigPageRoutes = require("@routes/configPages/yugrishiPoojaCenter/config");

//calendar Route
const calendarRoutes = require("@routes/calendar/calendar");

//Event Monthly Routes
const monthlyEventRoutes = require("@routes/events/monthly/list");
const monthlySubEventRoutes = require("@routes/events/monthly/monthlySubEvent");
const subEventSliderRoutes = require("@routes/events/monthly/utils/subEventSlider");
const eventScheduleRoutes = require("@routes/events/monthly/utils/subEventSchedule");
const eventSpeakingRoutes = require("@routes/events/monthly/utils/eventSpeaking");
const eventSubGalleryRoutes = require("@routes/events/monthly/utils/subGallery");
const annuallyEventRoutes = require("@routes/events/annually/list");
const upcomingProgramRoutes = require("@routes/events/monthly/utils/upcomingProgram");
const sliderEventRoutes = require("@routes/events/monthly/utils/slider");
const commonSubEventRoutes = require("@routes/events/monthly/utils/commonSubEvent");
const faqEventRoutes = require("@routes/events/monthly/utils/faqEvent");
const faqSubEventRoutes = require("@routes/events/monthly/utils/subFaqEvent");
const testimonialEventRoutes = require("@routes/events/monthly/utils/testimonialEvent");
const socialImpactRoutes = require("@routes/events/monthly/utils/socialImpact");
const galleyEventRoutes = require("@routes/events/monthly/utils/gallery");
const monthlyEventConfigRoutes = require("@routes/configPages/events/monthlyMainPage");

// Event Special Routes
const faqSpecialEventRoutes = require("@routes/events/special/utils/faqEvent");
const specialEventConfigRoutes = require("@routes/configPages/events/specialMainPage");
const homeSliderEventRoutes = require("@routes/events/special/utils/homeSlider");
const specialGalleryRoutes = require("@routes/events/special/utils/gallery");
const specialCompetitonRoutes = require("@routes/events/special/utils/competiton");
const specialCulturalRoutes = require("@routes/events/special/utils/cultural");
const specailEventRoutes = require("@routes/events/special/list");
const specialBenefitRoutes = require("@routes/events/special/utils/benefits");
const specialGiftSliderRoutes = require("@routes/events/special/utils/giftSlider");
const specialHeaderRoutes = require("@routes/events/special/utils/header");
const specialOverviewRoutes = require("@routes/events/special/utils/overview");
const specialSectionsRoutes = require("@routes/events/special/utils/sections");
const specialTestimonialRoutes = require("@routes/events/special/utils/testimonialEvent");

// Event Meditation Routes
const meditationEventRoutes = require("@routes/events/meditation/list");
const faqMeditationEventRoutes = require("@routes/events/meditation/utils/faqEvents");
const testimonialMeditationEventRoutes = require("@routes/events/meditation/utils/testimonialEvent");
const benefitsMeditationRoutes = require("./routes/events/meditation/utils/benefits");
const meditationGalleryEventRoutes = require("./routes/events/meditation/utils/gallery");
const meditationSectionEventRoutes = require("./routes/events/meditation/utils/sections");
const headerMeditationEventRoutes = require("@routes/events/meditation/utils/header");
const overviewMeditationRoutes = require("@routes/events/meditation/utils/overview");
const giftMeditationRoutes = require("@routes/events/meditation/utils/giftSlider");
const meditationMainPage = require("./routes/configPages/events/meditationMainPage");
const meditationSliderRoutes = require("@routes/events/meditation/utils/slider");
const meditationCompetitionRoutes = require("@routes/events/meditation/utils/competiton");
const meditationCulturalRoutes = require("@routes/events/meditation/utils/cultural");

// Event Annually Routes
const overviewAnnualRoutes = require("@routes/events/annually/utils/overview");
const faqAnnuallyRoutes = require("@routes/events/annually/utils/faq");
const annuallyEventConfig = require("@routes/configPages/events/annuallyMainPage");
const giftAnnuallyRoutes = require("@routes/events/annually/utils/giftSlider");
const benefitsAnnuallyRoutes = require("@routes/events/annually/utils/benefits");
// const galleyEventRoutes = require("@routes/events/monthly/utils/gallery");
const annuallyGalleryEventRoutes = require("@routes/events/annually/utils/gallery");
const annuallySectionEventRoutes = require("@routes/events/annually/utils/sections");
const annuallytestimonialEventRoutes = require("@routes/events/annually/utils/testimonial");
const eventUtilRoutes = require("@routes/events/utils/event");
const annuallySliderRoutes = require("@routes/events/annually/utils/slider");
const annuallyCompetitionRoutes = require("@routes/events/annually/utils/competiton");
const annuallyCulturalRoutes = require("@routes/events/annually/utils/cultural");

//Setting Routes
const settingRoutes = require("@routes/setting/setting");

// User Routes
const userRoutes = require("@routes/user/user");

//Banner Routes
const bannerRoutes = require("@routes/pages/sections/banner");

//Terms and Conditions
const termsConditionRoutes = require("@routes/pages/termConditions");

//privacy policy
const privacyPolicyRoutes = require("@routes/pages/privacyPolicy");

// Order Routes
const orderRoutes = require("@routes/order/order");

//authentication
// const loginRoutes = require("@routes/authentication/login");
// const registerRoutes = require("@routes/authentication/register");
// const otpRoutes = require("@routes/authentication/otp");
// const forgotRoutes = require("@routes/authentication/forgot");
// const resetRoutes = require("@routes/authentication/reset");

// Authentication
const authConfigRoutes = require("@routes/authentication/route");

//contactform
const contactFormRoutes = require("@routes/forms/jeevanSanchetna");
const yugrishiOnlineRoutes = require("@routes/forms/yugrishiPooja/onlinePooja");
const yugrishiOfflineRoutes = require("@routes/forms/yugrishiPooja/offlinePooja");
const yougrishiYourPanditRoutes = require("@routes/forms/yugrishiPooja/consultyourpandit");
const newsLetterRoutes = require("@routes/forms/newsLetter/featuredStoriesJoin");
const specialEventFormRoutes = require("@routes/forms/specialEvent/nari");
const meditationEventFormRoutes = require("@routes/forms/meditation/manali");
const annuallyEventFormRoutes = require("@routes/forms/annually/ganesh");
const introScreenRoutes = require("@routes/setting/introScreen");
const customEventConfigRoutes = require("@routes/configPages/events/customMainPage");

// Event Routes
app.use("/api/V1/events", eventRoutes);
app.use("/api/V1/custom-config", customEventConfigRoutes);

app.use("/api/V1", employeeRoutes);
app.use("/api/V1", departmentRoutes);
app.use("/api/V1", moduleRoutes);
app.use("/api/V1", courseRoutes);
app.use("/api/V1", wallpaperRoutes);
// app.use("/api/V1/wisdom", wisdomRoutes);
app.use("/api/V1/tags", tagsRoutes);
app.use("/api/V1", uploadFileRoutes);
// app.use("/api/V1/config", configRoutes);
// app.use("/api/V1", settingRoutes);
app.use("/api/V1", pagesRoutes);
// app.use("/api/V1/publication", publicationRoutes);
// app.use("/api/V1", newsRoutes);
app.use("/api/V1/cart", cartRoutes);
// app.use("/api/V1/pooja", yugrishiPoojaRoutes);
app.use("/api/V1/banner", bannerRoutes);
app.use("/api/V1/intro-screen", introScreenRoutes);
app.use("/api/V1/terms-conditions", termsConditionRoutes);
app.use("/api/V1/privacy-policy", privacyPolicyRoutes);
app.use("/api/V1/user", userRoutes);

// app.use("/api/V1/featured-stories", featuredStoriesRoutes);
// app.use("/api/V1/press-release", pressReleaseRoutes);
app.use("/api/V1/news", vjmNewsRoutes);

// app.use("/api/V1/wisdom-category", wisdomCategoryRoutes);
// app.use("/api/V1/wisdom-list", wisdomListRoutes);
// app.use("/api/V1/youtube-short", youtubeShortRoutes);
// app.use("/api/V1/podcast-album", podcastAlbumRoutes);
// app.use("/api/V1/podcast-episode", podcastEpisodeRoutes);
app.use("/api/V1/wisdom", wisdomRoutes);

// wisdom configPage api
// app.use("/api/V1/wisdom-podcast-page", wisdomPodcastPageRoutes);
// app.use("/api/V1/wisdom-prayer", wisdomPrayerRoutes);
// app.use("/api/V1/wisdom-page", wisdomPageRoutes);
// app.use("/api/V1/wisdom-detail", wisdomDetailRoutes);
// app.use("/api/V1/wisdom-category-page", wisdomCategoryPageRoutes);
app.use("/api/V1/wisdom-config-page", wisdomConfigPageRoutes);

// app.use("/api/V1/author", publicationAuthorRoutes);
// app.use("/api/V1/publication-category", publicationCategoryRoutes);
// app.use("/api/V1/publisher", publicationPublisherRoutes);
// app.use("/api/V1/book", publicationBookRoutes);
// app.use("/api/V1/book-faq", publicationBookListFAQRoutes);
// app.use("/api/V1/jeevan-sanchetna-list", jeevanSanchetnaListRoutes);
// app.use("/api/V1/enews-list", publicationEnewsListRoutes);
app.use("/api/V1/publication", publicationRoutes);

// app.use("/api/V1/ebook", publicationEbookPageRotues);
// app.use("/api/V1/spiritual", publicationSpiritualPageRotues);
// app.use("/api/V1/jeevan-sanchetna", publicationJeevanPageRotues);
// app.use("/api/V1/news-letter", publicationNewsLetterPageRotues);
// app.use("/api/V1/publication-main", publicationMainPageRoutes);
app.use("/api/V1/publication-config-page", publicationConfigPageRoutes);

// all yugrishi-Pooja-Center Routes
// app.use("/api/V1/pooja-category", poojaCategoryRoutes);
// app.use("/api/V1/pooja-items", poojaItemRoutes);
// app.use("/api/V1/pooja-list", poojaListRoutes);
// app.use("/api/V1/pooja-event", poojaEventRoutes);
// app.use("/api/V1/pooja-purnima", poojaPurnimaRoutes);
// app.use("/api/V1/pooja-faq", poojaFAQRoutes);
// app.use("/api/V1/pooja-slider", poojaPageSliderRoutes);
app.use("/api/V1/yugrishi-pooja", yugrishiPoojaCenterRoutes);
app.use("/api/V1/pooja-config", poojaConfigPageRoutes);

//authentication
// app.use("/api/V1/login", loginRoutes);
// app.use("/api/V1/register", registerRoutes);
// app.use("/api/V1/otp", otpRoutes);
// app.use("/api/V1/forgot-password", forgotRoutes);
// app.use("/api/V1/reset-password", resetRoutes);

// Authentication
app.use("/api/V1/auth-config", authConfigRoutes);

app.use("/api/V1/setting", settingRoutes);

app.use("/api/V1/aws", awsRoutes);
app.use("/api/V1/order", orderRoutes);

//calender route
app.use("/api/V1/calendar-events", calendarRoutes);

// Event Monthly Routes
app.use("/api/V1/monthly-events", monthlyEventRoutes);
app.use("/api/V1/monthly-sub-events", monthlySubEventRoutes);
app.use("/api/V1/sub-event-slider", subEventSliderRoutes);
app.use("/api/V1/event-schedule", eventScheduleRoutes);
app.use("/api/V1/event-speaking", eventSpeakingRoutes);
app.use("/api/V1/event-sub-gallery", eventSubGalleryRoutes);
app.use("/api/V1/annually-events", annuallyEventRoutes);
app.use("/api/V1/slider-events", sliderEventRoutes);
app.use("/api/V1/upcoming-program-events", upcomingProgramRoutes);
app.use("/api/V1/common-sub-events", commonSubEventRoutes);
app.use("/api/V1/faq-events", faqEventRoutes);
app.use("/api/V1/faq-sub-events", faqSubEventRoutes);
app.use("/api/V1/testimonial-events", testimonialEventRoutes);
app.use("/api/V1/social-impact-events", socialImpactRoutes);
app.use("/api/V1/gallery-events", galleyEventRoutes);
app.use("/api/V1/monthly-event-config", monthlyEventConfigRoutes);
app.use("/api/V1/home-slider", homeSliderEventRoutes);

app.use("/api/V1/overview-annual", overviewAnnualRoutes);

app.use("/api/V1/event-utils", eventUtilRoutes);
// Event Special
app.use("/api/V1/special-event-faq", faqSpecialEventRoutes);
app.use("/api/V1/special-gallery", specialGalleryRoutes);
app.use("/api/V1/special-competiton", specialCompetitonRoutes);
app.use("/api/V1/special-cultural", specialCulturalRoutes);
app.use("/api/V1/special-event-config", specialEventConfigRoutes);
app.use("/api/V1/special-events", specailEventRoutes);
app.use("/api/V1/benefits-slider-special", specialBenefitRoutes);
app.use("/api/V1/gift-slider-special", specialGiftSliderRoutes);
app.use("/api/V1/special-section", specialSectionsRoutes);
app.use("/api/V1/special-header", specialHeaderRoutes);
app.use("/api/V1/special-event-testimonial", specialTestimonialRoutes);
app.use("/api/V1/overview-special", overviewMeditationRoutes);

// Event Meditation Routes
app.use("/api/V1/meditation-events-list", meditationEventRoutes);
app.use("/api/V1/meditation-event-faq", faqMeditationEventRoutes);
app.use(
  "/api/V1/meditation-event-testimonial",
  testimonialMeditationEventRoutes
);
app.use("/api/V1/benefits-slider-meditation", benefitsMeditationRoutes);
app.use("/api/V1/meditation-gallery-events", meditationGalleryEventRoutes);
app.use("/api/V1/meditation-section", meditationSectionEventRoutes);
app.use("/api/V1/meditation-header", headerMeditationEventRoutes);
app.use("/api/V1/overview-meditation", overviewMeditationRoutes);
app.use("/api/V1/gift-slider-meditation", giftMeditationRoutes);
app.use("/api/V1/meditation-event-config", meditationMainPage);
app.use("/api/V1/meditation-slider", meditationSliderRoutes);
app.use("/api/V1/meditation-competition", meditationCompetitionRoutes);
app.use("/api/V1/meditation-cultural", meditationCulturalRoutes);

// Event Annually Routes
app.use("/api/V1/faq-annually", faqAnnuallyRoutes);
app.use("/api/V1/gift-slider-annually", giftAnnuallyRoutes);
app.use("/api/V1/annually-event-config", annuallyEventConfig);
app.use("/api/V1/benefits-slider-annually", benefitsAnnuallyRoutes);
app.use("/api/V1/annually-gallery-events", annuallyGalleryEventRoutes);
app.use("/api/V1/annually-section", annuallySectionEventRoutes);
app.use("/api/V1/annually-event-testimonial", annuallytestimonialEventRoutes);
app.use("/api/V1/getcheckallslug", settingRoutes);
app.use("/api/V1/annually-slider", annuallySliderRoutes);
app.use("/api/V1/annually-competition", annuallyCompetitionRoutes);
app.use("/api/V1/annually-cultural", annuallyCulturalRoutes);

// contact form
app.use("/api/V1/jeevanSanchetna-form", contactFormRoutes);
app.use(
  "/api/V1/yugrishi-forms",
  yugrishiOnlineRoutes,
  yugrishiOfflineRoutes,
  yougrishiYourPanditRoutes
);
app.use("/api/V1/newsletter-forms", newsLetterRoutes);
app.use("/api/V1/specialEvent-forms", specialEventFormRoutes);
app.use("/api/V1/meditation-forms", meditationEventFormRoutes);
app.use("/api/V1/annuallyEvent-form", annuallyEventFormRoutes);

// Middle ware for Errors
app.use(errorMiddleware);

module.exports = app;

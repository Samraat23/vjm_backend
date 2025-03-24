// const express = require("express");
// const upload = require("../middlewares/multerConfig");
// const { createPoojaCategory, getPoojaCategoryList, updatePoojaCategory, getSinglePoojaCategory, getPoojaCategoryForUser } = require("../controllers/yugrishiPoojaCenter/category");
// const { createPoojaMainItems, getPoojaMainItemsList, updatePoojaMainItem, getSinglePoojaMainItem, createPoojaSubItems, getPoojaSubItemsList, getSinglePoojaSubItem, updatePoojaSubItem, getSubItemsBasedOnMainItems } = require("../controllers/yugrishiPoojaCenter/items");
// const { createYugrishiPoojaFaq, getAllYugrishiPoojaFaq, updateYugrishiPoojaFaq, getSingleYugrishiPoojaFaq, getYugrishiPoojaFAQForUser } = require("../controllers/yugrishiPoojaCenter/faq");
// const { createHeroSlider, getAllHeroSlider, updateHeroSlider, getSingleHeroSlider, getAllHeroSliderListForUser, getAllSliderActivityListForUser, getAllSliderIconListForUser } = require("../controllers/yugrishiPoojaCenter/slider");
// const { createSliderActivity, getAllSliderActivityList, getSingleSliderActivity, updateSliderActivity } = require("../controllers/yugrishiPoojaCenter/slider");
// const { createSliderIcon, getAllSliderIconList, getSingleSliderIcon, updateSliderIcon } = require("../controllers/yugrishiPoojaCenter/slider");
// const { createPoojaList, getYugrishiPoojaList, updatePoojaList, getSingleYugrishiPoojaList, createPoojaSpecificFAQ, getPoojaSpecificFAQList, updatePoojaSpecificFaq, getSinglePoojaSpecificFaq, getPoojaListForUser, getSinglePoojaDetailsForUser } = require("../controllers/yugrishiPoojaCenter/list");
// const { createPoojaEvent, getPoojaEventList, updatePoojaEvent, getSinglePoojaEvent } = require("../controllers/yugrishiPoojaCenter/event");
// const { createPurnimaList, getPurnimaList, updatePurnimaList, getSinglePurnimaList } = require("../controllers/yugrishiPoojaCenter/purnima");
// const router = express.Router();




// // Yugrishi Pooja Category Routes
// router.route("/category/create").post(createPoojaCategory);
// router.route("/category/all").get(getPoojaCategoryList);
// router.route("/category/update/:categoryId").put(updatePoojaCategory);
// router.route("/category/get/:categoryId").get(getSinglePoojaCategory);

// // Yugrishi Pooja Slider Activity
// router.route("/activity/create").post(upload.fields([
//     { name: "activity_image", maxCount: 5 },
// ]), createSliderActivity);
// router.route("/activity/all").get(getAllSliderActivityList);
// router.route("/activity/update/:activityId").put(upload.fields([
//     { name: "activity_image", maxCount: 5 }
// ]), updateSliderActivity);
// router.route("/activity/get/:activityId").get(getSingleSliderActivity);
// router.route("/activity/user").get(getAllSliderActivityListForUser);

// // Yugrishi Pooja Slider Icon
// router.route("/icon/create").post(upload.fields([
//     { name: "icon_image", maxCount: 5 },
// ]), createSliderIcon);
// router.route("/icon/all").get(getAllSliderIconList);
// router.route("/icon/update/:IconId").put(upload.fields([
//     { name: "icon_image", maxCount: 5 }
// ]), updateSliderIcon);
// router.route("/icon/get/:IconId").get(getSingleSliderIcon);
// router.route("/icon/user").get(getAllSliderIconListForUser);



// //  Hero Slider 
// router.route("/hero/create").post(upload.fields([
//     { name: "banner_image", maxCount: 5 }
// ]), createHeroSlider);
// router.route("/hero/all").get(getAllHeroSlider);
// router.route("/hero/update/:id").put(upload.fields([
//     { name: "banner_image", maxCount: 5 }
// ]), updateHeroSlider);
// router.route("/hero/get/:id").get(getSingleHeroSlider)
// router.route("/hero/foruser/get").get(getAllHeroSliderListForUser)


// // Yugrishi List FAQ
// router.route("/faq/create").post(upload.fields([]), createYugrishiPoojaFaq);
// router.route("/faq/all").get(getAllYugrishiPoojaFaq);
// router.route("/faq/update/:id").put(upload.fields([]), updateYugrishiPoojaFaq);
// router.route("/faq/get/:id").get(getSingleYugrishiPoojaFaq)
// router.route("/faq/foruser/get").get(getYugrishiPoojaFAQForUser)

// // Yugrishi Pooja Main Items Routes
// router.route("/mainitem/create").post(createPoojaMainItems);
// router.route("/mainitem/all").get(getPoojaMainItemsList);
// router.route("/mainitem/update/:mainItemId").put(updatePoojaMainItem);
// router.route("/mainitem/get/:mainItemId").get(getSinglePoojaMainItem);

// // Yugrishi Pooja Sub Items Routes
// router.route("/subitem/create").post(createPoojaSubItems);
// router.route("/subitem/all").get(getPoojaSubItemsList);
// router.route("/subitem/update/:subItemId").put(updatePoojaSubItem);
// router.route("/subitem/get/:subItemId").get(getSinglePoojaSubItem);
// // Yugrishi Pooja Sub Items Routes For List of Sub Items Having MainItems
// router.route("/subitems/mainitems").post(getSubItemsBasedOnMainItems);



// // Yugrishi Pooja List 
// router.route("/list/create").post(upload.fields([{ name: "desk_banner_image", maxCount: 5 }, { name: "mob_banner_image", maxCount: 5 }, { name: "thumbnail_image", maxCount: 5 }]), createPoojaList);
// router.route("/list/all").get(getYugrishiPoojaList);
// router.route("/list/update/:poojaId").put(upload.fields([{ name: "desk_banner_image", maxCount: 5 }, { name: "mob_banner_image", maxCount: 5 }, { name: "thumbnail_image", maxCount: 5 }]), updatePoojaList);
// router.route("/list/get/:poojaId").get(getSingleYugrishiPoojaList);

// // Yugrishi Pooja Event List 
// router.route("/event/create").post(upload.fields([{ name: "desk_banner_image", maxCount: 5 }, { name: "mob_banner_image", maxCount: 5 }, { name: "thumbnail_image", maxCount: 5 }]), createPoojaEvent);
// router.route("/event/all").get(getPoojaEventList);
// router.route("/event/update/:eventId").put(upload.fields([{ name: "desk_banner_image", maxCount: 5 }, { name: "mob_banner_image", maxCount: 5 }, { name: "thumbnail_image", maxCount: 5 }]), updatePoojaEvent);
// router.route("/event/get/:eventId").get(getSinglePoojaEvent);

// // Yugrishi Pooja Specific FAQ Routes
// router.route("/poojafaq/create/:poojaId").post(createPoojaSpecificFAQ);
// router.route("/poojafaq/all/:poojaId").get(getPoojaSpecificFAQList);
// router.route("/poojafaq/update/:faqId").put(updatePoojaSpecificFaq);
// router.route("/poojafaq/get/:faqId/:poojaId").get(getSinglePoojaSpecificFaq);

// // Yugrishi Pooja Purnima List
// router.route("/purnima/create").post(upload.fields([]), createPurnimaList);
// router.route("/purnima/all").get(getPurnimaList);
// router.route("/purnima/update/:purnimaId").put(upload.fields([]), updatePurnimaList);
// router.route("/purnima/get/:purnimaId").get(getSinglePurnimaList);


// // Yugrishi Pooja Routes for User 
// router.route("/list/user").get(getPoojaListForUser);
// router.route("/single/foruser/:poojaSlug").get(getSinglePoojaDetailsForUser);
// router.route("/category/user/all").get(getPoojaCategoryForUser);


// module.exports = router;
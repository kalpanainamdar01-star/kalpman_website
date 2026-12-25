// ===== DEFAULT POLICY TEXT (English and Hindi) =====
// Shown on /policies/... until a page with the same slug is published in the admin (that text replaces this).
// Numbers (return days, delivery and COD fees) come from the admin's store settings.
// Please have these read by your CA or lawyer before launch, and fill in the grievance officer's name.

export const POLICY_UPDATED = "22 December 2026";
export const POLICY_UPDATED_HI = "22 दिसंबर 2026";

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const PAY_MINUTES = 30; // an unpaid online order is cancelled after this (matches the checkout)

/** Each policy is a list of sections: { heading, text: [paragraphs], list: [bullets] }. lang is "en" or "hi". */
export function policySections(key, c, lang = "en") {
  const days = c.returnWindowDays > 0 ? c.returnWindowDays : 7;
  const online = c.onlinePaymentEnabled !== false;
  const cod = !!c.codEnabled;
  const fn = lang === "hi" ? HINDI[key] : ENGLISH[key];
  return fn ? fn({ ...c, days, online, cod }) : [];
}

/* ---------------------------------- English ---------------------------------- */

const contactEn = (c) => `${c.email}${c.phone ? ` or ${c.phone}` : ""}`;

function deliveryFeeEn(c) {
  if (c.settingsLoaded === false) return "Any delivery charge is shown at checkout before you place your order.";
  if (c.freeShippingAbove > 0) return `Delivery is free on orders above ${rupees.format(c.freeShippingAbove)}.${c.shippingFee ? ` Orders below that have a delivery charge of ${rupees.format(c.shippingFee)}.` : ""}`;
  return c.shippingFee > 0 ? `A delivery charge of ${rupees.format(c.shippingFee)} applies to each order.` : "Delivery is free on all orders.";
}

const ENGLISH = {
  privacy: (c) => [
    { text: [`${c.legalName} ("${c.name}", "we", "us") runs this website. This policy explains what personal information we collect when you shop with us, why we collect it, and the choices you have. It follows the Information Technology Act, 2000 and the Digital Personal Data Protection Act, 2023. By using this website you agree to this policy.`] },
    { heading: "Information we collect", list: [
      "Account details: your name, email address, mobile number, profile photo (if you add one) and password. Passwords are stored in encrypted form and nobody, including us, can read them.",
      "Order details: delivery addresses, the products you buy, and order, payment and return status.",
      "Payment details: online payments are handled by Razorpay. We never see or store your full card, UPI or bank details.",
      "Messages: enquiries, bulk order requests, reviews and anything you send us through the website, WhatsApp, phone or email.",
      "Technical information: device and browser type, and items saved in your cart or wishlist, so the website works properly.",
    ] },
    { heading: "How we use your information", list: [
      "To create and manage your account, process and deliver orders, and handle returns and refunds.",
      "To send order updates and reply to your enquiries and bulk order requests.",
      "To issue GST invoices and keep the tax records the law requires.",
      "To prevent fraud and keep the website secure.",
      "To send offers and new arrivals, only if you have agreed to receive them. You can say no at any time.",
    ] },
    { heading: "Who we share it with", text: [
      "We share only what is needed with the partners who help us run the shop: courier and shipping partners such as Shiprocket (name, address and phone number to deliver your order), Razorpay (to take payment), Cloudinary (to store product and profile photos) and our hosting provider. We do not sell or rent your personal information to anyone.",
      "We may disclose information if the law requires it, or to protect our customers and business from fraud.",
    ] },
    { heading: "Cookies and local storage", text: [
      "We use cookies and your browser's storage to keep you logged in, remember your cart and recently viewed styles, and keep the website secure. You can clear them in your browser settings; some features, such as staying logged in, will then stop working.",
    ] },
    { heading: "How long we keep it", text: [
      "We keep account and order information while your account is open, and order and tax records for as long as the law requires (usually 8 years). If you ask us to delete your account, we delete your personal details except the records we must keep by law.",
    ] },
    { heading: "Your rights", list: [
      "See and update your name, mobile number, profile photo and saved addresses in My account.",
      "Ask for a summary of the information we hold about you, or ask us to correct or delete it.",
      "Withdraw your consent to offers and messages at any time.",
      "Name a person who can use these rights for you in case of death or incapacity.",
    ] },
    { heading: "Security", text: [
      "Our website uses secure (HTTPS) connections, passwords are stored encrypted, and only the people who need customer information to serve you can see it.",
    ] },
    { heading: "Children", text: [
      "This website is meant for adults. If you are under 18, please shop with the help of a parent or guardian.",
    ] },
    { heading: "Grievance officer", text: [
      `For any question or complaint about your personal information, write to our grievance officer at ${contactEn(c)}${c.address ? `, or by post to ${c.legalName}, ${c.address}` : ""}. We will acknowledge your complaint within 48 hours and resolve it within 30 days.`,
    ] },
    { heading: "Changes to this policy", text: ["We may update this policy from time to time. The latest version, with its date, is always on this page."] },
  ],

  terms: (c) => [
    { text: [`These terms apply to your use of this website and to every order placed on it. The website is run by ${c.legalName}${c.address ? `, ${c.address}` : ""}. By using the website or placing an order, you agree to these terms.`] },
    { heading: "Your account", list: [
      "You must be 18 or older to place an order, or shop with a parent or guardian.",
      "Give a correct name, mobile number and email address, and keep your password private.",
      "You are responsible for orders placed from your account. Tell us at once if you think someone else has used it.",
      "We may suspend accounts used for fraud, abuse or fake orders.",
    ] },
    { heading: "Orders and payment", list: [
      ...(c.online ? [`An online order must be paid within ${PAY_MINUTES} minutes; an unpaid order is cancelled automatically and the items go back into stock.`] : []),
      "An order is confirmed once you receive the order confirmation. We may cancel an order if the product is out of stock, the address cannot be served, or the order looks fraudulent; any payment made is refunded in full.",
      "You can cancel an order from My orders before it is packed.",
      "A GST invoice for each order is available in My orders.",
    ] },
    { heading: "Bulk and wholesale orders", list: [
      "A bulk order request sent from the Bulk order page is an enquiry, not a confirmed order.",
      "We confirm price, quantity, stock, payment and delivery time with you on phone or WhatsApp. The order is final only after this confirmation.",
      "Wholesale prices, minimum quantities and return terms for bulk orders are agreed separately for each order.",
    ] },
    { heading: "Delivery", text: ["Delivery charges, timelines and areas are explained in our Shipping Policy."] },
    { heading: "Returns and refunds", text: [`Eligible styles can be returned within ${c.days} days of delivery. The full details are in our Refund & Returns policy.`] },
    { heading: "Reviews and content you send", text: [
      "Reviews must be honest and about the product. We may remove reviews that are abusive, misleading or unrelated. By posting a review or a profile photo you confirm it is yours and allow us to show it on our website.",
    ] },
    { heading: "Our content", text: [
      `All photos, designs, text and the ${c.name} name and logo on this website belong to ${c.legalName}. Please do not copy or use them without our written permission.`,
    ] },
    { heading: "Contact", text: [`Questions about these terms? Contact us at ${contactEn(c)}.`] },
  ],

  shipping: (c) => [
    { heading: "Delivery charges", text: [deliveryFeeEn(c), ...(c.cod ? [`Cash on delivery is available${c.codFee ? ` with a handling fee of ${rupees.format(c.codFee)}` : ""}.`] : []), "The exact amount is always shown at checkout before you pay."] },
    { heading: "Where we deliver", text: ["We deliver across India through trusted courier partners. If your PIN code cannot be served, we will contact you and refund any amount paid."] },
    { heading: "When your order arrives", list: [
      "Orders are usually packed and dispatched within 1–3 working days.",
      "Delivery normally takes 3–7 working days after dispatch, depending on your city.",
    ] },
    { heading: "Tracking your order", text: ["Once your order is shipped you can follow it in My orders. The courier may also send updates by SMS or WhatsApp."] },
    { heading: "Delivery tips", list: [
      "Please check the outer package at delivery. If it is open or damaged, refuse it or take a photo and tell us within 48 hours.",
      "The courier will try to deliver up to three times. If they cannot reach you, the parcel comes back to us and we will contact you.",
    ] },
    { heading: "Questions", text: [`For delivery questions, contact us at ${contactEn(c)}.`] },
  ],

  returns: (c) => [
    { heading: `${c.days}-day returns`, text: [`If something is not right, you can return eligible styles within ${c.days} days of delivery. Each product page shows whether that style can be returned. For an exchange (for example a different size), contact us and we will help.`] },
    { heading: "A return is accepted when", list: [
      "The item is unused, unwashed and unaltered, with all original tags and packaging.",
      "The request is made within the return window.",
      "The item is not marked as non-returnable (for example, final-sale, customised or stitched-to-measure styles).",
    ] },
    { heading: "Damaged, defective or wrong item", text: [
      "If you receive a damaged, defective or wrong item, tell us within 48 hours of delivery with photos (and if possible an unboxing video) of the item and packaging. We will replace it or give a full refund, including delivery charges.",
    ] },
    { heading: "How to return", list: [
      "Go to My orders, open the order and choose Return, or contact us.",
      "We will arrange a pickup from your address where available, or share the address to send it to.",
      "Once the item reaches us and passes a quality check, we process your refund.",
    ] },
    { heading: "Refunds", list: [
      "Online payments are refunded to the same account, card or UPI ID within 5–7 working days after the return is approved.",
      ...(c.cod ? ["Cash-on-delivery orders are refunded by bank transfer or UPI to details you share with us."] : []),
      `Delivery${c.cod ? " and cash-on-delivery" : ""} charges are not refunded, except when the item was damaged, defective or wrong.`,
    ] },
    { heading: "Cancellations", text: ["You can cancel an order from My orders before it is packed. Paid orders that are cancelled are refunded in full."] },
    { heading: "Questions", text: [`For returns and refunds, contact us at ${contactEn(c)}.`] },
  ],
};

/* ----------------------------------- Hindi ----------------------------------- */

const contactHi = (c) => `${c.email}${c.phone ? ` या ${c.phone}` : ""}`;

function deliveryFeeHi(c) {
  if (c.settingsLoaded === false) return "कोई भी डिलीवरी शुल्क ऑर्डर करने से पहले चेकआउट पर दिखाया जाता है।";
  if (c.freeShippingAbove > 0) return `${rupees.format(c.freeShippingAbove)} से ऊपर के ऑर्डर पर डिलीवरी मुफ़्त है।${c.shippingFee ? ` इससे कम के ऑर्डर पर ${rupees.format(c.shippingFee)} डिलीवरी शुल्क लगता है।` : ""}`;
  return c.shippingFee > 0 ? `हर ऑर्डर पर ${rupees.format(c.shippingFee)} डिलीवरी शुल्क लगता है।` : "सभी ऑर्डर पर डिलीवरी मुफ़्त है।";
}

const HINDI = {
  privacy: (c) => [
    { text: [`यह वेबसाइट ${c.legalName} ("${c.name}", "हम") द्वारा चलाई जाती है। यह नीति बताती है कि आपके ख़रीदारी करते समय हम कौन-सी निजी जानकारी लेते हैं, क्यों लेते हैं, और आपके पास क्या विकल्प हैं। यह सूचना प्रौद्योगिकी अधिनियम, 2000 और डिजिटल व्यक्तिगत डेटा संरक्षण अधिनियम, 2023 के अनुसार है। इस वेबसाइट का उपयोग करके आप इस नीति से सहमत होते हैं।`] },
    { heading: "हम कौन-सी जानकारी लेते हैं", list: [
      "खाते की जानकारी: आपका नाम, ईमेल, मोबाइल नंबर, प्रोफ़ाइल फ़ोटो (अगर आप लगाएँ) और पासवर्ड। पासवर्ड एन्क्रिप्ट करके रखा जाता है, उसे हम भी नहीं पढ़ सकते।",
      "ऑर्डर की जानकारी: डिलीवरी पता, आपके ख़रीदे गए उत्पाद, और ऑर्डर, भुगतान व रिटर्न की स्थिति।",
      "भुगतान की जानकारी: ऑनलाइन भुगतान Razorpay द्वारा होता है। हम आपके पूरे कार्ड, UPI या बैंक विवरण न देखते हैं, न रखते हैं।",
      "संदेश: पूछताछ, बल्क ऑर्डर अनुरोध, रिव्यू और वेबसाइट, WhatsApp, फ़ोन या ईमेल से भेजी गई कोई भी बात।",
      "तकनीकी जानकारी: डिवाइस और ब्राउज़र का प्रकार, और कार्ट या विशलिस्ट में रखे आइटम, ताकि वेबसाइट ठीक से चले।",
    ] },
    { heading: "हम आपकी जानकारी का उपयोग कैसे करते हैं", list: [
      "आपका खाता बनाने और चलाने, ऑर्डर पूरा करने व पहुँचाने, और रिटर्न व रिफ़ंड के लिए।",
      "ऑर्डर की जानकारी भेजने और आपकी पूछताछ व बल्क ऑर्डर अनुरोध का जवाब देने के लिए।",
      "GST इनवॉइस बनाने और क़ानून के अनुसार टैक्स रिकॉर्ड रखने के लिए।",
      "धोखाधड़ी रोकने और वेबसाइट को सुरक्षित रखने के लिए।",
      "ऑफ़र और नए कलेक्शन की जानकारी भेजने के लिए, केवल तभी जब आपने इसकी अनुमति दी हो। आप कभी भी मना कर सकते हैं।",
    ] },
    { heading: "हम जानकारी किसके साथ साझा करते हैं", text: [
      "हम केवल ज़रूरी जानकारी उन्हीं पार्टनरों के साथ साझा करते हैं जो दुकान चलाने में मदद करते हैं: कूरियर और शिपिंग पार्टनर जैसे Shiprocket (ऑर्डर पहुँचाने के लिए नाम, पता और फ़ोन नंबर), Razorpay (भुगतान के लिए), Cloudinary (उत्पाद और प्रोफ़ाइल फ़ोटो रखने के लिए) और हमारा होस्टिंग प्रदाता। हम आपकी निजी जानकारी किसी को बेचते या किराए पर नहीं देते।",
      "क़ानून के अनुसार ज़रूरी होने पर, या ग्राहकों और व्यापार को धोखाधड़ी से बचाने के लिए, हम जानकारी दे सकते हैं।",
    ] },
    { heading: "कुकीज़ और लोकल स्टोरेज", text: [
      "आपको लॉग-इन रखने, आपका कार्ट और हाल में देखे गए स्टाइल याद रखने, और वेबसाइट को सुरक्षित रखने के लिए हम कुकीज़ और ब्राउज़र स्टोरेज का उपयोग करते हैं। आप इन्हें ब्राउज़र सेटिंग में मिटा सकते हैं; तब लॉग-इन बने रहने जैसी कुछ सुविधाएँ काम नहीं करेंगी।",
    ] },
    { heading: "हम जानकारी कितने समय तक रखते हैं", text: [
      "जब तक आपका खाता खुला है तब तक खाते और ऑर्डर की जानकारी, और ऑर्डर व टैक्स रिकॉर्ड उतने समय तक जितना क़ानून कहता है (आमतौर पर 8 साल)। आपके कहने पर हम आपका खाता और निजी जानकारी मिटा देते हैं, केवल वे रिकॉर्ड छोड़कर जो क़ानून के अनुसार रखने ज़रूरी हैं।",
    ] },
    { heading: "आपके अधिकार", list: [
      "My account में अपना नाम, मोबाइल नंबर, प्रोफ़ाइल फ़ोटो और सेव किए पते देखें और बदलें।",
      "हमारे पास आपकी जो जानकारी है उसका सारांश माँगें, या उसे ठीक करने या मिटाने को कहें।",
      "ऑफ़र और संदेशों की अनुमति कभी भी वापस लें।",
      "मृत्यु या असमर्थता की स्थिति में अपनी ओर से इन अधिकारों का उपयोग करने के लिए किसी व्यक्ति को नामित करें।",
    ] },
    { heading: "सुरक्षा", text: [
      "हमारी वेबसाइट सुरक्षित (HTTPS) कनेक्शन का उपयोग करती है, पासवर्ड एन्क्रिप्ट करके रखे जाते हैं, और ग्राहक की जानकारी केवल वही लोग देख सकते हैं जिन्हें आपकी सेवा के लिए इसकी ज़रूरत है।",
    ] },
    { heading: "बच्चे", text: [
      "यह वेबसाइट वयस्कों के लिए है। अगर आपकी उम्र 18 साल से कम है, तो कृपया माता-पिता या अभिभावक की मदद से ख़रीदारी करें।",
    ] },
    { heading: "शिकायत अधिकारी", text: [
      `अपनी निजी जानकारी से जुड़े किसी भी सवाल या शिकायत के लिए हमारे शिकायत अधिकारी को ${contactHi(c)} पर लिखें${c.address ? `, या डाक से ${c.legalName}, ${c.address} पर भेजें` : ""}। हम 48 घंटे में शिकायत की पुष्टि करेंगे और 30 दिन में उसका समाधान करेंगे।`,
    ] },
    { heading: "इस नीति में बदलाव", text: ["हम समय-समय पर इस नीति को बदल सकते हैं। नया संस्करण, उसकी तारीख़ के साथ, हमेशा इसी पेज पर रहेगा।"] },
  ],

  terms: (c) => [
    { text: [`ये शर्तें इस वेबसाइट के उपयोग और इस पर किए गए हर ऑर्डर पर लागू होती हैं। यह वेबसाइट ${c.legalName}${c.address ? `, ${c.address}` : ""} द्वारा चलाई जाती है। वेबसाइट का उपयोग करके या ऑर्डर देकर आप इन शर्तों से सहमत होते हैं।`] },
    { heading: "आपका खाता", list: [
      "ऑर्डर देने के लिए आपकी उम्र 18 साल या उससे अधिक होनी चाहिए, या माता-पिता/अभिभावक के साथ ख़रीदारी करें।",
      "सही नाम, मोबाइल नंबर और ईमेल दें, और अपना पासवर्ड किसी को न बताएँ।",
      "आपके खाते से किए गए ऑर्डर की ज़िम्मेदारी आपकी है। अगर लगे कि किसी और ने आपका खाता इस्तेमाल किया है, तो तुरंत हमें बताएँ।",
      "धोखाधड़ी, दुरुपयोग या नकली ऑर्डर के लिए इस्तेमाल होने वाले खाते हम बंद कर सकते हैं।",
    ] },
    { heading: "ऑर्डर और भुगतान", list: [
      ...(c.online ? [`ऑनलाइन ऑर्डर का भुगतान ${PAY_MINUTES} मिनट के अंदर करना होता है; भुगतान न होने पर ऑर्डर अपने-आप रद्द हो जाता है और सामान वापस स्टॉक में चला जाता है।`] : []),
      "ऑर्डर की पुष्टि मिलने पर ऑर्डर कन्फ़र्म माना जाता है। अगर उत्पाद स्टॉक में न हो, पते पर डिलीवरी न हो सके, या ऑर्डर संदिग्ध लगे, तो हम ऑर्डर रद्द कर सकते हैं; किया गया पूरा भुगतान वापस किया जाता है।",
      "पैक होने से पहले आप My orders से ऑर्डर रद्द कर सकते हैं।",
      "हर ऑर्डर का GST इनवॉइस My orders में मिलता है।",
    ] },
    { heading: "बल्क और होलसेल ऑर्डर", list: [
      "Bulk order पेज से भेजा गया बल्क ऑर्डर अनुरोध एक पूछताछ है, कन्फ़र्म ऑर्डर नहीं।",
      "कीमत, मात्रा, स्टॉक, भुगतान और डिलीवरी का समय हम फ़ोन या WhatsApp पर आपसे तय करते हैं। इस पुष्टि के बाद ही ऑर्डर पक्का होता है।",
      "बल्क ऑर्डर के लिए होलसेल कीमत, न्यूनतम मात्रा और रिटर्न की शर्तें हर ऑर्डर के लिए अलग से तय होती हैं।",
    ] },
    { heading: "डिलीवरी", text: ["डिलीवरी शुल्क, समय और क्षेत्र हमारी शिपिंग नीति में बताए गए हैं।"] },
    { heading: "रिटर्न और रिफ़ंड", text: [`योग्य स्टाइल डिलीवरी के ${c.days} दिन के अंदर लौटाए जा सकते हैं। पूरी जानकारी हमारी रिफ़ंड और रिटर्न नीति में है।`] },
    { heading: "रिव्यू और आपकी भेजी सामग्री", text: [
      "रिव्यू सच्चे और उत्पाद के बारे में होने चाहिए। अपमानजनक, भ्रामक या असंबंधित रिव्यू हम हटा सकते हैं। रिव्यू या प्रोफ़ाइल फ़ोटो डालकर आप पुष्टि करते हैं कि वह आपका है और हमें उसे वेबसाइट पर दिखाने की अनुमति देते हैं।",
    ] },
    { heading: "हमारी सामग्री", text: [
      `इस वेबसाइट की सभी फ़ोटो, डिज़ाइन, लेख और ${c.name} का नाम व लोगो ${c.legalName} के हैं। हमारी लिखित अनुमति के बिना इनकी नकल या उपयोग न करें।`,
    ] },
    { heading: "संपर्क", text: [`इन शर्तों के बारे में सवाल? हमसे ${contactHi(c)} पर संपर्क करें।`] },
  ],

  shipping: (c) => [
    { heading: "डिलीवरी शुल्क", text: [deliveryFeeHi(c), ...(c.cod ? [`कैश ऑन डिलीवरी उपलब्ध है${c.codFee ? `, ${rupees.format(c.codFee)} हैंडलिंग शुल्क के साथ` : ""}।`] : []), "सही राशि हमेशा भुगतान से पहले चेकआउट पर दिखाई जाती है।"] },
    { heading: "हम कहाँ डिलीवरी करते हैं", text: ["हम भरोसेमंद कूरियर पार्टनरों के ज़रिए पूरे भारत में डिलीवरी करते हैं। अगर आपके पिन कोड पर डिलीवरी नहीं हो सकती, तो हम आपसे संपर्क करेंगे और किया गया भुगतान वापस करेंगे।"] },
    { heading: "आपका ऑर्डर कब पहुँचेगा", list: [
      "ऑर्डर आमतौर पर 1–3 कार्य दिवसों में पैक करके भेज दिए जाते हैं।",
      "भेजने के बाद आपके शहर के अनुसार डिलीवरी में आमतौर पर 3–7 कार्य दिवस लगते हैं।",
    ] },
    { heading: "ऑर्डर ट्रैक करना", text: ["ऑर्डर भेजे जाने के बाद आप उसे My orders में देख सकते हैं। कूरियर SMS या WhatsApp पर भी जानकारी भेज सकता है।"] },
    { heading: "डिलीवरी के समय ध्यान दें", list: [
      "डिलीवरी के समय बाहरी पैकेट ज़रूर देखें। अगर वह खुला या ख़राब हो, तो उसे न लें, या फ़ोटो लेकर 48 घंटे के अंदर हमें बताएँ।",
      "कूरियर तीन बार तक डिलीवरी की कोशिश करेगा। आपसे संपर्क न हो पाने पर पार्सल हमारे पास वापस आएगा और हम आपसे संपर्क करेंगे।",
    ] },
    { heading: "सवाल", text: [`डिलीवरी से जुड़े सवालों के लिए हमसे ${contactHi(c)} पर संपर्क करें।`] },
  ],

  returns: (c) => [
    { heading: `${c.days} दिन में रिटर्न`, text: [`अगर कुछ ठीक नहीं है, तो आप योग्य स्टाइल डिलीवरी के ${c.days} दिन के अंदर लौटा सकते हैं। हर उत्पाद पेज पर लिखा होता है कि वह स्टाइल लौटाया जा सकता है या नहीं। बदलने के लिए (जैसे दूसरा साइज़) हमसे संपर्क करें, हम मदद करेंगे।`] },
    { heading: "रिटर्न तब स्वीकार होता है जब", list: [
      "आइटम इस्तेमाल न किया गया हो, धुला न हो और उसमें बदलाव न किया गया हो, और सभी असली टैग व पैकिंग साथ हों।",
      "अनुरोध रिटर्न की समय-सीमा के अंदर किया गया हो।",
      "आइटम 'नॉन-रिटर्नेबल' न हो (जैसे फ़ाइनल सेल, कस्टमाइज़्ड या नाप से सिले गए स्टाइल)।",
    ] },
    { heading: "ख़राब, दोषपूर्ण या ग़लत आइटम", text: [
      "अगर आपको ख़राब, दोषपूर्ण या ग़लत आइटम मिले, तो डिलीवरी के 48 घंटे के अंदर आइटम और पैकिंग की फ़ोटो (और हो सके तो पैकेट खोलने का वीडियो) के साथ हमें बताएँ। हम उसे बदल देंगे या डिलीवरी शुल्क सहित पूरा पैसा वापस करेंगे।",
    ] },
    { heading: "रिटर्न कैसे करें", list: [
      "My orders में जाकर ऑर्डर खोलें और Return चुनें, या हमसे संपर्क करें।",
      "जहाँ सुविधा हो वहाँ हम आपके पते से पिकअप करवाएँगे, या भेजने का पता बताएँगे।",
      "आइटम हमारे पास पहुँचकर जाँच में ठीक पाए जाने पर हम रिफ़ंड करते हैं।",
    ] },
    { heading: "रिफ़ंड", list: [
      "रिटर्न मंज़ूर होने के 5–7 कार्य दिवसों में ऑनलाइन भुगतान उसी खाते, कार्ड या UPI ID में वापस किया जाता है।",
      ...(c.cod ? ["कैश ऑन डिलीवरी ऑर्डर का रिफ़ंड आपके बताए बैंक खाते या UPI में किया जाता है।"] : []),
      `डिलीवरी${c.cod ? " और कैश ऑन डिलीवरी" : ""} शुल्क वापस नहीं होता, सिवाय तब जब आइटम ख़राब, दोषपूर्ण या ग़लत हो।`,
    ] },
    { heading: "ऑर्डर रद्द करना", text: ["पैक होने से पहले आप My orders से ऑर्डर रद्द कर सकते हैं। रद्द किए गए भुगतान वाले ऑर्डर का पूरा पैसा वापस किया जाता है।"] },
    { heading: "सवाल", text: [`रिटर्न और रिफ़ंड के लिए हमसे ${contactHi(c)} पर संपर्क करें।`] },
  ],
};

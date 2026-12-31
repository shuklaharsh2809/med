# Text in English and Hindi

- All user-facing text lives in `src/i18n/en.ts` and `src/i18n/hi.ts`. No text written directly in components, including errors, accessibility labels, notifications and speech.
- `hi.ts` must have exactly the same keys as `en.ts`, enforced by TypeScript. A test checks that the tables below match the code, so change both together.
- Use simple spoken Hindi with आप. Keep familiar English words that people actually use, such as रिमाइंडर and रिफ़िल.
- User-entered text (medicine name, dose text) is shown as typed, never translated.
- Changing language updates the screen immediately and reschedules pending notifications in the new language.
- **Locked** text may not be reworded without the project owner's approval.
- The Hindi here is a draft. A fluent Hindi speaker must check it before release, the locked text first.

## Locked safety text

| Key | English | Hindi |
|---|---|---|
| `safety.note` | MedAlert is a reminder tool. It does not replace a doctor and is not an emergency service. | MedAlert सिर्फ़ याद दिलाने का साधन है। यह डॉक्टर की जगह नहीं लेता और आपातकालीन सेवा नहीं है। |
| `safety.missedDose` | Please follow your doctor's or pharmacist's advice. | कृपया अपने डॉक्टर या फार्मासिस्ट की सलाह मानें। |
| `safety.refill` | Refills are supplied by licensed pharmacies against a valid prescription. | दवाइयाँ लाइसेंस प्राप्त फार्मेसी द्वारा, मान्य पर्चे पर ही दी जाती हैं। |
| `family.alert` | Dose not confirmed, please check | खुराक की पुष्टि नहीं हुई, कृपया पता करें |
| `safety.expired` | Expiry date has passed. Please speak to your pharmacist. | एक्सपायरी तारीख़ निकल चुकी है। कृपया अपने फार्मासिस्ट से बात करें। |

## Main text

| Key | English | Hindi |
|---|---|---|
| `app.name` | MedAlert | MedAlert |
| `language.hi` | हिन्दी | हिन्दी |
| `language.en` | English | English |
| `textSize.normal` | Normal text | सामान्य अक्षर |
| `textSize.large` | Large text | बड़े अक्षर |
| `textSize.xlarge` | Extra large text | सबसे बड़े अक्षर |
| `app.tagline` | Never Miss a Dose, Never Miss a Moment of Care. | न कोई खुराक छूटे, न देखभाल का कोई पल। |
| `role.patient` | Patient | मरीज़ |
| `role.family` | Family member | परिवार का सदस्य |
| `tab.today` | Today | आज |
| `tab.medicines` | Medicines | दवाइयाँ |
| `tab.family` | Family | परिवार |
| `tab.refill` | Refill | रिफ़िल |
| `tab.more` | More | और |
| `status.upcoming` | Upcoming | आने वाली |
| `status.due` | Due now | अभी लेनी है |
| `status.taken` | Taken | ले ली |
| `status.notConfirmed` | Not confirmed | पुष्टि नहीं हुई |
| `dose.markTaken` | Mark as taken | दवा ले ली |
| `dose.later` | Remind me later | बाद में याद दिलाएँ |
| `dose.takenLate` | I have taken it | मैंने दवा ले ली है |
| `dose.undo` | Undo | वापस करें |
| `dose.confirmedLater` | Confirmed later at {time} | बाद में {time} पर पुष्टि हुई |
| `food.before` | Before food | खाने से पहले |
| `food.after` | After food | खाने के बाद |
| `medicine.add` | Add medicine | दवा जोड़ें |
| `medicine.doseText` | Dose as written by the doctor | खुराक, जैसी डॉक्टर ने लिखी है |
| `stock.left` | {count} left | {count} बची हैं |
| `stock.low` | Low stock: about {days} days left | दवा कम है: लगभग {days} दिन की बची है |
| `stock.expiring` | Expires in {days} days | {days} दिन में एक्सपायर होगी |
| `stock.expiresToday` | Expires today | आज एक्सपायर होगी |
| `refill.request` | Request refill | रिफ़िल मँगाएँ |
| `refill.sent` | Request sent (demo) | अनुरोध भेजा गया (डेमो) |
| `refill.updateStock` | Update stock | स्टॉक अपडेट करें |
| `family.sharingOff` | The patient has turned off sharing. | मरीज़ ने जानकारी साझा करना बंद किया है। |
| `demo.trigger` | Trigger reminder now | अभी रिमाइंडर चलाएँ |
| `settings.delete` | Delete my data | मेरा डेटा मिटाएँ |
| `settings.noHindiVoice` | This phone has no Hindi voice installed. | इस फ़ोन में हिंदी आवाज़ मौजूद नहीं है। |
| `error.open` | Your saved data could not be opened. Please close the app and open it again. | आपका सेव किया हुआ डेटा नहीं खुल पाया। कृपया ऐप बंद करके फिर से खोलें। |
| `error.save` | This change could not be saved. Please try again. | यह बदलाव सेव नहीं हो पाया। कृपया फिर से कोशिश करें। |
| `notification.title` | Time for your medicine | आपकी दवा का समय हो गया है |
| `notification.repeatTitle` | Reminder again | फिर से याद दिला रहे हैं |
| `notification.repeatBody` | Please confirm if you have taken {medicine}. | अगर आपने {medicine} ले ली है, तो कृपया पुष्टि करें। |
| `notification.topUp` | Please open MedAlert to continue reminders. | रिमाइंडर जारी रखने के लिए कृपया MedAlert खोलें। |
| `notification.channel` | Medicine reminders | दवा के रिमाइंडर |
| `notification.off` | Reminders are off. MedAlert needs your permission to remind you. | रिमाइंडर बंद हैं। याद दिलाने के लिए MedAlert को आपकी अनुमति चाहिए। |
| `notification.allow` | Allow reminders | रिमाइंडर की अनुमति दें |
| `notification.late` | Reminders may come late. Please allow alarms for MedAlert. | रिमाइंडर देर से आ सकते हैं। कृपया MedAlert को अलार्म की अनुमति दें। |
| `notification.allowAlarms` | Allow alarms | अलार्म की अनुमति दें |
| `error.reminders` | Reminders could not be set. Please close the app and open it again. | रिमाइंडर सेट नहीं हो पाए। कृपया ऐप बंद करके फिर से खोलें। |
| `reminder.more` | More medicines due now: {count} | अभी लेने वाली और दवाइयाँ: {count} |
| `common.on` | On | चालू |
| `common.off` | Off | बंद |
| `common.notNow` | Not now | अभी नहीं |
| `today.empty` | No medicines today | आज कोई दवा नहीं है |
| `dose.again` | Reminder again at {time} | {time} पर फिर से याद दिलाएँगे |
| `dose.confirmed` | {medicine}: taken | {medicine}: ले ली |
| `stock.for` | {medicine}: {text} | {medicine}: {text} |
| `demo.mode` | Demo mode | डेमो मोड |
| `demo.label` | Demo | डेमो |
| `demo.noMedicine` | Please add a medicine first. | कृपया पहले एक दवा जोड़ें। |
| `role.title` | Who is using the phone? | फ़ोन कौन चला रहा है? |
| `role.patientOnly` | This reminder is for the patient. | यह रिमाइंडर मरीज़ के लिए है। |
| `role.switchToPatient` | Switch to patient | मरीज़ वाला हिस्सा खोलें |
| `settings.language` | Language | भाषा |
| `settings.textSize` | Text size | अक्षरों का आकार |
| `medicine.editTitle` | Edit medicine | दवा की जानकारी बदलें |
| `medicine.empty` | No medicines added yet | अभी कोई दवा नहीं जोड़ी गई है |
| `medicine.edit` | Edit | बदलें |
| `medicine.remove` | Remove | हटाएँ |
| `medicine.editFor` | Edit {medicine} | {medicine} की जानकारी बदलें |
| `medicine.removeFor` | Remove {medicine} | {medicine} हटाएँ |
| `medicine.removeTitle` | Remove {medicine}? | {medicine} हटानी है? |
| `medicine.removeBody` | Its reminders will stop. Past doses stay in History. | इसके रिमाइंडर बंद हो जाएँगे। पुरानी खुराकें इतिहास में रहेंगी। |
| `medicine.name` | Medicine name | दवा का नाम |
| `medicine.food` | Before or after food? | खाने से पहले या बाद में? |
| `medicine.times` | Times each day | हर दिन के समय |
| `medicine.addTime` | Add a time | समय जोड़ें |
| `medicine.removeTime` | Remove {time} | {time} हटाएँ |
| `medicine.startDate` | Start date | शुरू करने की तारीख़ |
| `medicine.endDate` | Last date | आख़िरी तारीख़ |
| `medicine.noEndDate` | No last date | आख़िरी तारीख़ नहीं है |
| `medicine.unit` | How is it measured? | दवा कैसे नापी जाती है? |
| `medicine.qty` | How much is used each time | हर बार कितनी इस्तेमाल होती है |
| `medicine.qtyHelp` | Used only to count your stock. | यह सिर्फ़ बची हुई दवा गिनने के लिए है। |
| `medicine.stock` | How much you have now | अभी आपके पास कितनी है |
| `medicine.expiry` | Expiry date | एक्सपायरी तारीख़ |
| `medicine.expiryLine` | Expiry date: {date} | एक्सपायरी तारीख़: {date} |
| `medicine.starts` | Starts on {date} | {date} से शुरू |
| `medicine.ends` | Last date: {date} | आख़िरी तारीख़: {date} |
| `unit.tablet` | Tablets | गोलियाँ |
| `unit.ml` | Liquid (ml) | पीने वाली दवा (ml) |
| `unit.other` | Other | अन्य |
| `amount.less` | Less | कम करें |
| `amount.more` | More | बढ़ाएँ |
| `form.step` | Step {step} of {total} | चरण {step} / {total} |
| `form.next` | Next | आगे |
| `form.back` | Back | पीछे |
| `form.save` | Save | सेव करें |
| `form.cancel` | Cancel | रद्द करें |
| `form.choose` | Choose | चुनें |
| `form.done` | Done | हो गया |
| `form.leaveTitle` | Leave without saving? | बिना सेव किए बाहर जाना है? |
| `form.leave` | Leave | बाहर जाएँ |
| `form.stay` | Stay | यहीं रहें |
| `problem.name` | Please enter the medicine name. | कृपया दवा का नाम लिखें। |
| `problem.doseText` | Please enter the dose as the doctor wrote it. | कृपया खुराक वैसी ही लिखें जैसी डॉक्टर ने लिखी है। |
| `problem.food` | Please choose before or after food. | कृपया चुनें: खाने से पहले या बाद में। |
| `problem.noTimes` | Please add at least one time. | कृपया कम से कम एक समय जोड़ें। |
| `problem.sameTime` | The same time is added twice. Please remove one. | एक ही समय दो बार जुड़ा है। कृपया एक हटाएँ। |
| `problem.endDate` | The last date is before the start date. | आख़िरी तारीख़ शुरू करने की तारीख़ से पहले है। |
| `problem.qtyPerDose` | Please enter a number more than 0. | कृपया 0 से बड़ी संख्या लिखें। |
| `problem.stock` | Please enter a number, 0 or more. | कृपया 0 या उससे बड़ी संख्या लिखें। |
| `problem.expiryDate` | Please choose the expiry date on the pack. | कृपया पैकेट पर लिखी एक्सपायरी तारीख़ चुनें। |
| `medicine.timesNote` | This medicine was already taken today, so new times start tomorrow. | यह दवा आज ली जा चुकी है, इसलिए नए समय कल से शुरू होंगे। |
| `patient.about` | {age} years, {city} | {age} साल, {city} |
| `family.noAlerts` | No alerts now | अभी कोई अलर्ट नहीं है |
| `family.todayDoses` | Today's doses | आज की खुराकें |
| `stock.days` | About {days} days left | लगभग {days} दिन की बची है |
| `refill.received` | How much did you receive? | कितनी दवा मिली? |
| `refill.receivedHelp` | This is added to what you already have. If the new pack has a different expiry date, change it in Medicines. | यह आपके पास बची दवा में जुड़ जाएगी। अगर नए पैकेट की एक्सपायरी तारीख़ अलग है, तो उसे दवाइयाँ में बदलें। |
| `welcome.data` | How would you like to start? | आप कैसे शुरू करना चाहेंगे? |
| `welcome.loadSample` | Load sample data | सैंपल डेटा डालें |
| `welcome.startEmpty` | Start empty | खाली से शुरू करें |
| `welcome.whyReminders` | MedAlert needs your permission to remind you when it is time for your medicine. | दवा का समय होने पर याद दिलाने के लिए MedAlert को आपकी अनुमति चाहिए। |
| `welcome.start` | Open MedAlert | MedAlert खोलें |
| `settings.title` | Settings | सेटिंग |
| `settings.voice` | Voice reminders | बोलकर याद दिलाना |
| `settings.testVoice` | Test voice | आवाज़ सुनकर देखें |
| `settings.testSpoken` | This is the voice MedAlert will use. | MedAlert इसी आवाज़ में याद दिलाएगा। |
| `settings.silentNote` | If the iPhone is in silent mode, the voice is not heard. | iPhone साइलेंट मोड में हो, तो आवाज़ सुनाई नहीं देगी। |
| `settings.noEnglishVoice` | This phone has no English voice installed. | इस फ़ोन में अंग्रेज़ी आवाज़ मौजूद नहीं है। |
| `settings.addVoiceAndroid` | To add it, open the phone's Settings, search for "text-to-speech", and install the voice for your language. Until then, only the sound will play. | इसे जोड़ने के लिए फ़ोन की सेटिंग में "text-to-speech" खोजें और अपनी भाषा की आवाज़ इंस्टॉल करें। तब तक सिर्फ़ घंटी बजेगी। |
| `settings.addVoiceIphone` | To add it, open the phone's Settings, search for "Voices", and download the voice for your language. Until then, only the sound will play. | इसे जोड़ने के लिए फ़ोन की सेटिंग में "Voices" खोजें और अपनी भाषा की आवाज़ डाउनलोड करें। तब तक सिर्फ़ घंटी बजेगी। |
| `settings.voiceFailed` | The voice could not be played. Please try again. | आवाज़ नहीं चल पाई। कृपया फिर से कोशिश करें। |
| `settings.sharing` | Share with family | परिवार के साथ साझा करें |
| `settings.sharingHelp` | When this is on, your family can see your medicines, and an alert if a dose is not confirmed. | यह चालू होने पर परिवार आपकी दवाइयाँ देख सकता है, और किसी खुराक की पुष्टि न होने पर उन्हें अलर्ट दिखता है। |
| `settings.reminders` | Reminders on this phone | इस फ़ोन पर रिमाइंडर |
| `settings.remindersOn` | Reminders are allowed. | रिमाइंडर की अनुमति है। |
| `settings.onTime` | Alarms are allowed, so reminders can come on time. | अलार्म की अनुमति है, इसलिए रिमाइंडर समय पर आ सकते हैं। |
| `settings.openPhone` | Open phone settings | फ़ोन की सेटिंग खोलें |
| `settings.deleteTitle` | Delete all your data? | आपका सारा डेटा मिटाना है? |
| `settings.deleteBody` | All medicines, doses, history, photos and settings will be removed from this phone. This cannot be undone. | सभी दवाइयाँ, खुराकें, इतिहास, फ़ोटो और सेटिंग इस फ़ोन से हट जाएँगी। यह वापस नहीं हो सकता। |
| `prescriptions.title` | Prescriptions | डॉक्टर के पर्चे |
| `prescriptions.empty` | No prescriptions added yet | अभी कोई पर्चा नहीं जोड़ा गया है |
| `prescriptions.camera` | Take a photo | फ़ोटो खींचें |
| `prescriptions.choose` | Choose a photo | फ़ोटो चुनें |
| `prescriptions.added` | Added on {date} | {date} को जोड़ा गया |
| `prescriptions.open` | Open | खोलें |
| `prescriptions.photo` | Photo of a prescription, added on {date} | पर्चे की फ़ोटो, {date} को जोड़ी गई |
| `prescriptions.delete` | Delete photo | फ़ोटो मिटाएँ |
| `prescriptions.deleteTitle` | Delete this photo? | यह फ़ोटो मिटानी है? |
| `prescriptions.deleteBody` | It will be removed from MedAlert. This cannot be undone. | यह MedAlert से हट जाएगी। यह वापस नहीं हो सकता। |
| `prescriptions.private` | Photos stay on this phone. MedAlert does not read them. | फ़ोटो इसी फ़ोन में रहती हैं। MedAlert इन्हें नहीं पढ़ता। |
| `prescriptions.cameraOff` | MedAlert is not allowed to use the camera. | MedAlert को कैमरे की अनुमति नहीं है। |
| `prescriptions.failed` | The photo could not be added. Please try again. | फ़ोटो नहीं जुड़ पाई। कृपया फिर से कोशिश करें। |
| `prescriptions.notShown` | This photo could not be opened. | यह फ़ोटो नहीं खुल पाई। |
| `history.title` | History | इतिहास |
| `history.week` | Confirmed doses, last 7 days | पिछले 7 दिन में पुष्टि हुई खुराकें |
| `history.count` | {confirmed} of {total} | {total} में से {confirmed} |
| `history.noDoses` | No doses | कोई खुराक नहीं |
| `history.empty` | No past doses yet | अभी कोई पुरानी खुराक नहीं है |
| `history.older` | Show older days | और पुराने दिन दिखाएँ |
| `history.failed` | History could not be opened. Please try again. | इतिहास नहीं खुल पाया। कृपया फिर से कोशिश करें। |
| `plans.title` | Plans | प्लान |
| `plans.basic` | Basic | बेसिक |
| `plans.premium` | Premium | प्रीमियम |
| `plans.familyCare` | Family Care | फ़ैमिली केयर |
| `plans.free` | Free | मुफ़्त |
| `plans.perMonth` | ₹{price}/month | ₹{price}/महीना |
| `plans.basicAbout` | Medicine reminders and stock count | दवा के रिमाइंडर और बची दवा की गिनती |
| `plans.premiumAbout` | Basic, with voice reminders, prescriptions and refill requests | बेसिक के साथ बोलकर याद दिलाना, पर्चे और रिफ़िल |
| `plans.familyCareAbout` | Premium, with alerts for the family | प्रीमियम के साथ परिवार के लिए अलर्ट |
| `plans.allOpen` | Everything in the app is open to use, whichever plan you like. | ऐप की हर सुविधा खुली है, चाहे कोई भी प्लान हो। |
| `plans.noPayment` | No payment is taken in this demo. | इस डेमो में कोई भुगतान नहीं लिया जाता। |

## Spoken reminders

| Key | English | Hindi |
|---|---|---|
| `speech.first` | It is time for your medicine. {medicine}, {dose}, {food}. | आपकी दवा का समय हो गया है। {medicine}, {dose}, {food}। |
| `speech.repeat` | Reminder again. Please confirm if you have taken {medicine}. | फिर से याद दिला रहे हैं। अगर आपने {medicine} ले ली है, तो कृपया पुष्टि करें। |

The repeat asks for confirmation. It must never sound like an instruction to take the dose again.

## Words not to use

"missed" or "forgot" about a dose, "छूट गई" or "भूल गए" about a dose, "take it now", "double dose", "skip". The tagline is the only exception.

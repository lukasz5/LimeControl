# Running a telephone survey in LimeSurvey

## First study

Version 0.1 supports named surveys with one response per token. Use a questionnaire without file-upload questions and turn off editing after completion.

1. Upload the **LimeControlCati** ZIP in the LimeSurvey CE plugin manager, install it and activate it. Import `cati-library.lss` as a survey. It includes two library questions on separate pages in English, Polish and German.
2. Create the survey participant table and activate the named survey with token-based response persistence enabled. Check for the extra field “Phone” (`attribute_1`). If the import did not create it, add the first extra attribute with that name. Import `participants.csv` using UTF-8, a comma separator and the extra field. Generate any missing tokens.
3. As coordinator, open CATI in the survey tools, select a telephony profile, team accounts and the phone attribute. Preview the sample and add the selected participants to the queue. Use the actual survey ID (SID) for this installation.
4. As interviewer, claim a case. Once the participant agrees to the interview, open the native questionnaire. Log the contact outcome and callback time in the panel. To practise resuming, answer the first question, navigate to the second page, close the questionnaire and reopen it from the same case. Submit the last page and check for one completed response in LimeSurvey.

The phone numbers in the CSV are fictional. To test audio, use an authorised test number with access to both ends of the call. Your carrier's call charges apply.

### Practice interview script

After confirming who you are speaking with and before opening the questionnaire, say “Hello, my name is [name] and I’m calling from [organisation]. We’re gathering opinions about the library. I have two questions and it should take about a minute. May I ask them now?”

Open the questionnaire once the participant agrees. If they prefer another time, ask “When would you like me to call back?” Record the appointment or refusal in the CATI panel. After the second question, close with “That was the last question. Thank you for taking part. Have a good day.”

## Telephony profiles

| Profile | Set up the workstation and carrier |
| --- | --- |
| Any softphone | Register your phone app as the default handler for `tel:` links. Configure your SIP account or PBX in that app. Clicking the number in CATI passes it to the app. The interviewer records the outcome manually. |
| Twilio | Prepare a Programmable Voice account, API key, TwiML App and a voice number dedicated to this study. Paste the outgoing URL from the wizard into the application's **Voice Request URL**. Set the number's **A call comes in** handler to the incoming URL using POST. The interviewer opens the panel over HTTPS, enables the browser phone and allows microphone access. |
| DIDWW phone.systems | Activate the phone.systems app on the workstation. Set a dedicated outbound caller ID and route that number to the interviewer ring group for incoming calls. In the phone.systems webhook settings enter the shared URL from the wizard. Store the signing secret in the server configuration. The panel opens the app through `phone.systems://`. |
| DIDWW via Twilio BYOC | Set up the browser as for Twilio. Create a Twilio BYOC trunk, configure an authenticated termination SIP domain for traffic from DIDWW, and point the origination connection policy at DIDWW. Route the dedicated number from DIDWW to that Twilio SIP domain. Set the incoming URL from the wizard on the trunk's incoming call handler and the SIP domain voice handler. Store the trunk SID as `byoc_sid`. |

With Twilio and BYOC, keep the panel open and the browser phone ready to receive calls. For a known case, the system tries its available owner first, then available team members. With phone.systems, the DIDWW ring group handles delivery. The coordinator reviews incoming calls that require manual matching. Audio recording is off.

## Server configuration

The softphone profile only needs a `tel:` application. For the other profiles, copy the structure from `provider.example.json` into a private file outside the web root. Set `LIMECONTROL_CATI_CONFIG` to its path in the PHP process environment. Restrict access to the PHP process and administrator. Set `public_base_url` to the external LimeSurvey entry point the provider can reach. Replace `123456` with the actual SID.

- Twilio needs `account_sid`, `key_sid`, `key_secret`, `auth_token`, `app_sid` and `caller_id`. Use international E.164 format for the number.
- BYOC uses those fields plus `byoc_sid`. The carrier must authorise your outbound caller ID.
- DIDWW phone.systems needs `didww_secret` and `didww_number`. Dedicate one number to this study. Use the installation-wide webhook URL.

Before calling a live sample, test an outbound and an inbound call, audio in both directions, and a busy or unanswered call with your carrier. Opening a softphone only confirms the handoff to the app.

**Pilot status for 0.1.0.** Local tests on LimeSurvey CE 6.17.19, 7.11.0 and 7.16.0 covered native ZIP installation and update, importing the exercise, resuming after reassignment and saving one complete response. HTTP callback tests used synthetic events and provider signatures. Live calls and audio still need a test on the carrier account.

[Twilio Voice SDK](https://www.twilio.com/docs/voice/sdks) · [Twilio BYOC](https://www.twilio.com/docs/voice/bring-your-own-carrier-byoc) · [DIDWW phone.systems](https://doc.didww.com/phone-systems/app/additional-resources/integration-protocols.html) · [DIDWW events](https://doc.didww.com/phone-systems/Settings/webhooks/webhook-event-reference.html)

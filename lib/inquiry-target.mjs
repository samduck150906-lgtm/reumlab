/** Only the site's existing Netlify inquiry forms may be navigation targets.
 * Analytics SDKs can append invisible text-input forms after interaction. */
export function isInquiryForm(form) {
  return ['main-apply','en-project-inquiry','soho-diagnosis','vvip-contact','contact','consultation'].includes(form.getAttribute('name'))
    && !form.hidden && !form.closest('[hidden]') && form.getClientRects().length > 0
    && !!form.querySelector('input:not([type="hidden"]):not([name="bot-field"]),textarea');
}

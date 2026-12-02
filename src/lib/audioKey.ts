/** Key under which a spoken text's recording is stored (same function in the app and the generator). */
export const audioKey = (text: string) =>
  text
    .normalize('NFC')
    .trim()
    .replace(/[\s\u05BE]+/g, ' ')
    .replace(/^[.,!?:;"'״׳\s]+|[.,!?:;"'״׳\s]+$/g, '');

// This version of react-toastify ships declarations but omits the types export.
declare module 'react-toastify' {
  export const toast: typeof import('../../node_modules/react-toastify/dist/index').toast;
  export const ToastContainer: typeof import('../../node_modules/react-toastify/dist/index').ToastContainer;
}
declare module 'multicoin-address-validator' {
  const validator: {
    validate(address: string, currency?: string, network?: string): boolean;
  };
  export default validator;
}

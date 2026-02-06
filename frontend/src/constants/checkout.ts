import ShippingStep from '../components/checkout/ShippingStep';
import PaymentForm from '../components/checkout/PaymentForm';
import { CheckoutStep } from "../types/enums";

export const CHECKOUT_STEPS = [
  CheckoutStep.DETAILS,
  CheckoutStep.PAYMENT,
]

export const CHECKOUT_COMPONENTS = {
  [CheckoutStep.DETAILS]: ShippingStep,
  [CheckoutStep.PAYMENT]: PaymentForm,
}
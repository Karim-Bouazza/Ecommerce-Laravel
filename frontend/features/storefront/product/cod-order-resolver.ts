import { zodResolver } from "@hookform/resolvers/zod";
import {
  createCodOrderSchema,
  type CodOrderValidationMessages,
} from "./cod-order-schema";

export function createCodOrderResolver(
  requireVariant: boolean,
  messages: CodOrderValidationMessages,
) {
  return zodResolver(createCodOrderSchema(requireVariant, messages));
}

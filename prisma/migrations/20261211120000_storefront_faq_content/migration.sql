INSERT INTO "public"."Faq" ("id", "question", "answer", "category", "sortOrder", "isActive")
VALUES
  ('store-faq-delivery-location', 'How much is delivery?', 'Delivery charges are not added at checkout. Share your full destination with KPink Studio on WhatsApp and the studio will confirm the delivery cost for your location.', 'Orders & Delivery', 5, true),
  ('store-faq-order-confirmation', 'What happens after I place an order?', 'You will receive an order reference by email when email delivery is configured. The studio will contact you on WhatsApp to confirm the handmade details and destination-based delivery charge.', 'Orders & Delivery', 6, true),
  ('store-faq-custom-colours', 'Can I request a different colour or a gift note?', 'Send your colour idea or gift message to KPink Studio on WhatsApp. Custom options are confirmed with you before the piece is prepared.', 'Custom & Handmade', 7, true),
  ('store-faq-made-to-order', 'Do you make a piece after I place an order?', 'Many KPink Studio pieces are made to order. The studio confirms availability, design details and the expected preparation time with you after your request.', 'Custom & Handmade', 8, true)
ON CONFLICT ("id") DO NOTHING;

UPDATE "public"."BlogPost"
SET "coverImageUrl" = CASE "slug"
  WHEN 'choosing-a-handmade-flower-gift' THEN '/Gemini_Generated_Image_8o94es8o94es8o94.jpeg'
  WHEN 'how-pipe-cleaner-flowers-take-shape' THEN '/Gemini_Generated_Image_8o94es8o94es8o94 (2).jpeg'
  WHEN 'caring-for-handmade-floral-keepsakes' THEN '/Gemini_Generated_Image_ygq3p5ygq3p5ygq3.jpeg'
  WHEN 'handmade-gift-ideas-for-special-moments' THEN '/Gemini_Generated_Image_8o94es8o94es8o94 (3).jpeg'
END
WHERE "slug" IN (
  'choosing-a-handmade-flower-gift',
  'how-pipe-cleaner-flowers-take-shape',
  'caring-for-handmade-floral-keepsakes',
  'handmade-gift-ideas-for-special-moments'
) AND ("coverImageUrl" IS NULL OR "coverImageUrl" = '');

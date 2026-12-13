import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { productService } from "@/services/product.service";

export async function GET(request: NextRequest) {
  const query = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 120);
  if (query.length < 2) return NextResponse.json({ products: [], collections: [] });

  try {
    const [catalog, collections] = await Promise.all([
      productService.listPublicPage({ search: query, page: 1, pageSize: 5, sort: "newest" }),
      prisma.collection.findMany({
        where: { isActive: true, OR: [
          { name: { contains: query, mode: "insensitive" } },
          { description: { contains: query, mode: "insensitive" } },
        ] },
        select: { name: true, slug: true, bannerUrl: true },
        orderBy: { sortOrder: "asc" },
        take: 3,
      }),
    ]);

    return NextResponse.json({
      products: catalog.products.map((product) => ({
        id: product.id,
        title: product.title,
        slug: product.slug,
        price: product.salePrice == null && product.basePrice == null ? null : Number(product.salePrice ?? product.basePrice),
        image: product.images.find((image) => !image.altText.startsWith("[video]"))?.url ?? null,
      })),
      collections,
    }, { headers: { "Cache-Control": "private, max-age=0, must-revalidate" } });
  } catch {
    return NextResponse.json({ error: "Search is temporarily unavailable" }, { status: 503 });
  }
}

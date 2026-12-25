const categoryImages: Record<string, string[]> = {
  furniture: [
    "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=600&h=400&fit=crop",
  ],
  electronics: [
    "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1546054454-aa26e2b734c7?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1612198188060-c7c2a3b66eae?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&h=400&fit=crop",
  ],
  appliances: [
    "https://images.unsplash.com/photo-1585515320310-259814833e62?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1626806819282-2c1dc01a5e0c?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=600&h=400&fit=crop",
  ],
  clothing: [
    "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1434389677669-e08b4cda3a1a?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?w=600&h=400&fit=crop",
  ],
  kitchenware: [
    "https://images.unsplash.com/photo-1556909172-54557c7e4fb7?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1556909172-89cf0b8fdc9e?w=600&h=400&fit=crop",
  ],
  books: [
    "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1524578271613-d550eacf6090?w=600&h=400&fit=crop",
  ],
  sports: [
    "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&h=400&fit=crop",
  ],
  decor: [
    "https://images.unsplash.com/photo-1513519245088-0e12902e35ca?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=400&fit=crop",
  ],
  other: [
    "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=600&h=400&fit=crop",
  ],
};

export function getItemImage(category: string, id: number): string {
  const images = categoryImages[category] || categoryImages.other;
  return images[id % images.length];
}

interface ItemImage {
  id: number;
  url: string;
}

export function getDisplayImage(
  itemImages: ItemImage[] | undefined | null,
  category: string,
  itemId: number
): string {
  if (itemImages && itemImages.length > 0) {
    return itemImages[0].url;
  }
  return getItemImage(category, itemId);
}

export function isUploadedImage(url: string): boolean {
  return url.startsWith("/uploads/");
}

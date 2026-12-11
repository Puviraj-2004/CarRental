import { redirect } from 'next/navigation';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function CarGalleryPage({ params }: PageProps) {
  const { id } = await params;
  redirect(id ? `/admin/cars/${id}` : '/admin/cars');
}

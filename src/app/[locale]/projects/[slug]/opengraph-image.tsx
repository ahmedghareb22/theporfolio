import { ImageResponse } from 'next/og';
import { getProjectBySlug } from '@/lib/data';

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';

export default async function ProjectOpenGraphImage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  const from =
    project?.cover.kind === 'placeholder' ? project.cover.from : '#101210';
  const to = project?.cover.kind === 'placeholder' ? project.cover.to : '#272a24';
  const title = project?.title.en ?? 'Selected Work';
  const category = project?.category.en ?? 'Portfolio Case Study';
  const year = project ? String(project.year) : '';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          background: `linear-gradient(135deg, ${from}, ${to})`,
          color: '#ffffff',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 24,
            opacity: 0.9,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}
        >
          <span>Ahmed Gharib</span>
          <span>{year}</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ fontSize: 28, opacity: 0.85 }}>{category}</div>
          <div
            style={{
              fontSize: 84,
              fontWeight: 800,
              lineHeight: 0.98,
              letterSpacing: '-0.04em',
            }}
          >
            {title}
          </div>
        </div>
      </div>
    ),
    size
  );
}

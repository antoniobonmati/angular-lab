import { RenderMode, ServerRoute } from '@angular/ssr';
import { CURRICULUM } from './curriculum';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'learn/:topic/:lesson',
    renderMode: RenderMode.Prerender,
    // One page for each written lesson.
    getPrerenderParams: async () =>
      CURRICULUM.flatMap((group) => group.topics).flatMap((topic) =>
        topic.lessons
          .filter((lesson) => lesson.load)
          .map((lesson) => ({ topic: topic.slug, lesson: lesson.slug })),
      ),
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];

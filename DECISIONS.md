# Engineering Notes

## Stack

I used Next.js for the frontend because the app only needs two simple pages: the feedback form and the dashboard. Tailwind keeps the styling quick to work with, and the small UI components in `frontend/src/components/ui` keep the form and dashboard consistent.

The backend is Express. The code is split into routes, controllers, middleware, services, and config so the API stays easy to follow as features are added.

Prisma sits between the API and PostgreSQL. It keeps the database schema visible in one place and gives the controllers a clean way to query feedback.

## Database

The app now uses PostgreSQL. That fits better than a local file database because feedback submissions can grow over time, and the dashboard needs counts, filters, ordering, and pagination.

The current schema has one table, `Feedbacks`, with:

- `id`
- `category`
- `comment`
- `createdAt`

## Current Features

- Public feedback form
- Category validation with Joi
- Rate limiting for feedback submission
- Basic security headers with Helmet
- PostgreSQL persistence through Prisma
- Category analytics
- Search and category filtering
- Paginated dashboard submissions
- Live dashboard updates with Server-Sent Events

## Trade-Offs

The dashboard does not have authentication yet. For a real internal dashboard, that would be the first thing to add.

There are no automated tests yet. The most useful next tests would be API tests for validation, pagination, filtering, and analytics.

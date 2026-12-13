
# PizzaHub Client

PizzaHub is a pizza ordering and delivery platform built with Next.js.

## Features

- Customer registration and login
- Google Authentication
- Browse pizza menu
- Pizza details and ordering
- Customer order management
- Order tracking timeline
- Vendor dashboard
- Vendor menu management
- Vendor order management
- Free and Premium subscription plans
- Stripe Checkout integration
- Admin dashboard
- Manage users and menu items
- Dashboard charts
- Dark and Light mode
- Customer reviews
- Image upload with ImgBB

## Technologies Used

- Next.js
- React
- TypeScript
- Tailwind CSS
- ShadCN UI
- Framer Motion
- Better Auth
- Recharts
- Stripe
- ImgBB

## Installation

Clone the repository:

```bash id="k1k6as"
git clone https://github.com/shahjalal7018/PizzaHub-client.git
```

Go to the project directory:

```bash id="x5n6wc"
cd PizzaHub-client
```

Install dependencies:

```bash id="j5c9qp"
npm install
```

## Environment Variables

Create a `.env.local` file.

Required variables:

- MONGODB_URI
- BETTER_AUTH_URL
- BETTER_AUTH_SECRET
- GOOGLE_CLIENT_ID
- GOOGLE_CLIENT_SECRET
- NEXT_PUBLIC_IMGBB_API_KEY

Never upload `.env.local` to GitHub.

## Run the Development Server

```bash id="s9q7bw"
npm run dev
```

Open:

http://localhost:3000

## GitHub Repositories

Client:
https://github.com/shahjalal7018/PizzaHub-client

Server:
https://github.com/shahjalal7018/PizzaHub-server

import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  NavLink
} from "react-router";

import type { Route } from "./+types/root";
import "./app.css";
import buttonStyle from "./components/generic/ButtonStyle";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="bg-mist-900 text-mist-50 h-screen w-full flex justify-center items-center">
      <div className="border-mist-500 bg-mist-700 border rounded-md shadow-md p-4 flex flex-col">
        <h1 className="text-xl font-bold">{message}</h1>
        <div className="mb-4">
          <p>{details}</p>
          {stack && (
            <pre>
              <code>{stack}</code>
            </pre>
          )}
        </div>

        <NavLink to="/" className={`${buttonStyle} bg-mist-50 text-mist-900 ml-auto`}>Back to Home</NavLink>
      </div>
    </main>
  );
}

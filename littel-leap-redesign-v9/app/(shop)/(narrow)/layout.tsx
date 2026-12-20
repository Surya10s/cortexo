// Utility pages (cart, checkout, order status, tracking, info) keep a focused, narrower column.
export default function NarrowLayout({ children }: { children: React.ReactNode }) {
  return <div className="container-x max-w-6xl py-8 sm:py-10">{children}</div>;
}

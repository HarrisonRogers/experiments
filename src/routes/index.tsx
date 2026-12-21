import { createFileRoute } from '@tanstack/react-router'
import { InkTruck } from '#/components/ink-truck/InkTruck'
import { Business } from '#/components/landing/Business'
import { Hero } from '#/components/landing/Hero'

export const Route = createFileRoute('/')({ component: App })

function App() {
  return (
    <main>
      <InkTruck hero={<Hero />}>
        <Business />
      </InkTruck>
    </main>
  )
}

import { useState } from 'react'

import { Background } from '@/components/organisms/Background'
import { Header } from '@/components/organisms/Header'
import { ServicesShowcase } from '@/components/organisms/ServicesShowcase'
import { MainLayout } from '@/components/templates/MainLayout'
import { navContent } from '@/data/nav'
import { servicesContent } from '@/data/services'

export function Services() {
  const [isHeroCovered, setIsHeroCovered] = useState(false)

  return (
    <MainLayout
      bleedTop
      header={<Header content={navContent} />}
      showBackground={false}
    >
      <ServicesShowcase
        background={
          <Background paused={isHeroCovered} positioning="absolute" />
        }
        content={servicesContent}
        onHeroCoverageChange={setIsHeroCovered}
      />
    </MainLayout>
  )
}

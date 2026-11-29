import { useState } from 'react'

import { Background } from '@/components/organisms/Background'
import { Header } from '@/components/organisms/Header'
import { WorkShowcase } from '@/components/organisms/WorkShowcase'
import { MainLayout } from '@/components/templates/MainLayout'
import { navContent } from '@/data/nav'
import { workContent } from '@/data/work'

export function Work() {
  const [isHeroCovered, setIsHeroCovered] = useState(false)

  return (
    <MainLayout
      bleedTop
      header={<Header content={navContent} />}
      showBackground={false}
    >
      <WorkShowcase
        background={
          <Background paused={isHeroCovered} positioning="absolute" />
        }
        content={workContent}
        onHeroCoverageChange={setIsHeroCovered}
      />
    </MainLayout>
  )
}

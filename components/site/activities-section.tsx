import { activities } from "@/lib/data"
import { Reveal } from "./reveal"
import { SectionEyebrow } from "./zellige"

export function ActivitiesSection() {
  return (
    <section id="activites" className="bg-background py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <SectionEyebrow>Aux alentours</SectionEyebrow>
          <h2 className="mt-4 text-balance font-serif text-4xl font-semibold text-foreground md:text-5xl">
            Explorez la vallée de l&apos;Ourika
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
            De la montagne aux cascades, une multitude d&apos;expériences à vivre au départ du riad.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {activities.map((activity, i) => (
            <Reveal key={activity.id} delay={i * 100}>
              <article className="group relative h-96 overflow-hidden rounded-2xl shadow-md">
                <img
                  src={activity.image || "/placeholder.svg"}
                  alt={activity.title}
                  className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-background">
                  <h3 className="font-serif text-2xl font-semibold">{activity.title}</h3>
                  <p className="mt-2 max-h-0 overflow-hidden text-pretty text-sm leading-relaxed text-background/85 opacity-0 transition-all duration-500 group-hover:max-h-32 group-hover:opacity-100">
                    {activity.description}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

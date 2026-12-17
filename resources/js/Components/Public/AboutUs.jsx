import { motion } from 'framer-motion';
import { Award, Compass, HeartHandshake, Trophy, Users } from 'lucide-react';

export default function AboutUs() {
    return (
        <section id="about" className="overflow-hidden bg-white py-24">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <div className="grid items-center gap-14 lg:grid-cols-2">
                    <div>
                        <p className="text-xs font-black uppercase tracking-[0.3em] text-orange-500">
                            Born From Friendship, Built for Explorers
                        </p>

                        <h2 className="mt-4 text-4xl font-black tracking-tight text-slate-950 md:text-6xl">
                            More than a project - an award-winning travel innovation.
                        </h2>

                        <p className="mt-7 text-lg leading-8 text-slate-600">
                            ATHARAMAN was never a single-person project or a routine final-year assignment. It is the outcome of a close-knit group of travel enthusiasts who met at university, stayed together throughout uni life, and shared an unstoppable passion for exploring Sri Lanka.
                        </p>

                        <p className="mt-5 leading-8 text-slate-500">
                            As we travelled across the island together, our own journeys exposed a clear gap in Sri Lanka&apos;s tourism landscape: there was no unified, all-in-one travel guidance platform bringing together destinations, accommodations, restaurants &amp; cafes, trusted local guides, transport, and outdoor gear. Driven to solve a problem we experienced firsthand, we proposed and built ATHARAMAN.
                        </p>

                        <p className="mt-5 leading-8 text-slate-500">
                            What started as our team&apos;s shared vision went on to win awards both as a compelling business model and as an innovative technological solution. ATHARAMAN is not just a project — it is an award-winning innovation created by friends who love to explore, designed to empower every traveller discovering Sri Lanka.
                        </p>

                        <div className="mt-9 grid gap-4 sm:grid-cols-3">
                            <StoryStat
                                icon={Users}
                                title="Built by Friends"
                                text="Created by a university friend group united by a lifelong love for travel."
                            />

                            <StoryStat
                                icon={Trophy}
                                title="Award-Winning"
                                text="Recognized for both its strong business model and technological innovation."
                            />

                            <StoryStat
                                icon={Compass}
                                title="All-in-One Guidance"
                                text="Bridging Sri Lanka's travel gap with destinations and nearby local services."
                            />
                        </div>
                    </div>

                    <div className="relative min-h-[640px]">
                        <motion.div
                            initial={{ opacity: 0, x: 30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="absolute right-0 top-0 w-[82%] overflow-hidden rounded-[2.5rem] shadow-2xl"
                        >
                            <img
                                src="/images/atharaman_team_2.jpg"
                                alt="ATHARAMAN team celebrating together"
                                className="h-[430px] w-full object-cover object-center"
                            />

                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 to-transparent px-7 pb-7 pt-20 text-white">
                                <p className="text-xs font-black uppercase tracking-[0.18em] text-orange-300">
                                    The Team Behind ATHARAMAN
                                </p>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 25 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.15 }}
                            className="absolute bottom-0 left-0 w-[54%] overflow-hidden rounded-[2rem] border-[8px] border-white bg-slate-100 shadow-2xl"
                        >
                            <img
                                src="/images/atharaman_team_1.jpg"
                                alt="The university friend group behind ATHARAMAN"
                                className="aspect-[4/5] w-full object-cover object-[50%_78%]"
                            />
                        </motion.div>

                        <div className="absolute bottom-8 right-0 max-w-[290px] rounded-[1.7rem] bg-slate-950 p-6 text-white shadow-2xl">
                            <div className="flex items-center gap-2 text-orange-400">
                                <Award size={22} />
                                <HeartHandshake size={22} />
                            </div>
                            <p className="mt-4 text-lg font-black">
                                Not just a project — an award-winning innovation built by explorers.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

function StoryStat({ icon: Icon, title, text }) {
    return (
        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
            <Icon size={20} className="text-orange-500" />
            <p className="mt-3 font-black text-slate-900">{title}</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">{text}</p>
        </div>
    );
}

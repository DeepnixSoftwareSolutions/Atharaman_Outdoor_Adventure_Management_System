import { motion } from 'framer-motion';
import { BrainCircuit, Compass, GraduationCap, HeartHandshake } from 'lucide-react';

export default function AboutUs() {
    return (
        <section id="about" className="overflow-hidden bg-white py-24">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <div className="grid items-center gap-14 lg:grid-cols-2">
                    <div>
                        <p className="text-xs font-black uppercase tracking-[0.3em] text-orange-500">
                            From Undergraduate Journey to Final Research
                        </p>

                        <h2 className="mt-4 text-4xl font-black tracking-tight text-slate-950 md:text-6xl">
                            A growing idea, refined into the outcome of a final year research.
                        </h2>

                        <p className="mt-7 text-lg leading-8 text-slate-600">
                            ATHARAMAN was not created from a single sudden idea. It grew gradually throughout my undergraduate journey as I kept noticing the same challenge: planning travel around Sri Lanka often means piecing together destinations, accommodation, guides, transport and equipment from disconnected sources.
                        </p>

                        <p className="mt-5 leading-8 text-slate-500">
                            Over time, that observation evolved through software projects, academic learning, experimentation and repeated redesigns. For my final-year research, the idea became a focused engineering and machine-learning problem: how can a travel platform understand traveller preferences and context, then connect them with relevant experiences and nearby services in one coherent system?
                        </p>

                        <p className="mt-5 leading-8 text-slate-500">
                            The ATHARAMAN you see here represents that progression - a working research output combining full-stack software engineering, spatial data and spatial discovery and destination-based nearby-service browsing, shaped by the lessons, feedback and people who were part of my undergraduate journey.
                        </p>

                        <div className="mt-9 grid gap-4 sm:grid-cols-3">
                            <StoryStat
                                icon={GraduationCap}
                                title="Years in the Making"
                                text="An idea that matured throughout my undergraduate period."
                            />

                            <StoryStat
                                icon={BrainCircuit}
                                title="Research Driven"
                                text="Built around destination discovery, spatial search and useful nearby travel services."
                            />

                            <StoryStat
                                icon={Compass}
                                title="Sri Lanka Focused"
                                text="Designed around the realities of exploring destinations across Sri Lanka."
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
                                src="/images/My Photo 2.jpg"
                                alt="Part of the undergraduate journey behind ATHARAMAN"
                                className="h-[430px] w-full object-cover"
                            />

                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 to-transparent px-7 pb-7 pt-20 text-white">
                                <p className="text-xs font-black uppercase tracking-[0.18em] text-orange-300">
                                    The Journey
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
                                src="/images/My Photo.jpeg"
                                alt="ATHARAMAN researcher and developer"
                                className="aspect-[4/5] w-full object-cover"
                            />
                        </motion.div>
                        
                        <div className="absolute bottom-8 right-0 max-w-[290px] rounded-[1.7rem] bg-slate-950 p-6 text-white shadow-2xl">
                            <HeartHandshake className="text-orange-400" size={25} />
                            <p className="mt-4 text-lg font-black">Made with curiosity, persistence and a love for exploring.</p>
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

export interface ProducerService {
  id: string;
  name: string;
  price: number;
  description: string;
}

/** Digital services sold on /producer_shop. Never shipped, never sent to Printful. */
export const producerServices: ProducerService[] = [
  {
    id: "mentoring-1-hour",
    name: "1 Hour Mentoring",
    price: 60,
    description: "One hour of personalized mentoring.",
  },
  {
    id: "mentoring-3-hour",
    name: "3 Hour Mentoring",
    price: 150,
    description: "Three hours of personalized mentoring.",
  },
  {
    id: "mastering-service",
    name: "Mastering Service",
    price: 30,
    description: "Professional mastering service for your track.",
  },
  {
    id: "mix-and-master",
    name: "Mix and Master",
    price: 80,
    description: "Professional mixing and mastering service for your track.",
  },
];

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Phone, MessageCircle, Mail, MapPin, ChevronDown, Clock, Zap, CheckCircle, Award, Users, X } from 'lucide-react';
import { trpc } from '@/lib/trpc';


// Counter animation component
function Counter({ target, duration = 2000 }: { target: number; duration?: number }) {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const hasStarted = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasStarted.current) {
          hasStarted.current = true;
          setIsVisible(true);
        }
      },
      { threshold: 0.3 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    let startTime: number | null = null;
    
    const animate = (currentTime: number) => {
      if (startTime === null) startTime = currentTime;
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      setCount(Math.floor(target * progress));
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setCount(target);
      }
    };

    requestAnimationFrame(animate);
  }, [isVisible, target, duration]);

  return <div ref={ref}>{count}</div>;
}

// Partners Carousel Component
function PartnersCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  const partners = [
    { id: 1, name: 'Партнёр 1', color: 'from-blue-100 to-blue-50', textColor: 'text-blue-700' },
    { id: 2, name: 'Партнёр 2', color: 'from-green-100 to-green-50', textColor: 'text-green-700' },
    { id: 3, name: 'Партнёр 3', color: 'from-purple-100 to-purple-50', textColor: 'text-purple-700' },
    { id: 4, name: 'Партнёр 4', color: 'from-orange-100 to-orange-50', textColor: 'text-orange-700' },
    { id: 5, name: 'Партнёр 5', color: 'from-red-100 to-red-50', textColor: 'text-red-700' },
    { id: 6, name: 'Партнёр 6', color: 'from-pink-100 to-pink-50', textColor: 'text-pink-700' },
  ];

  useEffect(() => {
    if (!autoPlay) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % partners.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [autoPlay, partners.length]);

  const goToPrevious = () => {
    setAutoPlay(false);
    setCurrentIndex((prev) => (prev - 1 + partners.length) % partners.length);
  };

  const goToNext = () => {
    setAutoPlay(false);
    setCurrentIndex((prev) => (prev + 1) % partners.length);
  };

  return (
    <div className="relative w-full">
      <div className="overflow-hidden">
        <div className="flex transition-transform duration-500 ease-out" style={{
          transform: `translateX(-${currentIndex * 100}%)`
        }}>
          {partners.map((partner) => (
            <div key={partner.id} className="w-full flex-shrink-0 flex justify-center py-8">
              <div className={`w-40 h-28 bg-gradient-to-br ${partner.color} rounded-lg flex items-center justify-center ${partner.textColor} font-bold text-center px-4`}>
                {partner.name}
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={goToPrevious}
        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 bg-primary text-white rounded-full p-2 hover:bg-primary/80 transition z-10"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      <button
        onClick={goToNext}
        className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 bg-primary text-white rounded-full p-2 hover:bg-primary/80 transition z-10"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      <div className="flex justify-center gap-2 mt-6">
        {partners.map((_, idx) => (
          <button
            key={idx}
            onClick={() => {
              setAutoPlay(false);
              setCurrentIndex(idx);
            }}
            className={`w-2 h-2 rounded-full transition-all ${
              idx === currentIndex ? 'bg-primary w-8' : 'bg-gray-300'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    phone: '',
    email: '',
    description: '',
    privacy: false,
  });
  const [formStatus, setFormStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [openFAQ, setOpenFAQ] = useState<number | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const submitFormMutation = trpc.contact.submitForm.useMutation();

  // Refs для навигации
  const aboutRef = useRef<HTMLDivElement | null>(null);
  const servicesRef = useRef<HTMLDivElement | null>(null);
  const projectsRef = useRef<HTMLDivElement | null>(null);
  const contactRef = useRef<HTMLDivElement | null>(null);

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (checked: boolean) => {
    setFormData(prev => ({ ...prev, privacy: checked }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.privacy) {
      alert('Пожалуйста, согласитесь с политикой конфиденциальности');
      return;
    }
    setFormStatus('loading');
    try {
      await submitFormMutation.mutateAsync({
        name: formData.name,
        company: formData.company,
        phone: formData.phone,
        email: formData.email,
        description: formData.description,
      });
      setFormStatus('success');
      setShowSuccessModal(true);
      setFormData({ name: '', company: '', phone: '', email: '', description: '', privacy: false });
      setTimeout(() => setFormStatus('idle'), 5000);
    } catch (error) {
      console.error('Form submission error:', error);
      setFormStatus('error');
      setTimeout(() => setFormStatus('idle'), 3000);
    }
  };

  const scrollToSection = (ref: React.RefObject<HTMLDivElement | null>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const services = [
    { title: 'Проектирование', description: 'Разработка технических решений под ваши задачи', icon: 'blueprint' },
    { title: 'Поставка оборудования', description: 'Поставка оборудования от ведущих производителей', icon: 'package' },
    { title: 'Монтаж и установка', description: 'Профессиональный монтаж и установка оборудования', icon: 'wrench' },
    { title: 'Пусконаладка', description: 'Тестирование и сдача объекта в работу', icon: 'settings' },
    { title: 'Техническое обслуживание', description: 'Гарантийное и постгарантийное обслуживание', icon: 'tools' },
  ];

  const advantages = [
    { title: 'Быстрые сроки', description: 'Выполняем проекты в сжатые сроки без потери качества', icon: Clock },
    { title: 'Оптимальные цены', description: 'Конкурентные цены благодаря прямым контактам с производителями', icon: Zap },
    { title: 'Полный цикл', description: 'От проектирования до пусконаладки — все под одной крышей', icon: CheckCircle },
    { title: 'Опыт и надежность', description: 'Работаем с крупнейшими застройщиками и учреждениями России', icon: Award },
    { title: 'Квалифицированная команда', description: 'Специалисты с многолетним опытом в медицинском оборудовании', icon: Users },
  ];

  const stages = [
    { number: '1', title: 'Заявка', description: 'Получение и анализ вашей заявки' },
    { number: '2', title: 'Проект', description: 'Разработка технического решения' },
    { number: '3', title: 'Поставка и монтаж', description: 'Доставка и установка оборудования' },
    { number: '4', title: 'Пусконаладка', description: 'Тестирование и сдача объекта' },
  ];

  const projects = [
    {
      title: 'Клиника «Здоровье»',
      category: 'Частная клиника',
      before: '/project-clinic-before.jpg',
      after: '/project-clinic-after.jpg',
      description: 'Полная комплектация кабинетов диагностики и лечения',
      result: 'Сроки: 3 месяца | Бюджет оптимизирован на 15%'
    },
    {
      title: 'Региональная больница',
      category: 'Государственное учреждение',
      before: '/project-clinic-before.jpg',
      after: '/project-hospital-lab.jpg',
      description: 'Оснащение лабораторного комплекса современным оборудованием',
      result: 'Сроки: 4 месяца | Полный цикл работ'
    },
    {
      title: 'Учебный центр',
      category: 'Образовательное учреждение',
      before: '/project-clinic-before.jpg',
      after: '/project-education-center.jpg',
      description: 'Оборудование для учебных лабораторий и тренировочных центров',
      result: 'Сроки: 2 месяца | Интерактивные системы'
    },
    {
      title: 'Административный центр',
      category: 'Государственное учреждение',
      before: '/project-clinic-before.jpg',
      after: '/project-admin-office.jpg',
      description: 'IT-инфраструктура и сетевое оборудование',
      result: 'Сроки: 6 недель | Полная готовность'
    },
  ];

  const testimonials = [
    {
      text: 'Профессиональный подход, точное соблюдение сроков и отличное качество работ. Рекомендуем!',
      author: 'Иван Петров',
      position: 'Директор клиники «Здоровье»'
    },
    {
      text: 'Мега-Сервис-Групп помогла нам реализовать сложный проект в кратчайшие сроки. Спасибо за профессионализм!',
      author: 'Мария Сидорова',
      position: 'Руководитель закупок, Региональная больница'
    },
    {
      text: 'Отличное соотношение цены и качества. Команда очень внимательна к деталям и пожеланиям клиента.',
      author: 'Алексей Иванов',
      position: 'Начальник отдела, Учебный центр'
    },
  ];

  const faqs = [
    {
      question: 'Какие сроки выполнения проектов?',
      answer: 'Сроки зависят от сложности и масштаба проекта. Типичный проект занимает 2-4 месяца. Для срочных заказов мы предлагаем ускоренные сроки.'
    },
    {
      question: 'Какие гарантии вы предоставляете?',
      answer: 'Мы предоставляем гарантию на оборудование в соответствии с условиями производителя (обычно 12-24 месяца) и гарантию на выполненные работы (12 месяцев).'
    },
    {
      question: 'Какие документы необходимы для заказа?',
      answer: 'Для начала работ нужны: техническое задание, план помещений, информация о бюджете. Мы поможем подготовить необходимую документацию.'
    },
    {
      question: 'Работаете ли вы с малыми бюджетами?',
      answer: 'Да, мы работаем с проектами любого масштаба. Предлагаем гибкие решения и помогаем оптимизировать бюджет без потери качества.'
    },
  ];


  const renderServiceIcon = (iconName: string) => {
    const iconMap: Record<string, React.ReactNode> = {
      blueprint: (
        <svg className="w-12 h-12 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      package: (
        <svg className="w-12 h-12 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375" />
        </svg>
      ),
      wrench: (
        <svg className="w-12 h-12 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25H4.5a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5H4.5A2.25 2.25 0 002.25 6.75m19.5 0v-1.5a2.25 2.25 0 00-2.25-2.25H4.5a2.25 2.25 0 00-2.25 2.25v1.5m19.5 0h-15m0 0H9m0 0a2.25 2.25 0 00-2.25 2.25v6.75" />
        </svg>
      ),
      settings: (
        <svg className="w-12 h-12 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.592c.55 0 1.02.398 1.11.94a6.737 6.737 0 006.472 5.516c.55.09 1.107.682 1.107 1.237v2.494c0 .559-.46 1.212-1.021 1.313a6.73 6.73 0 01-6.472 5.514c-.55.09-1.02.398-1.11.94v2.594c0 .55-.398 1.02-.94 1.11h-2.592a1.104 1.104 0 01-1.11-.94 6.743 6.743 0 01-6.472-5.515c-.55-.09-1.107-.682-1.107-1.237V9.905c0-.559.46-1.212 1.021-1.313a6.743 6.743 0 016.472-5.514c.55-.09 1.02-.398 1.11-.94V3.94z" />
        </svg>
      ),
      tools: (
        <svg className="w-12 h-12 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.5-.684.697-1.635.217-2.620l-.384-.643a2.665 2.665 0 10-3.773 3.773l.643.384c.985.48 1.936.283 2.620-.216zm6.44-7.174l-3.534 3.534m0 0L9.172 9.172m9.534 9.534L9.172 9.172m0 0l3.534-3.534m0 0l5.877-5.877a2.652 2.652 0 13-3.75 3.75l-5.877 5.877" />
        </svg>
      ),
    };
    return iconMap[iconName] || null;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-border shadow-sm">
        <div className="container flex items-center justify-between h-16 md:h-20">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Мега-Сервис-Групп" className="h-12 md:h-14 w-auto" />
            <div className="hidden sm:block">
              <h1 className="text-sm md:text-base font-bold text-primary">Мега-Сервис-Групп</h1>
              <p className="text-xs text-muted-foreground">Комплексные поставки оборудования</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 md:gap-3">
            <a href="tel:+79991234567" className="flex items-center gap-2 px-2 md:px-3 py-2 text-xs md:text-sm font-medium text-primary hover:bg-muted rounded-lg transition-colors">
              <Phone className="w-4 h-4" />
              <span className="hidden sm:inline">+7 (999) 123-45-67</span>
            </a>
            <a href="https://wa.me/79991234567" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-2 md:px-3 py-2 text-xs md:text-sm font-medium bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors">
              <MessageCircle className="w-4 h-4" />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>
            <button onClick={() => scrollToSection(contactRef)} className="px-3 md:px-4 py-2 bg-primary text-primary-foreground font-semibold rounded-lg hover:opacity-90 transition-opacity text-xs md:text-sm">
              Заявка
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative h-screen min-h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src="/hero-medical-equipment.jpg" alt="Медицинское оборудование" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/40"></div>
        </div>
        
        <div className="container relative z-10 text-center text-white">
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-light mb-6 leading-tight">
            Комплексные поставки оборудования под ключ по всей России
          </h1>
          <p className="text-base md:text-lg mb-8 max-w-2xl mx-auto opacity-95">
            Проектирование, поставка, монтаж и пусконаладка — от государственной клиники до частного центра
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button onClick={() => scrollToSection(contactRef)} className="px-6 md:px-8 py-3 md:py-4 bg-primary text-primary-foreground font-bold rounded-lg hover:opacity-90 transition-opacity text-base md:text-lg">
              Оставить заявку
            </button>
            <button onClick={() => scrollToSection(projectsRef)} className="px-6 md:px-8 py-3 md:py-4 bg-white text-primary font-bold rounded-lg hover:bg-gray-100 transition-colors text-base md:text-lg">
              Посмотреть проекты
            </button>
          </div>
        </div>
      </section>

      {/* About Company */}
      <section ref={aboutRef} className="section-padding bg-white">
        <div className="container">
          <h2 className="section-title">О компании</h2>
          <div className="max-w-3xl mx-auto space-y-6 text-base md:text-lg text-foreground/80 leading-relaxed">
            <p>
              <strong>Мега-Сервис-Групп</strong> — комплексный поставщик медицинского, образовательного и административного оборудования. Мы работаем по всей России: от проектирования до сдачи объекта «под ключ». Гарантируем оптимальные цены и соблюдение сроков даже для срочных проектов.
            </p>
            <p>
              Наша компания специализируется на полном цикле работ: техническое проектирование, подбор оборудования, поставка, профессиональный монтаж, пусконаладка и техническое обслуживание. Мы работаем с государственными учреждениями, крупными застройщиками и частными организациями.
            </p>
            <p>
              Наш опыт — более 15 лет на рынке. Мы реализовали более 500 проектов в различных регионах России. Каждый проект для нас — это возможность доказать свою компетентность и надежность.
            </p>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-20 bg-gradient-to-r from-primary/5 to-primary/10">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-5xl md:text-6xl font-bold text-primary mb-2"><Counter target={2010} duration={2000} /></div>
              <p className="text-foreground font-medium">Год основания</p>
              <p className="text-sm text-muted-foreground">14 лет опыта</p>
            </div>
            <div className="text-center">
              <div className="text-5xl md:text-6xl font-bold text-primary mb-2 flex justify-center items-baseline"><Counter target={45} duration={2000} /><span className="ml-1">+</span></div>
              <p className="text-foreground font-medium">Специалистов</p>
              <p className="text-sm text-muted-foreground">в команде</p>
            </div>
            <div className="text-center">
              <div className="text-5xl md:text-6xl font-bold text-primary mb-2 flex justify-center items-baseline"><Counter target={500} duration={2000} /><span className="ml-1">+</span></div>
              <p className="text-foreground font-medium">Проектов</p>
              <p className="text-sm text-muted-foreground">выполнено</p>
            </div>
            <div className="text-center">
              <div className="text-5xl md:text-6xl font-bold text-primary mb-2 flex justify-center items-baseline"><Counter target={98} duration={2000} /><span className="ml-1">%</span></div>
              <p className="text-foreground font-medium">Клиентов</p>
              <p className="text-sm text-muted-foreground">довольны</p>
            </div>
          </div>
        </div>
      </section>

      {/* Partners Section */}
      <section className="py-16 bg-background border-t border-border">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-center text-xl font-semibold text-muted-foreground mb-12">
            Нам доверяют ведущие организации
          </h2>
          <PartnersCarousel />
        </div>
      </section>

      {/* Services */}
      <section ref={servicesRef} className="section-padding bg-muted/30">
        <div className="container">
          <h2 className="section-title">Наши услуги</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {services.map((service, idx) => (
              <Card key={idx} className="p-6 card-hover">
                <div className="mb-4 flex justify-center">{renderServiceIcon(service.icon)}</div>
                <h3 className="text-lg md:text-xl font-bold mb-3 text-primary">{service.title}</h3>
                <p className="text-sm md:text-base text-foreground/70">{service.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Advantages */}
      <section className="section-padding bg-white">
        <div className="container">
          <h2 className="section-title">Почему выбирают нас</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {advantages.map((adv, idx) => {
              const Icon = adv.icon;
              return (
                <Card key={idx} className="p-6 text-center card-hover">
                  <div className="flex justify-center mb-4">
                    <Icon className="w-12 h-12 text-accent" />
                  </div>
                  <h3 className="text-base md:text-lg font-bold mb-2 text-primary">{adv.title}</h3>
                  <p className="text-xs md:text-sm text-foreground/70">{adv.description}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Collaboration Stages */}
      <section className="section-padding bg-muted/30">
        <div className="container">
          <h2 className="section-title">Этапы сотрудничества</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 md:gap-4">
            {stages.map((stage, idx) => (
              <div key={idx} className="relative">
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-2xl font-bold mb-4">
                    {stage.number}
                  </div>
                  <h3 className="text-base md:text-lg font-bold text-center mb-2">{stage.title}</h3>
                  <p className="text-xs md:text-sm text-foreground/70 text-center">{stage.description}</p>
                </div>
                {idx < stages.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-[calc(50%+2rem)] w-[calc(100%-4rem)] h-1 bg-border"></div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Projects */}
      <section ref={projectsRef} className="section-padding bg-white">
        <div className="container">
          <h2 className="section-title">Реализованные проекты</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {projects.map((project, idx) => (
              <Card key={idx} className="overflow-hidden card-hover">
                <div className="grid grid-cols-2 gap-0 h-48 md:h-56">
                  <img src={project.before} alt={`${project.title} - До`} className="w-full h-full object-cover" />
                  <img src={project.after} alt={`${project.title} - После`} className="w-full h-full object-cover" />
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg md:text-xl font-bold text-primary">{project.title}</h3>
                  </div>
                  <p className="text-xs md:text-sm text-accent font-semibold mb-3">{project.category}</p>
                  <p className="text-sm md:text-base text-foreground/70 mb-4">{project.description}</p>
                  <p className="text-xs md:text-sm text-muted-foreground font-medium">{project.result}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section-padding bg-muted/30">
        <div className="container">
          <h2 className="section-title">Отзывы клиентов</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, idx) => (
              <Card key={idx} className="p-8 card-hover flex flex-col">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="text-yellow-400">★</span>
                  ))}
                </div>
                <p className="text-sm md:text-base text-foreground/80 mb-6 flex-grow italic">«{testimonial.text}»</p>
                <div>
                  <p className="font-bold text-primary text-sm md:text-base">{testimonial.author}</p>
                  <p className="text-xs md:text-sm text-muted-foreground">{testimonial.position}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form */}
      <section ref={contactRef} className="section-padding bg-white">
        <div className="container max-w-2xl">
          <h2 className="section-title">Оставить заявку</h2>
          <Card className="p-8 md:p-12">
            <form onSubmit={handleFormSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold mb-2 text-foreground">Имя *</label>
                  <Input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleFormChange}
                    placeholder="Ваше имя"
                    required
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2 text-foreground">Компания *</label>
                  <Input
                    type="text"
                    name="company"
                    value={formData.company}
                    onChange={handleFormChange}
                    placeholder="Название компании"
                    required
                    className="w-full"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold mb-2 text-foreground">Телефон *</label>
                  <Input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleFormChange}
                    placeholder="+7 (999) 123-45-67"
                    required
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2 text-foreground">Email</label>
                  <Input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleFormChange}
                    placeholder="your@email.com"
                    className="w-full"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-2 text-foreground">Описание проекта *</label>
                <Textarea
                  name="description"
                  value={formData.description}
                  onChange={handleFormChange}
                  placeholder="Расскажите о вашем проекте, требованиях и сроках"
                  required
                  rows={5}
                  className="w-full"
                />
              </div>
              
              <div className="flex items-start gap-3">
                <Checkbox
                  checked={formData.privacy}
                  onCheckedChange={handleCheckboxChange}
                  id="privacy"
                />
                <label htmlFor="privacy" className="text-xs md:text-sm text-foreground/70">
                  Я согласен с политикой конфиденциальности и обработкой моих данных
                </label>
              </div>
              
              <button
                type="submit"
                disabled={formStatus === 'loading'}
                className="w-full px-6 py-3 bg-primary text-primary-foreground font-bold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {formStatus === 'loading' ? 'Отправка...' : 'Отправить заявку'}
              </button>
              
              {formStatus === 'success' && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
                  ✓ Спасибо! Ваша заявка отправлена. Мы свяжемся с вами в ближайшее время.
                </div>
              )}
              {formStatus === 'error' && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  ✗ Ошибка при отправке. Пожалуйста, попробуйте еще раз.
                </div>
              )}
            </form>
          </Card>
        </div>
      </section>

      {/* FAQ */}
      <section className="section-padding bg-muted/30">
        <div className="container max-w-2xl">
          <h2 className="section-title">Часто задаваемые вопросы</h2>
          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <Card key={idx} className="overflow-hidden">
                <button
                  onClick={() => setOpenFAQ(openFAQ === idx ? null : idx)}
                  className="w-full p-6 flex items-center justify-between hover:bg-muted/50 transition-colors"
                >
                  <h3 className="text-base md:text-lg font-bold text-primary text-left">{faq.question}</h3>
                  <ChevronDown className={`w-5 h-5 text-primary transition-transform ${openFAQ === idx ? 'rotate-180' : ''}`} />
                </button>
                {openFAQ === idx && (
                  <div className="px-6 pb-6 border-t border-border text-xs md:text-base text-foreground/70">
                    {faq.answer}
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary text-primary-foreground py-12 md:py-16">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-bold text-base md:text-lg mb-4">Контакты</h4>
              <div className="space-y-3 text-xs md:text-sm opacity-90">
                <a href="tel:+79991234567" className="flex items-center gap-2 hover:opacity-100">
                  <Phone className="w-4 h-4" />
                  +7 (999) 123-45-67
                </a>
                <a href="mailto:info@mega-service.ru" className="flex items-center gap-2 hover:opacity-100">
                  <Mail className="w-4 h-4" />
                  info@mega-service.ru
                </a>
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 mt-1 flex-shrink-0" />
                  <span>Москва, Россия</span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-bold text-base md:text-lg mb-4">Компания</h4>
              <ul className="space-y-2 text-xs md:text-sm opacity-90">
                <li><button onClick={() => scrollToSection(aboutRef)} className="hover:opacity-100 text-left">О нас</button></li>
                <li><button onClick={() => scrollToSection(servicesRef)} className="hover:opacity-100 text-left">Услуги</button></li>
                <li><button onClick={() => scrollToSection(projectsRef)} className="hover:opacity-100 text-left">Проекты</button></li>
                <li><button onClick={() => scrollToSection(contactRef)} className="hover:opacity-100 text-left">Контакты</button></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold text-base md:text-lg mb-4">Документы</h4>
              <ul className="space-y-2 text-xs md:text-sm opacity-90">
                <li><a href="#" className="hover:opacity-100">Политика конфиденциальности</a></li>
                <li><a href="#" className="hover:opacity-100">Условия использования</a></li>
                <li><a href="#" className="hover:opacity-100">Лицензии и сертификаты</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold text-base md:text-lg mb-4">Реквизиты</h4>
              <div className="text-xs md:text-sm opacity-90 space-y-2">
                <p>ООО «Мега-Сервис-Групп»</p>
                <p>ИНН: 7712345678</p>
                <p>ОГРН: 1177746123456</p>
              </div>
            </div>
          </div>
          
          <div className="border-t border-primary-foreground/20 pt-8 text-center text-xs md:text-sm opacity-80">
            <p>&copy; 2024 Мега-Сервис-Групп. Все права защищены.</p>
          </div>
        </div>
      </footer>

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-md p-8 md:p-12 relative animate-in fade-in zoom-in-95 duration-300">
            <button
              onClick={() => setShowSuccessModal(false)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
            
            <div className="text-center">
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
              </div>
              
              <h2 className="text-2xl md:text-3xl font-bold text-primary mb-4">Спасибо!</h2>
              
              <p className="text-base md:text-lg text-foreground/80 mb-6">
                Ваша заявка успешно отправлена. Наша команда свяжется с вами в течение 24 часов.
              </p>
              
              <p className="text-sm text-muted-foreground mb-8">
                Мы готовы помочь вам с вашим проектом!
              </p>
              
              <button
                onClick={() => setShowSuccessModal(false)}
                className="w-full px-6 py-3 bg-primary text-primary-foreground font-bold rounded-lg hover:opacity-90 transition-opacity"
              >
                Закрыть
              </button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

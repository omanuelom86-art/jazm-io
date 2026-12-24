import React from 'react';

const Page_panel_s_per_administrador: React.FC = () => {
    return (
        <div className="w-full">
            

<section className="pt-24 px-6 md:px-12 pb-12 w-full max-w-7xl mx-auto">
<div className="mb-10">
<h2 className="text-3xl font-extrabold text-on-surface tracking-tight mb-2">Panel Maestro de Control</h2>
<p className="text-on-surface-variant text-sm">Monitoreo global de infraestructura, finanzas y soporte.</p>
</div>
<div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-8">
<div className="md:col-span-8 bg-surface-container-low rounded-3xl p-8 relative overflow-hidden flex flex-col justify-between group">
<div className="relative z-10">
<div className="flex justify-between items-start mb-6">
<div>
<p className="text-xs font-bold uppercase tracking-widest text-primary mb-1">Consumo Global de IA</p>
<h3 className="text-4xl font-black text-on-surface">14.2M <span className="text-lg font-medium text-on-surface-variant">tokens</span></h3>
</div>
<span className="bg-secondary-container text-on-secondary-container px-3 py-1 rounded-full text-[10px] font-bold">+12% vs ayer</span>
</div>
<div className="flex items-end gap-2 h-32 mb-4">
<div className="flex-1 bg-primary/10 rounded-t-lg h-[40%] group-hover:h-[50%] transition-all duration-500"></div>
<div className="flex-1 bg-primary/20 rounded-t-lg h-[60%] group-hover:h-[75%] transition-all duration-500"></div>
<div className="flex-1 bg-primary/10 rounded-t-lg h-[45%] group-hover:h-[55%] transition-all duration-500"></div>
<div className="flex-1 bg-primary/40 rounded-t-lg h-[80%] group-hover:h-[90%] transition-all duration-500"></div>
<div className="flex-1 bg-primary/20 rounded-t-lg h-[55%] group-hover:h-[65%] transition-all duration-500"></div>
<div className="flex-1 bg-primary/60 rounded-t-lg h-[95%] group-hover:h-[100%] transition-all duration-500"></div>
<div className="flex-1 bg-primary/30 rounded-t-lg h-[70%] group-hover:h-[80%] transition-all duration-500"></div>
</div>
</div>
<div className="flex gap-4">
<div className="flex-1 p-4 bg-surface-container-highest/50 rounded-2xl">
<p className="text-[10px] font-bold text-on-surface-variant mb-1">COSTO ESTIMADO</p>
<p className="text-xl font-bold">$2,410.50</p>
</div>
<div className="flex-1 p-4 bg-surface-container-highest/50 rounded-2xl">
<p className="text-[10px] font-bold text-on-surface-variant mb-1">TIEMPO RESPUESTA</p>
<p className="text-xl font-bold">142ms</p>
</div>
</div>
</div>
<div className="md:col-span-4 grid grid-rows-2 gap-6">
<div className="bg-gradient-to-br from-primary to-primary-container rounded-3xl p-6 text-white flex flex-col justify-between shadow-xl shadow-primary/20">
<div>
<p className="text-xs font-bold opacity-80 uppercase tracking-tighter">Ingresos Mensuales</p>
<h3 className="text-3xl font-black mt-1">$48,290.00</h3>
</div>
<div className="flex items-center gap-2 text-xs">
<span className="material-symbols-outlined text-sm">trending_up</span>
<span>Meta alcanzada al 92%</span>
</div>
</div>
<div className="bg-surface-container-lowest rounded-3xl p-6 shadow-sm flex flex-col justify-between border border-transparent">
<div className="flex justify-between">
<p className="text-xs font-bold text-on-surface-variant uppercase tracking-tighter">Gastos Operativos</p>
<span className="material-symbols-outlined text-error text-xl">warning</span>
</div>
<h3 className="text-3xl font-black text-on-surface">$12,140.00</h3>
<p className="text-[10px] text-error font-medium">AWS &amp; OpenAI excedieron el límite (+4%)</p>
</div>
</div>
</div>
<div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
<div className="lg:col-span-7">
<div className="flex justify-between items-center mb-6">
<h3 className="text-xl font-bold">Empresas Activas</h3>
<button type="button" className="text-primary text-sm font-bold flex items-center gap-1 hover:underline">Ver todas <span className="material-symbols-outlined text-sm">arrow_forward</span></button>
</div>
<div className="space-y-3">
<div className="bg-surface-container-lowest rounded-2xl p-4 flex items-center gap-4 group hover:bg-surface-container transition-colors">
<div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center overflow-hidden">
<img className="w-full h-full object-cover" data-alt="minimalist corporate tech logo with geometric shapes and blue color palette" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBsIcSSJX4I78X83GA-T52rhu_JsPsK--9HzZ8yHlmC_pqaDgVxCdLTISQEPX_5zJeV3m4DyyG185QwZtnrTlGgkt3oi0ImRdnTEuH_C3zv9gYSAy6hnEsRV2973J9CWxZSZQr5y2DE4TINyQb0dC0nmMQthY50_FmK5lExluP-QeX6nNT1Ys2Ws7VPQHqhfOv8RBrg_eVqfF9GrLEqgC7l6tTYaP9XVM-6jsbP1SuQCPg_XitJo5IKgWRyYh7MNwN3DVL2JuKsIeFn"/>
</div>
<div className="flex-1">
<p className="text-sm font-bold">TechNova Solutions</p>
<p className="text-[10px] text-on-surface-variant uppercase">SaaS Enterprise • 42 Usuarios</p>
</div>
<div className="text-right">
<p className="text-xs font-bold text-secondary">ACTIVA</p>
<p className="text-[10px] text-on-surface-variant">Corte: 15 Oct</p>
</div>
<button type="button" className="w-10 h-10 rounded-full flex items-center justify-center bg-surface-container-high group-hover:bg-primary group-hover:text-white transition-all">
<span className="material-symbols-outlined text-sm">login</span>
</button>
</div>
<div className="bg-surface-container-lowest rounded-2xl p-4 flex items-center gap-4 group hover:bg-surface-container transition-colors">
<div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center overflow-hidden">
<img className="w-full h-full object-cover" data-alt="luxury real estate branding logo featuring elegant serif typography and gold accents" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCXVtj6B3EcG_6zOa3Qk52Ctd2SIaILea-gFcRkdYFBD-Nnosf6fFnxnvvOM_j9Xy1yHzVy-p42GSEqbpC92FQ0TCMgziQmqO3GHufNo5bjSotCeuxg9Btc67RVCeUdZ7HNHzMp6gws8zdVDzJdgijp5ZJgTV9lko37GNC87wMxs-WowagwW6_r56K0eZVFKsA48tLEuSs9O_QczkefiRtrK0v7xu-wF66NSDKCkWRc32EG7Zwex9WG1tYL_4y4swTMCwYLxOXyOFOZ"/>
</div>
<div className="flex-1">
<p className="text-sm font-bold">Artemis Real Estate</p>
<p className="text-[10px] text-on-surface-variant uppercase">Professional • 12 Usuarios</p>
</div>
<div className="text-right">
<p className="text-xs font-bold text-secondary">ACTIVA</p>
<p className="text-[10px] text-on-surface-variant">Corte: 02 Nov</p>
</div>
<button type="button" className="w-10 h-10 rounded-full flex items-center justify-center bg-surface-container-high group-hover:bg-primary group-hover:text-white transition-all">
<span className="material-symbols-outlined text-sm">login</span>
</button>
</div>
<div className="bg-surface-container-lowest rounded-2xl p-4 flex items-center gap-4 group hover:bg-surface-container transition-colors">
<div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center overflow-hidden">
<img className="w-full h-full object-cover" data-alt="modern medical clinic logo with abstract cross symbol and calming teal colors" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBDutoPwKt96_7-pkhkzvQWBqxFVIksA1j2pTyzHrURV4eCZZQQEe23wDZSoVc02CJScqTDpNdczWiGJ47wWUWpW-k2GrgvVOjntCFJKV3j_iXfAW94_n0zZegMIfJx57bG8EtXGI_zOLPN2PnMeiNWqV-RcVf6BMF_8XD4BZ4vZfpKC9KhTDjXkkPw8uDEpsA50MKZna2IKrJ6mnJ7cpaMdY66NwiVmrfW4ZAGGu_wT9oGO8wa5Zmbn0YpxaGvg6yHcKvAMf2JcBOj"/>
</div>
<div className="flex-1">
<p className="text-sm font-bold">Global Health Inc.</p>
<p className="text-[10px] text-on-surface-variant uppercase">Custom Plan • 150 Usuarios</p>
</div>
<div className="text-right">
<p className="text-xs font-bold text-error">RETRASO PAGO</p>
<p className="text-[10px] text-on-surface-variant">Vencido: 28 Sep</p>
</div>
<button type="button" className="w-10 h-10 rounded-full flex items-center justify-center bg-surface-container-high group-hover:bg-primary group-hover:text-white transition-all">
<span className="material-symbols-outlined text-sm">login</span>
</button>
</div>
</div>
</div>
<div className="lg:col-span-5">
<div className="bg-surface-container rounded-3xl p-6 h-full border border-transparent">
<div className="flex items-center gap-3 mb-6">
<div className="w-10 h-10 rounded-full bg-tertiary/10 text-tertiary flex items-center justify-center">
<span className="material-symbols-outlined">support_agent</span>
</div>
<h3 className="text-lg font-bold">Soporte Técnico</h3>
</div>
<div className="space-y-4">
<div className="bg-surface-container-lowest p-4 rounded-2xl border-l-4 border-primary">
<div className="flex justify-between items-start mb-2">
<span className="text-[10px] font-bold px-2 py-0.5 bg-primary/10 text-primary rounded">ALTA PRIORIDAD</span>
<span className="text-[10px] text-on-surface-variant">Hace 15m</span>
</div>
<p className="text-xs font-bold mb-1">Fallo en API de WhatsApp</p>
<p className="text-[10px] text-on-surface-variant">Cliente: TechNova. Los mensajes no se están entregando...</p>
</div>
<div className="bg-surface-container-lowest p-4 rounded-2xl border-l-4 border-slate-300">
<div className="flex justify-between items-start mb-2">
<span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-slate-600 rounded">CONSULTA</span>
<span className="text-[10px] text-on-surface-variant">Hace 2h</span>
</div>
<p className="text-xs font-bold mb-1">Duda Facturación</p>
<p className="text-[10px] text-on-surface-variant">Cliente: Artemis. Solicitan cambio de tarjeta...</p>
</div>
<div className="bg-surface-container-lowest p-4 rounded-2xl border-l-4 border-slate-300">
<div className="flex justify-between items-start mb-2">
<span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-slate-600 rounded">TÉCNICO</span>
<span className="text-[10px] text-on-surface-variant">Hace 4h</span>
</div>
<p className="text-xs font-bold mb-1">Error Login Agente IA</p>
<p className="text-[10px] text-on-surface-variant">Cliente: Global Health. Reajuste de permisos...</p>
</div>
<button type="button" className="w-full py-3 bg-on-surface text-surface rounded-2xl text-xs font-bold mt-4 hover:opacity-90 transition-opacity">Ver Centro de Tickets</button>
</div>
</div>
</div>
</div>
</section>
<button aria-label="Agregar" type="button" className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-primary text-white rounded-full shadow-2xl flex items-center justify-center z-50">
<span className="material-symbols-outlined">add</span>
</button>
<nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-50/80 backdrop-blur-xl px-6 py-3 flex justify-around items-center z-50 border-t border-transparent">
<button type="button" className="flex flex-col items-center gap-1 text-slate-500" >
<span className="material-symbols-outlined">dashboard</span>
<span className="text-[10px] font-medium">Control</span>
</button>
<button type="button" className="flex flex-col items-center gap-1 text-slate-500" >
<span className="material-symbols-outlined">groups</span>
<span className="text-[10px] font-medium">CRM</span>
</button>
<button type="button" className="flex flex-col items-center gap-1 text-sky-700 font-bold" >
<span className="material-symbols-outlined">admin_panel_settings</span>
<span className="text-[10px] font-medium">Admin</span>
</button>
<button type="button" className="flex flex-col items-center gap-1 text-slate-500" >
<span className="material-symbols-outlined">person</span>
<span className="text-[10px] font-medium">Perfil</span>
</button>
</nav>

        </div>
    );
};

export default Page_panel_s_per_administrador;



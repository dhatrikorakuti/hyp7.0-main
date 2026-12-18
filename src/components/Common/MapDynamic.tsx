import React, { Suspense, lazy } from 'react';

const MapReal = lazy(() => import('./MapReal'));

const MapDynamic = (props: any) => (
    <Suspense fallback={
        <div className="bg-[#0f172a] flex items-center justify-center w-full h-full rounded-2xl border border-white/5" style={{ minHeight: '180px' }}>
            <div className="flex flex-col items-center gap-4">
                <div className="w-10 h-10 border-[3px] border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin shadow-[0_0_20px_rgba(16,185,129,0.2)]"></div>
                <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] text-center">
                    Linking Neural Mesh...
                </span>
            </div>
        </div>
    }>
        <MapReal {...props} />
    </Suspense>
);

export default MapDynamic;

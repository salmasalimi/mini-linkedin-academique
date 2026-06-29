import React from 'react';
import { Phone, PhoneOff, User } from 'lucide-react';
import { BACKEND_URL } from '../api';

const AudioCallOverlay = ({ callState, otherUser, onAccept, onHangUp }) => {
    if (callState === 'IDLE') return null;

    const resolveMediaUrl = (url) => {
        if (!url) return '';
        if (url.startsWith('http')) return url;
        return `${BACKEND_URL}${url.startsWith('/') ? '' : '/'}${url}`;
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm transition-all duration-300 animate-in fade-in">
            <div className="w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-2xl shadow-black/30">
                <div className="flex flex-col items-center p-12 text-center">
                    <div className="relative mb-6">
                        <div className={`absolute -inset-4 rounded-full bg-blue-100 opacity-20 ${callState === 'RINGING' || callState === 'INCOMING' ? 'animate-ping' : ''}`}></div>
                        <div className={`absolute -inset-8 rounded-full bg-blue-50 opacity-10 ${callState === 'RINGING' || callState === 'INCOMING' ? 'animate-ping [animation-delay:0.5s]' : ''}`}></div>
                        <div className="relative h-28 w-28 overflow-hidden rounded-full border-4 border-white bg-gray-100 shadow-lg">
                            {otherUser?.photoProfil ? (
                                <img src={resolveMediaUrl(otherUser.photoProfil)} alt={otherUser.prenom} className="h-full w-full object-cover" />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center bg-blue-600 text-3xl font-bold text-white">
                                    {otherUser?.prenom?.charAt(0)}{otherUser?.nom?.charAt(0)}
                                </div>
                            )}
                        </div>
                    </div>

                    <h3 className="mb-1 text-2xl font-bold text-gray-900">{otherUser?.prenom} {otherUser?.nom}</h3>
                    <p className="font-medium text-blue-600 animate-pulse">
                        {callState === 'RINGING' && 'Appel en cours...'}
                        {callState === 'INCOMING' && 'Appel entrant...'}
                        {callState === 'CONNECTED' && 'En appel'}
                    </p>

                    <div className="mt-12 flex items-center gap-10">
                        {callState === 'INCOMING' ? (
                            <>
                                <button
                                    onClick={onHangUp}
                                    className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-500 text-white shadow-lg shadow-rose-200 transition hover:bg-rose-600 active:scale-95"
                                >
                                    <PhoneOff className="h-7 w-7" />
                                </button>
                                <button
                                    onClick={onAccept}
                                    className="flex h-16 w-16 items-center justify-center rounded-full bg-green-500 text-white shadow-lg shadow-green-200 transition hover:bg-green-600 active:scale-95"
                                >
                                    <Phone className="h-7 w-7" />
                                </button>
                            </>
                        ) : (
                            <button
                                onClick={onHangUp}
                                className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-500 text-white shadow-lg shadow-rose-200 transition hover:bg-rose-600 active:scale-95"
                            >
                                <PhoneOff className="h-7 w-7" />
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AudioCallOverlay;

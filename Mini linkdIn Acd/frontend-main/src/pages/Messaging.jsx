import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api, { BACKEND_URL } from '../api';
import Navbar from '../components/Navbar';
import { Edit, MoreVertical, Paperclip, Phone, Search, Send, Smile, Trash2 } from 'lucide-react';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';
import AudioCallOverlay from '../components/AudioCallOverlay';

const QUICK_EMOJIS = ['🙂', '👍', '🎓', '👏', '📚', '🚀'];

const Messaging = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentUser, setCurrentUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [contacts, setContacts] = useState([]);
  const [showContactPicker, setShowContactPicker] = useState(false);
  const [showEmojiPanel, setShowEmojiPanel] = useState(false);
  const [showOptionsDropdown, setShowOptionsDropdown] = useState(false);
  const [pendingAttachment, setPendingAttachment] = useState(null);
  const [sending, setSending] = useState(false);
  const [callInfo, setCallInfo] = useState('');
  const [stompClient, setStompClient] = useState(null);
  const [typingUsers, setTypingUsers] = useState({}); // { userId: timeoutId }
  const [otherIsTyping, setOtherIsTyping] = useState(false);

  // Call States: 'IDLE', 'RINGING' (outgoing), 'INCOMING' (incoming), 'CONNECTED'
  const [callState, setCallState] = useState('IDLE');
  const [activeCallOther, setActiveCallOther] = useState(null);

  const pcRef = useRef(null);
  const localStreamRef = useRef(null);
  const messagesEndRef = useRef(null);
  const searchInputRef = useRef(null);
  const attachmentInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const backendOrigin = BACKEND_URL;
  console.log("Messaging component initialized. backendOrigin:", backendOrigin);
  const currentUserId = currentUser?.id || currentUser?.idUtilisateur;

  const resolveMediaUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
    const normalized = String(url).replace(/\\/g, '/');
    if (normalized.startsWith('/uploads/')) return `${backendOrigin}${normalized}`;
    if (normalized.startsWith('uploads/')) return `${backendOrigin}/${normalized}`;
    if (normalized.startsWith('/')) return `${backendOrigin}${normalized}`;
    return `${backendOrigin}/${normalized}`;
  };

  const sameId = (a, b) => String(a ?? '') === String(b ?? '');

  const getOtherParticipant = (conv) => {
    if (!conv || !currentUserId) return null;
    const p1 = conv.participant1 || {};
    const p2 = conv.participant2 || {};
    const p1Id = p1.idUtilisateur ?? p1.id;
    return sameId(p1Id, currentUserId) ? p2 : p1;
  };

  const fetchConversations = async (userId) => {
    const res = await api.get(`/conversations/user/${userId}`);
    const data = [...(res.data || [])].sort(
      (a, b) => new Date(b.lastMessageTime || b.dateCreation) - new Date(a.lastMessageTime || a.dateCreation)
    );
    setConversations(data);
    setActiveConversation((prev) => {
      // If we already have a selection (possibly from navigation state), don't override it
      if (prev) {
        if (prev.idConversation === 'NEW') return prev;
        return data.find((c) => c.idConversation === prev.idConversation) || prev;
      }
      return null;
    });
  };

  const fetchContacts = async (userId) => {
    const res = await api.get(`/etudiants/${userId}/reseau/connexions`);
    const accepted = (res.data || [])
      .filter((c) => c.statut === 'ACCEPTEE')
      .map((c) => {
        const demandeurId = c.demandeur?.idUtilisateur || c.demandeur?.id;
        return sameId(demandeurId, userId) ? c.receveur : c.demandeur;
      })
      .filter(Boolean);
    setContacts(accepted);
  };

  const fetchMessages = async (convId, userId) => {
    const res = await api.get(`/conversations/${convId}/messages`);
    setMessages(res.data || []);
    await api.put(`/conversations/${convId}/read/${userId}`);
  };

  useEffect(() => {
    const init = async () => {
      const userStr = localStorage.getItem('user');
      if (!userStr) return navigate('/login');
      const user = JSON.parse(userStr);
      const userId = user.id || user.idUtilisateur;
      setCurrentUser(user);
      await Promise.all([
        fetchConversations(userId),
        fetchContacts(userId),
        api.put(`/presence/${userId}?online=true`)
      ]);
    };
    init();
  }, [navigate]);

  useEffect(() => {
    if (!currentUserId) return;

    // Configure WebSocket Client using modern @stomp/stompjs Client
    const wsUrl = `${backendOrigin}/ws`;
    console.log("WebSocket connecting to:", wsUrl);
    const client = new Client({
      webSocketFactory: () => new SockJS(wsUrl),
      debug: (str) => {
        console.log("STOMP Debug:", str);
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    client.onConnect = (frame) => {
      console.log('STOMP Connected');
      setStompClient(client);

      // Listen for incoming messages
      client.subscribe(`/queue/messages/${currentUserId}`, (msg) => {
        const newMsg = JSON.parse(msg.body);
        const incomingConvId = String(newMsg.conversation?.idConversation || '');
        const currentConvId = String(activeConversationRef.current?.idConversation || '');

        console.log("WebSocket Message Received:", { incomingConvId, currentConvId });

        if (incomingConvId && currentConvId && incomingConvId === currentConvId) {
          setMessages((prev) => {
            if (prev.some((m) => m.idMessage === newMsg.idMessage)) return prev;
            return [...prev, newMsg];
          });
        }
        fetchConversations(currentUserId);
      });

      // Listen for incoming calls (Signaling)
      client.subscribe(`/user/queue/calls`, (msg) => {
        const payload = JSON.parse(msg.body);
        handleIncomingSignaling(payload);
      });

      // Listen for typing...
      client.subscribe(`/user/queue/typing`, (msg) => {
        const payload = JSON.parse(msg.body);
        if (sameId(payload.senderId, activeOtherRef.current?.idUtilisateur || activeOtherRef.current?.id)) {
          setOtherIsTyping(true);
          if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
          typingTimeoutRef.current = setTimeout(() => setOtherIsTyping(false), 3000);
        }
      });

      // Listen for presence updates
      client.subscribe(`/topic/presence`, () => {
        fetchConversations(currentUserId);
      });
    };

    client.onWebSocketError = (event) => {
      console.error('WebSocket Error:', event);
    };

    client.onStompError = (frame) => {
      console.error('STOMP Error:', frame.headers['message']);
    };

    client.onDisconnect = () => {
      console.log('STOMP Disconnected');
      setStompClient(null);
    };

    client.activate();

    return () => {
      if (client.active) {
        client.deactivate();
      }
      api.put(`/presence/${currentUserId}?online=false`).catch(() => { });
    };
  }, [currentUserId, backendOrigin]);

  // Ref to activeOther for the typing listener
  const activeOther = getOtherParticipant(activeConversation);
  const activeOtherRef = useRef(activeOther);
  const activeConversationRef = useRef(activeConversation);
  useEffect(() => {
    activeOtherRef.current = activeOther;
    activeConversationRef.current = activeConversation;
  }, [activeOther, activeConversation]);

  const handleIncomingSignaling = async (payload) => {
    console.log("Incoming signaling payload:", payload);
    const { type, senderId, senderName, sdp, candidate } = payload;

    switch (type) {
      case 'START_CALL':
        if (callState !== 'IDLE') return; // Busy
        setActiveCallOther({ idUtilisateur: senderId, prenom: senderName.split(' ')[0], nom: senderName.split(' ')[1] || '' });
        setCallState('INCOMING');
        break;
      case 'OFFER':
        if (callState !== 'INCOMING') return;
        setPendingOffer(sdp);
        break;
      case 'ANSWER':
        if (pcRef.current) {
          await pcRef.current.setRemoteDescription(new RTCSessionDescription(sdp));
          setCallState('CONNECTED');
        }
        break;
      case 'CANDIDATE':
        if (pcRef.current) {
          await pcRef.current.addIceCandidate(new RTCIceCandidate(candidate));
        }
        break;
      case 'HANG_UP':
        endCallLocally();
        break;
      default:
        break;
    }
  };

  const endCallLocally = () => {
    setCallState('IDLE');
    setActiveCallOther(null);
    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
      localStreamRef.current = null;
    }
  };

  const createPeerConnection = (targetUserId) => {
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
    });

    pc.onicecandidate = (event) => {
      if (event.candidate && stompClient) {
        stompClient.publish({
          destination: "/app/call.signal",
          body: JSON.stringify({
            targetUserId: String(targetUserId),
            type: 'CANDIDATE',
            candidate: event.candidate
          })
        });
      }
    };

    pc.ontrack = (event) => {
      const remoteAudio = new Audio();
      remoteAudio.srcObject = event.streams[0];
      remoteAudio.play();
    };

    pcRef.current = pc;
    return pc;
  };

  const startAudioCall = async () => {
    console.log("Attempting call. Stomp connected:", stompClient?.active && stompClient?.connected);
    if (!stompClient || !stompClient.connected) {
      alert("La messagerie est en cours de connexion/reconnexion. Réessaie dans une seconde.");
      return;
    }
    if (!activeOther) {
      alert("L'autre participant n'a pas pu être identifié.");
      return;
    }

    // Check if user is supposedly online
    if (!activeOther.enLigne && !activeConversation?.otherUserOnline) {
      alert("Cet utilisateur semble être hors ligne. L'appel pourrait ne pas aboutir.");
    }

    try {
      const targetUserId = String(activeOther.idUtilisateur || activeOther.id);

      setCallState('RINGING');
      console.log("Call state set to RINGING. activeCallOther set to:", activeOther);
      setActiveCallOther(activeOther);

      // 1. Initial signal
      console.log("Sending START_CALL signal...");
      stompClient.publish({
        destination: "/app/call.signal",
        body: JSON.stringify({
          targetUserId,
          callerName: `${currentUser.prenom} ${currentUser.nom}`,
          type: 'START_CALL',
          senderId: currentUserId
        })
      });

      // 2. Prepare WebRTC
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      localStreamRef.current = stream;

      const pc = createPeerConnection(targetUserId);
      stream.getTracks().forEach(track => pc.addTrack(track, stream));

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      stompClient.publish({
        destination: "/app/call.signal",
        body: JSON.stringify({
          targetUserId,
          type: 'OFFER',
          sdp: offer,
          senderId: currentUserId
        })
      });
    } catch (err) {
      console.error("Erreur lors du démarrage de l'appel:", err);
      alert("Impossible de démarrer l'appel : " + (err.message || "micro inaccessible ou erreur réseau"));
      endCallLocally();
    }
  };

  const acceptCall = async () => {
    if (!activeCallOther || !stompClient || !pendingOffer) return;
    const targetUserId = String(activeCallOther.idUtilisateur || activeCallOther.id);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      localStreamRef.current = stream;

      const pc = createPeerConnection(targetUserId);
      stream.getTracks().forEach(track => pc.addTrack(track, stream));

      await pc.setRemoteDescription(new RTCSessionDescription(pendingOffer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      stompClient.publish({
        destination: "/app/call.signal",
        body: JSON.stringify({
          targetUserId,
          type: 'ANSWER',
          sdp: answer,
          senderId: currentUserId
        })
      });
      setCallState('CONNECTED');
    } catch (err) {
      console.error("Error accepting call:", err);
      hangUp();
    }
  };

  const hangUp = () => {
    if (activeCallOther && stompClient) {
      stompClient.publish({
        destination: "/app/call.signal",
        body: JSON.stringify({
          targetUserId: String(activeCallOther.idUtilisateur || activeCallOther.id),
          type: 'HANG_UP'
        })
      });
    }
    endCallLocally();
  };

  const prevConvIdRef = useRef(null);
  useEffect(() => {
    if (!activeConversation || !currentUserId) return;

    const newId = activeConversation.idConversation;
    const oldId = prevConvIdRef.current;

    // Only clear if we are switching to a COMPLETELY different existing conversation
    // or if we just opened a new one from scratch.
    if (newId !== oldId) {
      setShowOptionsDropdown(false);
      if (oldId !== 'NEW' || !newId) {
        console.log("Clearing messages: conversation switched from", oldId, "to", newId);
        setMessages([]);
      }
    }
    prevConvIdRef.current = newId;

    if (newId === 'NEW') return;
    fetchMessages(newId, currentUserId);
  }, [activeConversation, currentUserId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const startConversation = async (targetUser) => {
    const targetId = targetUser.idUtilisateur || targetUser.id;
    const existing = conversations.find((c) => {
      const other = getOtherParticipant(c);
      const otherId = other?.idUtilisateur || other?.id;
      return sameId(otherId, targetId);
    });
    setShowContactPicker(false);
    if (existing) {
      setActiveConversation(existing);
      return;
    }

    // PERSISTENCE FIX: Create conversation in DB immediately
    try {
      const res = await api.post('/conversations/start', { id1: currentUserId, id2: targetId });
      const created = res.data;
      setActiveConversation(created);
      setMessages([]);
      await fetchConversations(currentUserId);
    } catch (err) {
      console.error("Failed to start conversation:", err);
      // Fallback (though discouraged by user requirements, better than nothing if API fails)
      setActiveConversation({ idConversation: 'NEW', participant1: currentUser, participant2: targetUser });
      setMessages([]);
    }
  };

  useEffect(() => {
    const targetObj = location.state?.openChatWith || location.state?.targetUser;
    if (targetObj && currentUserId) {
      startConversation(targetObj);
      // Remove state to prevent infinite loop
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, currentUserId, navigate]);

  const handleAttachmentChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.post('/uploads', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setPendingAttachment({
        url: resolveMediaUrl(res.data?.url || ''),
        type: file.type || 'application/octet-stream',
        name: file.name || 'piece-jointe'
      });
    } catch (err) {
      alert("Impossible d'ajouter la pièce jointe.");
    } finally {
      event.target.value = '';
    }
  };

  const handleSendMessage = async (e) => {
    console.log("CLICK - handleSendMessage triggered");
    if (e && e.preventDefault) e.preventDefault();

    if ((!newMessage.trim() && !pendingAttachment) || !activeConversation || !currentUserId) {
      console.log("SENDING aborted: missing data", { newMessage, pendingAttachment, activeConversation, currentUserId });
      return;
    }
    const other = getOtherParticipant(activeConversation);
    const otherId = other?.idUtilisateur || other?.id;

    if (!otherId) {
      console.log("SENDING aborted: otherId null");
      alert("Impossible d'identifier le destinataire.");
      return;
    }

    const payload = {
      senderId: currentUserId,
      receiverId: otherId,
      content: newMessage.trim() || '',
      pieceJointeUrl: pendingAttachment?.url || null,
      pieceJointeType: pendingAttachment?.type || null,
      pieceJointeNom: pendingAttachment?.name || null
    };

    console.log("SENDING payload:", payload);
    setSending(true);

    try {
      const sent = await api.post(`/messages`, payload);

      if (activeConversation.idConversation === 'NEW') {
        await fetchConversations(currentUserId);
        const convRes = await api.get(`/conversations/user/${currentUserId}`);
        const createdConv = (convRes.data || []).find((c) => {
          const participant = sameId(c.participant1?.idUtilisateur || c.participant1?.id, currentUserId)
            ? c.participant2
            : c.participant1;
          return sameId(participant?.idUtilisateur || participant?.id, otherId);
        });
        if (createdConv) setActiveConversation(createdConv);
      }

      setMessages((prev) => [...prev, sent.data]);
      setNewMessage('');
      setPendingAttachment(null);
      setShowEmojiPanel(false);
      await fetchConversations(currentUserId);
    } catch (err) {
      console.log("ERROR:", err);
      console.log("ERROR RESPONSE:", err.response);
      console.log("ERROR RESPONSE DATA:", err.response?.data);

      const status = err?.response?.status;
      const backendMessage = err?.response?.data?.message || err?.response?.data?.error || '';

      alert(`Erreur d'envoi (${status || 'Network Error'}): ${backendMessage || 'Vérifie ta connexion ou les logs serveur.'}`);
    } finally {
      setSending(false);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!currentUserId) return;
    await api.delete(`/messages/${messageId}/user/${currentUserId}`);
    if (activeConversation?.idConversation && activeConversation.idConversation !== 'NEW') {
      await fetchMessages(activeConversation.idConversation, currentUserId);
    }
    await fetchConversations(currentUserId);
  };

  const deleteConversation = async () => {
    if (!activeConversation?.idConversation || activeConversation.idConversation === 'NEW' || !currentUserId) return;
    try {
      await api.delete(`/conversations/${activeConversation.idConversation}/user/${currentUserId}`);
      setActiveConversation(null);
      setMessages([]);
      await fetchConversations(currentUserId);
    } catch (err) {
      alert("Erreur lors de la suppression de la conversation.");
    } finally {
      setShowOptionsDropdown(false);
    }
  };

  const sendTypingSignal = () => {
    if (!stompClient || !activeOther || !currentUserId) return;
    stompClient.publish({
      destination: "/app/chat.typing",
      body: JSON.stringify({
        targetUserId: String(activeOther.idUtilisateur || activeOther.id),
        senderId: currentUserId
      })
    });
  };

  const handleMessageChange = (val) => {
    setNewMessage(val);
    sendTypingSignal();
  };

  const formatTime = (isoString) => {
    if (!isoString) return '';
    const d = new Date(isoString);
    const now = new Date();
    if (d.toDateString() === now.toDateString()) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return d.toLocaleDateString();
  };

  const filteredConversations = conversations.filter((conv) => {
    const other = getOtherParticipant(conv);
    const text = `${other?.prenom || ''} ${other?.nom || ''} ${conv.lastMessageContent || ''}`.toLowerCase();
    return text.includes(searchQuery.trim().toLowerCase());
  });

  const filteredContacts = contacts.filter((contact) => {
    const q = searchQuery.trim().toLowerCase();
    const text = `${contact.prenom || ''} ${contact.nom || ''}`.toLowerCase();
    const contactId = contact.idUtilisateur || contact.id;
    const exists = conversations.some((conv) => {
      const otherPart = getOtherParticipant(conv);
      return sameId(otherPart?.idUtilisateur || otherPart?.id, contactId);
    });
    return (showContactPicker || q) && text.includes(q) && !exists;
  });

  const activeOtherParticipant = getOtherParticipant(activeConversation);

  const renderAttachment = (msg, mine) => {
    if (!msg?.pieceJointeUrl) return null;
    const url = resolveMediaUrl(msg.pieceJointeUrl);
    const type = String(msg.pieceJointeType || '').toLowerCase();
    if (type.startsWith('image/')) {
      return (
        <img
          src={url}
          alt={msg.pieceJointeNom || 'piece jointe'}
          className={`mt-2 max-w-full rounded-xl border ${mine ? 'border-blue-300' : 'border-gray-200'}`}
        />
      );
    }
    return (
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className={`mt-2 inline-flex rounded-lg border px-3 py-2 text-xs font-semibold ${mine ? 'border-blue-300 text-white/90' : 'border-gray-300 text-linkedin-blue'}`}
      >
        {msg.pieceJointeNom || 'Ouvrir la pièce jointe'}
      </a>
    );
  };

  return (
    <div className="min-h-screen bg-[#f3f6f8] pb-6">
      <Navbar />
      <div className="mx-auto flex h-[calc(100vh-82px)] max-w-7xl gap-4 px-3 pt-6 sm:px-5">
        <div className="hidden md:flex md:w-[34%] min-w-[320px] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Messages</h2>
              <button onClick={() => { setShowContactPicker(true); searchInputRef.current?.focus(); }} className="rounded-full p-2 text-blue-600 hover:bg-blue-50" title="Nouveau message">
                <Edit className="h-5 w-5" />
              </button>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Rechercher un message"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-[#f8fafc] py-3 pl-10 pr-3 text-sm outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {(showContactPicker || searchQuery) && filteredContacts.length > 0 && (
              <div className="border-b border-gray-100 px-4 py-3">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">Nouveau message</p>
                {filteredContacts.map((contact) => (
                  <button key={`contact-${contact.idUtilisateur || contact.id}`} onClick={() => startConversation(contact)} className="mb-1 flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-gray-50">
                    <div className="h-12 w-12 overflow-hidden rounded-full bg-gray-200">
                      {resolveMediaUrl(contact.photoProfil || contact.photo || '') ? (
                        <img src={resolveMediaUrl(contact.photoProfil || contact.photo || '')} alt={contact.prenom} className="h-full w-full object-cover" />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center font-bold text-gray-500">{contact.prenom?.charAt(0)}</span>
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{contact.prenom} {contact.nom}</p>
                      <p className="text-xs text-gray-500">Démarrer une discussion</p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {filteredConversations.map((conv) => {
              const other = getOtherParticipant(conv);
              const active = activeConversation?.idConversation === conv.idConversation;
              return (
                <button key={conv.idConversation} onClick={() => setActiveConversation(conv)} className={`flex w-full items-start gap-3 border-l-4 px-4 py-4 text-left ${active ? 'border-l-blue-600 bg-[#eef6ff]' : 'border-l-transparent hover:bg-gray-50'}`}>
                  <div className="relative h-14 w-14 overflow-hidden rounded-full bg-gray-200">
                    {resolveMediaUrl(other?.photoProfil || '') ? (
                      <img src={resolveMediaUrl(other.photoProfil)} alt={other?.prenom} className="h-full w-full object-cover" />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-lg font-bold text-gray-500">{other?.prenom?.charAt(0)}</span>
                    )}
                    <span className={`absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white ${conv.otherUserOnline ? 'bg-green-500' : 'bg-gray-300'}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <p className="truncate font-bold text-gray-900">{other?.prenom} {other?.nom}</p>
                      <span className="text-xs text-gray-400">{formatTime(conv.lastMessageTime || conv.dateCreation)}</span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between gap-3">
                      <p className={`truncate text-sm ${conv.unreadCount > 0 && !active ? 'font-semibold text-gray-900' : 'text-gray-500'}`}>{conv.lastMessageContent || 'Nouvelle discussion'}</p>
                      {conv.unreadCount > 0 && !active && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1.5 text-[11px] font-bold text-white">{conv.unreadCount > 9 ? '9+' : conv.unreadCount}</span>}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          {activeConversation ? (
            <>
              <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 overflow-hidden rounded-full bg-gray-200">
                    {resolveMediaUrl(activeOther?.photoProfil || '') ? (
                      <img src={resolveMediaUrl(activeOther.photoProfil)} alt={activeOther?.prenom} className="h-full w-full object-cover" />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center font-bold text-gray-500">{activeOther?.prenom?.charAt(0)}</span>
                    )}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{activeOther?.prenom} {activeOther?.nom}</h3>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <span className={`h-2.5 w-2.5 rounded-full ${activeConversation?.otherUserOnline || activeOther?.enLigne ? 'bg-green-500' : 'bg-gray-300'}`} />
                      <span>{activeConversation?.otherUserOnline || activeOther?.enLigne ? 'En ligne' : 'Hors ligne'}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-gray-500">
                  <button onClick={startAudioCall} className="rounded-full p-2 hover:bg-blue-50 hover:text-blue-600" title="Appel audio">
                    <Phone className="h-5 w-5" />
                  </button>
                  <div className="relative">
                    <button onClick={() => setShowOptionsDropdown((v) => !v)} className="rounded-full p-2 hover:bg-gray-100" title="Options">
                      <MoreVertical className="h-5 w-5" />
                    </button>
                    {showOptionsDropdown && (
                      <div className="absolute right-0 z-50 mt-2 w-52 overflow-hidden rounded-lg border border-gray-100 bg-white text-sm shadow-lg">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (window.confirm("Supprimer définitivement cette conversation ?")) deleteConversation();
                          }}
                          className="w-full px-4 py-2.5 text-left text-red-600 hover:bg-red-50 flex items-center gap-2"
                        >
                          <Trash2 className="h-4 w-4" />
                          Supprimer conversation
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveConversation(null);
                            setMessages([]);
                            setShowOptionsDropdown(false);
                          }}
                          className="w-full px-4 py-2.5 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                        >
                          <span>Fermer la discussion</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {callInfo && (
                <div className="mx-5 mt-3 rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700">
                  {callInfo}
                </div>
              )}

              <div className="flex-1 overflow-y-auto bg-[#f8fafc] px-4 py-6 sm:px-6">
                <div className="space-y-5">
                  {messages.map((msg, idx) => {
                    const mine = sameId(msg.expediteur?.idUtilisateur, currentUserId);
                    const nextMsg = messages[idx + 1];
                    const isLastFromUser = !nextMsg || !sameId(nextMsg.expediteur?.idUtilisateur, msg.expediteur?.idUtilisateur);

                    return (
                      <div key={msg.idMessage || idx} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                        {!mine && isLastFromUser && (
                          <div className="mr-2 mt-auto h-7 w-7 flex-shrink-0 overflow-hidden rounded-full bg-gray-200">
                            {resolveMediaUrl(activeOther?.photoProfil) ? (
                              <img src={resolveMediaUrl(activeOther.photoProfil)} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-gray-400 text-[10px] font-bold text-white">
                                {activeOther?.prenom?.charAt(0)}
                              </div>
                            )}
                          </div>
                        )}
                        {!mine && !isLastFromUser && <div className="mr-2 w-7 flex-shrink-0"></div>}

                        <div className={`group max-w-[70%] ${mine ? 'items-end' : 'items-start'} flex flex-col`}>
                          <div className={`shadow-sm px-4 py-2.5 ${mine
                            ? 'bg-[#0a66c2] text-white rounded-2xl rounded-br-none'
                            : 'bg-white text-gray-900 border border-gray-100 rounded-2xl rounded-bl-none'
                            }`}>
                            {msg.contenu ? <p className="whitespace-pre-wrap text-[14.5px] leading-relaxed">{msg.contenu}</p> : null}
                            {renderAttachment(msg, mine)}
                          </div>
                          {isLastFromUser && (
                            <div className="mt-1 flex items-center gap-2 text-[10px] text-gray-400 font-medium">
                              <span>{formatTime(msg.dateEnvoi)}</span>
                              {mine && <span className={msg.estLu ? "text-blue-600" : "text-gray-300"}>✓✓</span>}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {otherIsTyping && (
                    <div className="flex justify-start">
                      <div className="mr-2 h-7 w-7 flex-shrink-0 overflow-hidden rounded-full bg-gray-200">
                        {resolveMediaUrl(activeOther?.photoProfil) ? (
                          <img src={resolveMediaUrl(activeOther.photoProfil)} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-gray-400 text-[10px] font-bold text-white">
                            {activeOther?.prenom?.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-none px-4 py-3 shadow-sm">
                        <div className="flex gap-1">
                          <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-300"></div>
                          <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-300 [animation-delay:0.2s]"></div>
                          <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-300 [animation-delay:0.4s]"></div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>
              </div>

              <div className="border-t border-gray-100 bg-white p-4">
                {pendingAttachment && (
                  <div className="mb-3 flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm">
                    <span className="truncate text-gray-700">{pendingAttachment.name}</span>
                    <button onClick={() => setPendingAttachment(null)} className="text-gray-500 hover:text-red-500">Retirer</button>
                  </div>
                )}
                {showEmojiPanel && (
                  <div className="mb-3 flex flex-wrap gap-2 rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
                    {QUICK_EMOJIS.map((emoji) => (
                      <button key={emoji} type="button" onClick={() => { setNewMessage((prev) => `${prev}${emoji}`); setShowEmojiPanel(false); }} className="rounded-lg px-2 py-1 text-xl hover:bg-gray-50">
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}
                <form onSubmit={handleSendMessage} className="flex items-center gap-3">
                  <div className="flex flex-1 items-center gap-3 rounded-full border border-gray-300 px-4 py-3">
                    <button type="button" onClick={() => attachmentInputRef.current?.click()} className="text-gray-400 hover:text-gray-700" title="Pièce jointe">
                      <Paperclip className="h-5 w-5" />
                    </button>
                    <input ref={attachmentInputRef} type="file" accept="image/*,.pdf,application/pdf" className="hidden" onChange={handleAttachmentChange} />
                    <input type="text" value={newMessage} onChange={(e) => handleMessageChange(e.target.value)} placeholder="Écrire un message..." className="min-h-[24px] flex-1 bg-transparent text-[15px] outline-none" />
                    <button type="button" onClick={() => setShowEmojiPanel((prev) => !prev)} className="text-gray-400 hover:text-gray-700" title="Emoji">
                      <Smile className="h-5 w-5" />
                    </button>
                  </div>
                  <button type="submit" disabled={sending || (!newMessage.trim() && !pendingAttachment)} className="rounded-xl bg-[#0a66c2] px-5 py-3 font-semibold text-white transition hover:bg-[#004182] disabled:opacity-60">
                    {sending ? 'Envoi...' : 'Envoyer'}
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center bg-[#fafbfc] px-6 text-center text-gray-500">
              <div className="mb-6 flex h-28 w-28 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm">
                <Send className="h-12 w-12 text-blue-300" />
              </div>
              <h3 className="mb-2 text-2xl font-bold text-gray-900">Vos messages</h3>
              <p className="mb-5 max-w-md text-sm">Sélectionnez une conversation ou créez un nouveau message depuis la colonne de gauche.</p>
            </div>
          )}
        </div>
      </div>

      <AudioCallOverlay
        callState={callState}
        otherUser={activeCallOther}
        onAccept={acceptCall}
        onHangUp={hangUp}
      />
    </div>
  );
};

export default Messaging;

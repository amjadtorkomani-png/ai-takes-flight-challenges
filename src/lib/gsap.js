// تسجيل GSAP مرة وحدة للمشروع كامل.
// استوردوا من هنا:  import { gsap, useGSAP } from '../../lib/gsap';
// لو احتجت plugin (مثلاً Draggable للتحدي 1) سجّله هنا عشان ما يتسجّل مرتين.
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { Draggable } from 'gsap/Draggable';

gsap.registerPlugin(useGSAP, Draggable);

export { gsap, useGSAP, Draggable };

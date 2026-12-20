var FR=Object.create;var{getPrototypeOf:TR,defineProperty:CI,getOwnPropertyNames:RR}=Object;var FI=Object.prototype.hasOwnProperty;function yR(o){return this[o]}var SR,QR,Te=(o,i,c)=>{var u=o!=null&&typeof o==="object";if(u){var D=i?SR??=new WeakMap:QR??=new WeakMap,b=D.get(o);if(b)return b}c=o!=null?FR(TR(o)):{};let A=i||!o||!o.__esModule||!FI.call(o,"default")?CI(c,"default",{value:o,enumerable:!0}):c;if(o&&typeof o==="object"||typeof o==="function"){for(let B of RR(o))if(!FI.call(A,B))CI(A,B,{get:yR.bind(o,B),enumerable:!0})}if(u)D.set(o,A);return A};var A0=(o,i)=>()=>(i||o((i={exports:{}}).exports,i),i.exports);var TI=A0(function(Ki){(function(){function o(){if(_=!1,Z){var z=Ki.unstable_now();We=z;var be=!0;try{e:{ee=!1,w&&(w=!1,re(ne),ne=-1),Y=!0;var fe=g;try{t:{b(z);for(X=c(I);X!==null&&!(X.expirationTime>z&&B());){var Ce=X.callback;if(typeof Ce==="function"){X.callback=null,g=X.priorityLevel;var ue=Ce(X.expirationTime<=z);if(z=Ki.unstable_now(),typeof ue==="function"){X.callback=ue,b(z),be=!0;break t}X===c(I)&&u(I),b(z)}else u(I);X=c(I)}if(X!==null)be=!0;else{var $t=c(H);$t!==null&&L(A,$t.startTime-z),be=!1}}break e}finally{X=null,g=fe,Y=!1}be=void 0}}finally{be?Ye():Z=!1}}}function i(z,be){var fe=z.length;z.push(be);e:for(;0<fe;){var Ce=fe-1>>>1,ue=z[Ce];if(0<D(ue,be))z[Ce]=be,z[fe]=ue,fe=Ce;else break e}}function c(z){return z.length===0?null:z[0]}function u(z){if(z.length===0)return null;var be=z[0],fe=z.pop();if(fe!==be){z[0]=fe;e:for(var Ce=0,ue=z.length,$t=ue>>>1;Ce<$t;){var x=2*(Ce+1)-1,de=z[x],se=x+1,ce=z[se];if(0>D(de,fe))se<ue&&0>D(ce,de)?(z[Ce]=ce,z[se]=fe,Ce=se):(z[Ce]=de,z[x]=fe,Ce=x);else if(se<ue&&0>D(ce,fe))z[Ce]=ce,z[se]=fe,Ce=se;else break e}}return be}function D(z,be){var fe=z.sortIndex-be.sortIndex;return fe!==0?fe:z.id-be.id}function b(z){for(var be=c(H);be!==null;){if(be.callback===null)u(H);else if(be.startTime<=z)u(H),be.sortIndex=be.expirationTime,i(I,be);else break;be=c(H)}}function A(z){if(w=!1,b(z),!ee)if(c(I)!==null)ee=!0,Z||(Z=!0,Ye());else{var be=c(H);be!==null&&L(A,be.startTime-z)}}function B(){return _?!0:Ki.unstable_now()-We<W?!1:!0}function L(z,be){ne=ie(function(){z(Ki.unstable_now())},be)}if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart==="function"&&__REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(Error()),Ki.unstable_now=void 0,typeof performance==="object"&&typeof performance.now==="function"){var y=performance;Ki.unstable_now=function(){return y.now()}}else{var S=Date,R=S.now();Ki.unstable_now=function(){return S.now()-R}}var I=[],H=[],N=1,X=null,g=3,Y=!1,ee=!1,w=!1,_=!1,ie=typeof setTimeout==="function"?setTimeout:null,re=typeof clearTimeout==="function"?clearTimeout:null,le=typeof setImmediate<"u"?setImmediate:null,Z=!1,ne=-1,W=5,We=-1;if(typeof le==="function")var Ye=function(){le(o)};else if(typeof MessageChannel<"u"){var He=new MessageChannel,je=He.port2;He.port1.onmessage=o,Ye=function(){je.postMessage(null)}}else Ye=function(){ie(o,0)};Ki.unstable_IdlePriority=5,Ki.unstable_ImmediatePriority=1,Ki.unstable_LowPriority=4,Ki.unstable_NormalPriority=3,Ki.unstable_Profiling=null,Ki.unstable_UserBlockingPriority=2,Ki.unstable_cancelCallback=function(z){z.callback=null},Ki.unstable_forceFrameRate=function(z){0>z||125<z?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):W=0<z?Math.floor(1000/z):5},Ki.unstable_getCurrentPriorityLevel=function(){return g},Ki.unstable_next=function(z){switch(g){case 1:case 2:case 3:var be=3;break;default:be=g}var fe=g;g=be;try{return z()}finally{g=fe}},Ki.unstable_requestPaint=function(){_=!0},Ki.unstable_runWithPriority=function(z,be){switch(z){case 1:case 2:case 3:case 4:case 5:break;default:z=3}var fe=g;g=z;try{return be()}finally{g=fe}},Ki.unstable_scheduleCallback=function(z,be,fe){var Ce=Ki.unstable_now();switch(typeof fe==="object"&&fe!==null?(fe=fe.delay,fe=typeof fe==="number"&&0<fe?Ce+fe:Ce):fe=Ce,z){case 1:var ue=-1;break;case 2:ue=250;break;case 5:ue=1073741823;break;case 4:ue=1e4;break;default:ue=5000}return ue=fe+ue,z={id:N++,callback:be,priorityLevel:z,startTime:fe,expirationTime:ue,sortIndex:-1},fe>Ce?(z.sortIndex=fe,i(H,z),c(I)===null&&z===c(H)&&(w?(re(ne),ne=-1):w=!0,L(A,fe-Ce))):(z.sortIndex=ue,i(I,z),ee||Y||(ee=!0,Z||(Z=!0,Ye()))),z},Ki.unstable_shouldYield=B,Ki.unstable_wrapCallback=function(z){var be=g;return function(){var fe=g;g=be;try{return z.apply(this,arguments)}finally{g=fe}}},typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop==="function"&&__REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(Error())})()});var kt=A0(function(JR,yu){(function(){function o(f,J){Object.defineProperty(u.prototype,f,{get:function(){console.warn("%s(...) is deprecated in plain JavaScript React classes. %s",J[0],J[1])}})}function i(f){if(f===null||typeof f!=="object")return null;return f=Cl&&f[Cl]||f["@@iterator"],typeof f==="function"?f:null}function c(f,J){f=(f=f.constructor)&&(f.displayName||f.name)||"ReactClass";var K=f+"."+J;Ol[K]||(console.error("Can't call %s on a component that is not yet mounted. This is a no-op, but it might indicate a bug in your application. Instead, assign to `this.state` directly or define a `state = {};` class property with the desired state in the %s component.",J,f),Ol[K]=!0)}function u(f,J,K){this.props=f,this.context=J,this.refs=co,this.updater=K||xt}function D(){}function b(f,J,K){this.props=f,this.context=J,this.refs=co,this.updater=K||xt}function A(){}function B(f){return""+f}function L(f){try{B(f);var J=!1}catch(oe){J=!0}if(J){J=console;var K=J.error,j=typeof Symbol==="function"&&Symbol.toStringTag&&f[Symbol.toStringTag]||f.constructor.name||"Object";return K.call(J,"The provided key is an unsupported type %s. This value must be coerced to a string before using it here.",j),B(f)}}function y(f){if(f==null)return null;if(typeof f==="function")return f.$$typeof===xn?null:f.displayName||f.name||null;if(typeof f==="string")return f;switch(f){case x:return"Fragment";case se:return"Profiler";case de:return"StrictMode";case Oe:return"Suspense";case At:return"SuspenseList";case il:return"Activity";case dl:return"ViewTransition"}if(typeof f==="object")switch(typeof f.tag==="number"&&console.error("Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue."),f.$$typeof){case $t:return"Portal";case ot:return f.displayName||"Context";case ce:return(f._context.displayName||"Context")+".Consumer";case Ze:var J=f.render;return f=f.displayName,f||(f=J.displayName||J.name||"",f=f!==""?"ForwardRef("+f+")":"ForwardRef"),f;case Lt:return J=f.displayName||null,J!==null?J:y(f.type)||"Memo";case Jt:J=f._payload,f=f._init;try{return y(f(J))}catch(K){}}return null}function S(f){if(f===x)return"<>";if(typeof f==="object"&&f!==null&&f.$$typeof===Jt)return"<...>";try{var J=y(f);return J?"<"+J+">":"<...>"}catch(K){return"<...>"}}function R(){var f=Se.A;return f===null?null:f.getOwner()}function I(){return Error("react-stack-top-frame")}function H(f){if(te.call(f,"key")){var J=Object.getOwnPropertyDescriptor(f,"key").get;if(J&&J.isReactWarning)return!1}return f.key!==void 0}function N(f,J){function K(){Zo||(Zo=!0,console.error("%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://react.dev/link/special-props)",J))}K.isReactWarning=!0,Object.defineProperty(f,"key",{get:K,configurable:!0})}function X(){var f=y(this.type);return $o[f]||($o[f]=!0,console.error("Accessing element.ref was removed in React 19. ref is now a regular prop. It will be removed from the JSX Element type in a future release.")),f=this.props.ref,f!==void 0?f:null}function g(f,J,K,j,oe,at){var De=K.ref;return f={$$typeof:ue,type:f,key:J,props:K,_owner:j},(De!==void 0?De:null)!==null?Object.defineProperty(f,"ref",{enumerable:!1,get:X}):Object.defineProperty(f,"ref",{enumerable:!1,value:null}),f._store={},Object.defineProperty(f._store,"validated",{configurable:!1,enumerable:!1,writable:!0,value:0}),Object.defineProperty(f,"_debugInfo",{configurable:!1,enumerable:!1,writable:!0,value:null}),Object.defineProperty(f,"_debugStack",{configurable:!1,enumerable:!1,writable:!0,value:oe}),Object.defineProperty(f,"_debugTask",{configurable:!1,enumerable:!1,writable:!0,value:at}),Object.freeze&&(Object.freeze(f.props),Object.freeze(f)),f}function Y(f,J){return J=g(f.type,J,f.props,f._owner,f._debugStack,f._debugTask),f._store&&(J._store.validated=f._store.validated),J}function ee(f){w(f)?f._store&&(f._store.validated=1):typeof f==="object"&&f!==null&&f.$$typeof===Jt&&(f._payload.status==="fulfilled"?w(f._payload.value)&&f._payload.value._store&&(f._payload.value._store.validated=1):f._store&&(f._store.validated=1))}function w(f){return typeof f==="object"&&f!==null&&f.$$typeof===ue}function _(f){var J={"=":"=0",":":"=2"};return"$"+f.replace(/[=:]/g,function(K){return J[K]})}function ie(f,J){return typeof f==="object"&&f!==null&&f.key!=null?(L(f.key),_(""+f.key)):J.toString(36)}function re(f){switch(f.status){case"fulfilled":return f.value;case"rejected":throw f.reason;default:switch(typeof f.status==="string"?f.then(A,A):(f.status="pending",f.then(function(J){f.status==="pending"&&(f.status="fulfilled",f.value=J)},function(J){f.status==="pending"&&(f.status="rejected",f.reason=J)})),f.status){case"fulfilled":return f.value;case"rejected":throw f.reason}}throw f}function le(f,J,K,j,oe){var at=typeof f;if(at==="undefined"||at==="boolean")f=null;var De=!1;if(f===null)De=!0;else switch(at){case"bigint":case"string":case"number":De=!0;break;case"object":switch(f.$$typeof){case ue:case $t:De=!0;break;case Jt:return De=f._init,le(De(f._payload),J,K,j,oe)}}if(De){De=f,oe=oe(De);var Qe=j===""?"."+ie(De,0):j;return Jn(oe)?(K="",Qe!=null&&(K=Qe.replace(Rr,"$&/")+"/"),le(oe,J,K,"",function(Fl){return Fl})):oe!=null&&(w(oe)&&(oe.key!=null&&(De&&De.key===oe.key||L(oe.key)),K=Y(oe,K+(oe.key==null||De&&De.key===oe.key?"":(""+oe.key).replace(Rr,"$&/")+"/")+Qe),j!==""&&De!=null&&w(De)&&De.key==null&&De._store&&!De._store.validated&&(K._store.validated=2),oe=K),J.push(oe)),1}if(De=0,Qe=j===""?".":j+":",Jn(f))for(var et=0;et<f.length;et++)j=f[et],at=Qe+ie(j,et),De+=le(j,J,K,at,oe);else if(et=i(f),typeof et==="function")for(et===f.entries&&(Wo||console.warn("Using Maps as children is not supported. Use an array of keyed ReactElements instead."),Wo=!0),f=et.call(f),et=0;!(j=f.next()).done;)j=j.value,at=Qe+ie(j,et++),De+=le(j,J,K,at,oe);else if(at==="object"){if(typeof f.then==="function")return le(re(f),J,K,j,oe);throw J=String(f),Error("Objects are not valid as a React child (found: "+(J==="[object Object]"?"object with keys {"+Object.keys(f).join(", ")+"}":J)+"). If you meant to render a collection of children, use an array instead.")}return De}function Z(f,J,K){if(f==null)return f;var j=[],oe=0;return le(f,j,"","",function(at){return J.call(K,at,oe++)}),j}function ne(f){if(f._status===-1){var J=null,K=null,j=f._ioInfo;j!=null&&(j.start=j.end=performance.now(),j.value=new Promise(function(De,Qe){J=De,K=Qe})),j=f._result;var oe=j();if(oe.then(function(De){if(f._status===0||f._status===-1){f._status=1,f._result=De;var Qe=f._ioInfo;if(Qe!=null){Qe.end=performance.now();var et=De==null?void 0:De.default;J(et),Qe.value.status="fulfilled",Qe.value.value=et}oe.status===void 0&&(oe.status="fulfilled",oe.value=De)}},function(De){if(f._status===0||f._status===-1){f._status=2,f._result=De;var Qe=f._ioInfo;Qe!=null&&(Qe.end=performance.now(),Qe.value.then(A,A),K(De),Qe.value.status="rejected",Qe.value.reason=De),oe.status===void 0&&(oe.status="rejected",oe.reason=De)}}),j=f._ioInfo,j!=null){var at=oe.displayName;typeof at==="string"&&(j.name=at)}f._status===-1&&(f._status=0,f._result=oe)}if(f._status===1)return j=f._result,j===void 0&&console.error(`lazy: Expected the result of a dynamic import() call. Instead received: %s

Your code should look like: 
  const MyComponent = lazy(() => import('./MyComponent'))

Did you accidentally put curly braces around the import?`,j),"default"in j||console.error(`lazy: Expected the result of a dynamic import() call. Instead received: %s

Your code should look like: 
  const MyComponent = lazy(() => import('./MyComponent'))`,j),j.default;throw f._result}function W(){var f=Se.H;return f===null&&console.error(`Invalid hook call. Hooks can only be called inside of the body of a function component. This could happen for one of the following reasons:
1. You might have mismatching versions of React and the renderer (such as React DOM)
2. You might be breaking the Rules of Hooks
3. You might have more than one copy of React in the same app
See https://react.dev/link/invalid-hook-call for tips about how to debug and fix this problem.`),f}function We(){Se.asyncTransitions--}function Ye(f){var J=Se.T,K={};K.types=J!==null?J.types:null,K._updatedFibers=new Set,Se.T=K;try{var j=f(),oe=Se.S;oe!==null&&oe(K,j),typeof j==="object"&&j!==null&&typeof j.then==="function"&&(Se.asyncTransitions++,j.then(We,We),j.then(A,ut))}catch(at){ut(at)}finally{J===null&&K._updatedFibers&&(f=K._updatedFibers.size,K._updatedFibers.clear(),10<f&&console.warn("Detected a large number of updates inside startTransition. If this is due to a subscription please re-write it to use React provided hooks. Otherwise concurrent mode guarantees are off the table.")),J!==null&&K.types!==null&&(J.types!==null&&J.types!==K.types&&console.error("We expected inner Transitions to have transferred the outer types set and that you cannot add to the outer Transition while inside the inner.This is a bug in React."),J.types=K.types),Se.T=J}}function He(f){var J=Se.T;if(J!==null){var K=J.types;K===null?J.types=[f]:K.indexOf(f)===-1&&K.push(f)}else Se.asyncTransitions===0&&console.error("addTransitionType can only be called inside a `startTransition()` callback. It must be associated with a specific Transition."),Ye(He.bind(null,f))}function je(f){if(Ua===null)try{var J=("require"+Math.random()).slice(0,7);Ua=(yu&&yu[J]).call(yu,"timers").setImmediate}catch(K){Ua=function(j){Q0===!1&&(Q0=!0,typeof MessageChannel>"u"&&console.error("This browser does not have a MessageChannel implementation, so enqueuing tasks via await act(async () => ...) will fail. Please file an issue at https://github.com/facebook/react/issues if you encounter this warning."));var oe=new MessageChannel;oe.port1.onmessage=j,oe.port2.postMessage(void 0)}}return Ua(f)}function z(f){return 1<f.length&&typeof AggregateError==="function"?AggregateError(f):f[0]}function be(f,J){J!==V-1&&console.error("You seem to have overlapping act() calls, this is not supported. Be sure to await previous act() calls before making a new one. "),V=J}function fe(f,J,K){var j=Se.actQueue;if(j!==null)if(j.length!==0)try{Ce(j),je(function(){return fe(f,J,K)});return}catch(oe){Se.thrownErrors.push(oe)}else Se.actQueue=null;0<Se.thrownErrors.length?(j=z(Se.thrownErrors),Se.thrownErrors.length=0,K(j)):J(f)}function Ce(f){if(!Ve){Ve=!0;var J=0;try{for(;J<f.length;J++){var K=f[J];do{Se.didUsePromise=!1;var j=K(!1);if(j!==null){if(Se.didUsePromise){f[J]=K,f.splice(0,J);return}K=j}else break}while(1)}f.length=0}catch(oe){f.splice(0,J+1),Se.thrownErrors.push(oe)}finally{Ve=!1}}}typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart==="function"&&__REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(Error());var ue=Symbol.for("react.transitional.element"),$t=Symbol.for("react.portal"),x=Symbol.for("react.fragment"),de=Symbol.for("react.strict_mode"),se=Symbol.for("react.profiler"),ce=Symbol.for("react.consumer"),ot=Symbol.for("react.context"),Ze=Symbol.for("react.forward_ref"),Oe=Symbol.for("react.suspense"),At=Symbol.for("react.suspense_list"),Lt=Symbol.for("react.memo"),Jt=Symbol.for("react.lazy"),il=Symbol.for("react.activity"),dl=Symbol.for("react.view_transition"),Cl=Symbol.iterator,Ol={},xt={isMounted:function(){return!1},enqueueForceUpdate:function(f){c(f,"forceUpdate")},enqueueReplaceState:function(f){c(f,"replaceState")},enqueueSetState:function(f){c(f,"setState")}},Ra=Object.assign,co={};Object.freeze(co),u.prototype.isReactComponent={},u.prototype.setState=function(f,J){if(typeof f!=="object"&&typeof f!=="function"&&f!=null)throw Error("takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,f,J,"setState")},u.prototype.forceUpdate=function(f){this.updater.enqueueForceUpdate(this,f,"forceUpdate")};var Wt={isMounted:["isMounted","Instead, make sure to clean up subscriptions and pending requests in componentWillUnmount to prevent memory leaks."],replaceState:["replaceState","Refactor your code to use setState instead (see https://github.com/facebook/react/issues/3236)."]};for(gt in Wt)Wt.hasOwnProperty(gt)&&o(gt,Wt[gt]);D.prototype=u.prototype,Wt=b.prototype=new D,Wt.constructor=b,Ra(Wt,u.prototype),Wt.isPureReactComponent=!0;var Jn=Array.isArray,xn=Symbol.for("react.client.reference"),Se={H:null,A:null,T:null,S:null,actQueue:null,asyncTransitions:0,isBatchingLegacy:!1,didScheduleLegacyUpdate:!1,didUsePromise:!1,thrownErrors:[],getCurrentStack:null,recentlyCreatedOwnerStacks:0},te=Object.prototype.hasOwnProperty,gn=console.createTask?console.createTask:function(){return null};Wt={react_stack_bottom_frame:function(f){return f()}};var Zo,ko,$o={},nt=Wt.react_stack_bottom_frame.bind(Wt,I)(),Xn=gn(S(I)),Wo=!1,Rr=/\/+/g,ut=typeof reportError==="function"?reportError:function(f){if(typeof window==="object"&&typeof window.ErrorEvent==="function"){var J=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof f==="object"&&f!==null&&typeof f.message==="string"?String(f.message):String(f),error:f});if(!window.dispatchEvent(J))return}else if(typeof process==="object"&&typeof process.emit==="function"){process.emit("uncaughtException",f);return}console.error(f)},Q0=!1,Ua=null,V=0,Be=!1,Ve=!1,jt=typeof queueMicrotask==="function"?function(f){queueMicrotask(function(){return queueMicrotask(f)})}:je;Wt=Object.freeze({__proto__:null,c:function(f){return W().useMemoCache(f)}});var gt={map:Z,forEach:function(f,J,K){Z(f,function(){J.apply(this,arguments)},K)},count:function(f){var J=0;return Z(f,function(){J++}),J},toArray:function(f){return Z(f,function(J){return J})||[]},only:function(f){if(!w(f))throw Error("React.Children.only expected to receive a single React element child.");return f}};JR.Activity=il,JR.Children=gt,JR.Component=u,JR.Fragment=x,JR.Profiler=se,JR.PureComponent=b,JR.StrictMode=de,JR.Suspense=Oe,JR.ViewTransition=dl,JR.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=Se,JR.__COMPILER_RUNTIME=Wt,JR.act=function(f){var J=Se.actQueue,K=V;V++;var j=Se.actQueue=J!==null?J:[],oe=!1;try{var at=f()}catch(et){Se.thrownErrors.push(et)}if(0<Se.thrownErrors.length)throw be(J,K),f=z(Se.thrownErrors),Se.thrownErrors.length=0,f;if(at!==null&&typeof at==="object"&&typeof at.then==="function"){var De=at;return jt(function(){oe||Be||(Be=!0,console.error("You called act(async () => ...) without await. This could lead to unexpected testing behaviour, interleaving multiple act calls and mixing their scopes. You should - await act(async () => ...);"))}),{then:function(et,Fl){oe=!0,De.then(function(uo){if(be(J,K),K===0){try{Ce(j),je(function(){return fe(uo,et,Fl)})}catch(J0){Se.thrownErrors.push(J0)}if(0<Se.thrownErrors.length){var lc=z(Se.thrownErrors);Se.thrownErrors.length=0,Fl(lc)}}else et(uo)},function(uo){be(J,K),0<Se.thrownErrors.length?(uo=z(Se.thrownErrors),Se.thrownErrors.length=0,Fl(uo)):Fl(uo)})}}}var Qe=at;if(be(J,K),K===0&&(Ce(j),j.length!==0&&jt(function(){oe||Be||(Be=!0,console.error("A component suspended inside an `act` scope, but the `act` call was not awaited. When testing React components that depend on asynchronous data, you must await the result:\n\nawait act(() => ...)"))}),Se.actQueue=null),0<Se.thrownErrors.length)throw f=z(Se.thrownErrors),Se.thrownErrors.length=0,f;return{then:function(et,Fl){oe=!0,K===0?(Se.actQueue=j,je(function(){return fe(Qe,et,Fl)})):et(Qe)}}},JR.addTransitionType=He,JR.cache=function(f){return function(){return f.apply(null,arguments)}},JR.cacheSignal=function(){return null},JR.captureOwnerStack=function(){var f=Se.getCurrentStack;return f===null?null:f()},JR.cloneElement=function(f,J,K){if(f===null||f===void 0)throw Error("The argument must be a React element, but you passed "+f+".");var j=Ra({},f.props),{key:oe,_owner:at}=f;if(J!=null){var De;e:{if(te.call(J,"ref")&&(De=Object.getOwnPropertyDescriptor(J,"ref").get)&&De.isReactWarning){De=!1;break e}De=J.ref!==void 0}De&&(at=R()),H(J)&&(L(J.key),oe=""+J.key);for(Qe in J)!te.call(J,Qe)||Qe==="key"||Qe==="__self"||Qe==="__source"||Qe==="ref"&&J.ref===void 0||(j[Qe]=J[Qe])}var Qe=arguments.length-2;if(Qe===1)j.children=K;else if(1<Qe){De=Array(Qe);for(var et=0;et<Qe;et++)De[et]=arguments[et+2];j.children=De}j=g(f.type,oe,j,at,f._debugStack,f._debugTask);for(oe=2;oe<arguments.length;oe++)ee(arguments[oe]);return j},JR.createContext=function(f){return f={$$typeof:ot,_currentValue:f,_currentValue2:f,_threadCount:0,Provider:null,Consumer:null},f.Provider=f,f.Consumer={$$typeof:ce,_context:f},f._currentRenderer=null,f._currentRenderer2=null,f},JR.createElement=function(f,J,K){for(var j=2;j<arguments.length;j++)ee(arguments[j]);var oe;j={};var at=null;if(J!=null)for(oe in ko||!("__self"in J)||"key"in J||(ko=!0,console.warn("Your app (or one of its dependencies) is using an outdated JSX transform. Update to the modern JSX transform for faster performance: https://react.dev/link/new-jsx-transform")),H(J)&&(L(J.key),at=""+J.key),J)te.call(J,oe)&&oe!=="key"&&oe!=="__self"&&oe!=="__source"&&(j[oe]=J[oe]);var De=arguments.length-2;if(De===1)j.children=K;else if(1<De){for(var Qe=Array(De),et=0;et<De;et++)Qe[et]=arguments[et+2];Object.freeze&&Object.freeze(Qe),j.children=Qe}if(f&&f.defaultProps)for(oe in De=f.defaultProps,De)j[oe]===void 0&&(j[oe]=De[oe]);return at&&N(j,typeof f==="function"?f.displayName||f.name||"Unknown":f),(oe=1e4>Se.recentlyCreatedOwnerStacks++)?(Qe=Error.stackTraceLimit,Error.stackTraceLimit=10,De=Error("react-stack-top-frame"),Error.stackTraceLimit=Qe):De=nt,g(f,at,j,R(),De,oe?gn(S(f)):Xn)},JR.createRef=function(){var f={current:null};return Object.seal(f),f},JR.forwardRef=function(f){f!=null&&f.$$typeof===Lt?console.error("forwardRef requires a render function but received a `memo` component. Instead of forwardRef(memo(...)), use memo(forwardRef(...))."):typeof f!=="function"?console.error("forwardRef requires a render function but was given %s.",f===null?"null":typeof f):f.length!==0&&f.length!==2&&console.error("forwardRef render functions accept exactly two parameters: props and ref. %s",f.length===1?"Did you forget to use the ref parameter?":"Any additional parameter will be undefined."),f!=null&&f.defaultProps!=null&&console.error("forwardRef render functions do not support defaultProps. Did you accidentally pass a React component?");var J={$$typeof:Ze,render:f},K;return Object.defineProperty(J,"displayName",{enumerable:!1,configurable:!0,get:function(){return K},set:function(j){K=j,f.name||f.displayName||(Object.defineProperty(f,"name",{value:j}),f.displayName=j)}}),J},JR.isValidElement=w,JR.lazy=function(f){f={_status:-1,_result:f};var J={$$typeof:Jt,_payload:f,_init:ne},K={name:"lazy",start:-1,end:-1,value:null,owner:null,debugStack:Error("react-stack-top-frame"),debugTask:console.createTask?console.createTask("lazy()"):null};return f._ioInfo=K,J._debugInfo=[{awaited:K}],J},JR.memo=function(f,J){f==null&&console.error("memo: The first argument must be a component. Instead received: %s",f===null?"null":typeof f),J={$$typeof:Lt,type:f,compare:J===void 0?null:J};var K;return Object.defineProperty(J,"displayName",{enumerable:!1,configurable:!0,get:function(){return K},set:function(j){K=j,f.name||f.displayName||(Object.defineProperty(f,"name",{value:j}),f.displayName=j)}}),J},JR.startTransition=Ye,JR.unstable_useCacheRefresh=function(){return W().useCacheRefresh()},JR.use=function(f){return W().use(f)},JR.useActionState=function(f,J,K){return W().useActionState(f,J,K)},JR.useCallback=function(f,J){return W().useCallback(f,J)},JR.useContext=function(f){var J=W();return f.$$typeof===ce&&console.error("Calling useContext(Context.Consumer) is not supported and will cause bugs. Did you mean to call useContext(Context) instead?"),J.useContext(f)},JR.useDebugValue=function(f,J){return W().useDebugValue(f,J)},JR.useDeferredValue=function(f,J){return W().useDeferredValue(f,J)},JR.useEffect=function(f,J){return f==null&&console.warn("React Hook useEffect requires an effect callback. Did you forget to pass a callback to the hook?"),W().useEffect(f,J)},JR.useEffectEvent=function(f){return W().useEffectEvent(f)},JR.useId=function(){return W().useId()},JR.useImperativeHandle=function(f,J,K){return W().useImperativeHandle(f,J,K)},JR.useInsertionEffect=function(f,J){return f==null&&console.warn("React Hook useInsertionEffect requires an effect callback. Did you forget to pass a callback to the hook?"),W().useInsertionEffect(f,J)},JR.useLayoutEffect=function(f,J){return f==null&&console.warn("React Hook useLayoutEffect requires an effect callback. Did you forget to pass a callback to the hook?"),W().useLayoutEffect(f,J)},JR.useMemo=function(f,J){return W().useMemo(f,J)},JR.useOptimistic=function(f,J){return W().useOptimistic(f,J)},JR.useReducer=function(f,J,K){return W().useReducer(f,J,K)},JR.useRef=function(f){return W().useRef(f)},JR.useState=function(f){return W().useState(f)},JR.useSyncExternalStore=function(f,J,K){return W().useSyncExternalStore(f,J,K)},JR.useTransition=function(){return W().useTransition()},JR.version="19.3.1",typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop==="function"&&__REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(Error())})()});var RI=A0(function(xR){var fb=Te(kt());(function(){function o(){}function i(I){return""+I}function c(I,H,N){var X=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;if(X==null)X=null;else if(X===S)X=S;else{try{i(X);var g=!1}catch(Y){g=!0}g&&(console.error("The provided key is an unsupported type %s. This value must be coerced to a string before using it here.",typeof Symbol==="function"&&Symbol.toStringTag&&X[Symbol.toStringTag]||X.constructor.name||"Object"),i(X)),X=""+X}return{$$typeof:L,key:X,children:I,containerInfo:H,implementation:N}}function u(I,H){if(I==="font")return"";if(typeof H==="string")return H==="use-credentials"?H:""}function D(I){return I===null?"`null`":I===void 0?"`undefined`":I===""?"an empty string":'something with type "'+typeof I+'"'}function b(I){return I===null?"`null`":I===void 0?"`undefined`":I===""?"an empty string":typeof I==="string"?JSON.stringify(I):typeof I==="number"?"`"+I+"`":'something with type "'+typeof I+'"'}function A(){var I=R.H;return I===null&&console.error(`Invalid hook call. Hooks can only be called inside of the body of a function component. This could happen for one of the following reasons:
1. You might have mismatching versions of React and the renderer (such as React DOM)
2. You might be breaking the Rules of Hooks
3. You might have more than one copy of React in the same app
See https://react.dev/link/invalid-hook-call for tips about how to debug and fix this problem.`),I}typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart==="function"&&__REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(Error());var B={d:{f:o,r:function(){throw Error("Invalid form element. requestFormReset must be passed a form that was rendered by React.")},D:o,C:o,L:o,m:o,X:o,S:o,M:o},p:0,findDOMNode:null},L=Symbol.for("react.portal"),y=Symbol.for("react.recoverable"),S=Symbol.for("react.optimistic_key"),R=fb.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;typeof Map==="function"&&Map.prototype!=null&&typeof Map.prototype.forEach==="function"&&typeof Set==="function"&&Set.prototype!=null&&typeof Set.prototype.clear==="function"&&typeof Set.prototype.forEach==="function"||console.error("React depends on Map and Set built-in types. Make sure that you load a polyfill in older browsers. https://reactjs.org/link/react-polyfills"),xR.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=B,xR.browser=function(I){return{$$typeof:y,_reason:I}},xR.createPortal=function(I,H){var N=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!H||H.nodeType!==1&&H.nodeType!==9&&H.nodeType!==11)throw Error("Target container is not a DOM element.");return c(I,H,null,N)},xR.flushSync=function(I){var H=R.T,N=B.p;try{if(R.T=null,B.p=2,I)return I()}finally{R.T=H,B.p=N,B.d.f()&&console.error("flushSync was called from inside a lifecycle method. React cannot flush when React is already rendering. Consider moving this call to a scheduler task or micro task.")}},xR.preconnect=function(I,H){typeof I==="string"&&I?H!=null&&typeof H!=="object"?console.error("ReactDOM.preconnect(): Expected the `options` argument (second) to be an object but encountered %s instead. The only supported option at this time is `crossOrigin` which accepts a string.",b(H)):H!=null&&typeof H.crossOrigin!=="string"&&console.error("ReactDOM.preconnect(): Expected the `crossOrigin` option (second argument) to be a string but encountered %s instead. Try removing this option or passing a string value instead.",D(H.crossOrigin)):console.error("ReactDOM.preconnect(): Expected the `href` argument (first) to be a non-empty string but encountered %s instead.",D(I)),typeof I==="string"&&(H?(H=H.crossOrigin,H=typeof H==="string"?H==="use-credentials"?H:"":void 0):H=null,B.d.C(I,H))},xR.prefetchDNS=function(I){if(typeof I!=="string"||!I)console.error("ReactDOM.prefetchDNS(): Expected the `href` argument (first) to be a non-empty string but encountered %s instead.",D(I));else if(1<arguments.length){var H=arguments[1];typeof H==="object"&&H.hasOwnProperty("crossOrigin")?console.error("ReactDOM.prefetchDNS(): Expected only one argument, `href`, but encountered %s as a second argument instead. This argument is reserved for future options and is currently disallowed. It looks like the you are attempting to set a crossOrigin property for this DNS lookup hint. Browsers do not perform DNS queries using CORS and setting this attribute on the resource hint has no effect. Try calling ReactDOM.prefetchDNS() with just a single string argument, `href`.",b(H)):console.error("ReactDOM.prefetchDNS(): Expected only one argument, `href`, but encountered %s as a second argument instead. This argument is reserved for future options and is currently disallowed. Try calling ReactDOM.prefetchDNS() with just a single string argument, `href`.",b(H))}typeof I==="string"&&B.d.D(I)},xR.preinit=function(I,H){if(typeof I==="string"&&I?H==null||typeof H!=="object"?console.error("ReactDOM.preinit(): Expected the `options` argument (second) to be an object with an `as` property describing the type of resource to be preinitialized but encountered %s instead.",b(H)):H.as!=="style"&&H.as!=="script"&&console.error('ReactDOM.preinit(): Expected the `as` property in the `options` argument (second) to contain a valid value describing the type of resource to be preinitialized but encountered %s instead. Valid values for `as` are "style" and "script".',b(H.as)):console.error("ReactDOM.preinit(): Expected the `href` argument (first) to be a non-empty string but encountered %s instead.",D(I)),typeof I==="string"&&H&&typeof H.as==="string"){var N=H.as,X=u(N,H.crossOrigin),g=typeof H.integrity==="string"?H.integrity:void 0,Y=typeof H.fetchPriority==="string"?H.fetchPriority:void 0;N==="style"?B.d.S(I,typeof H.precedence==="string"?H.precedence:void 0,{crossOrigin:X,integrity:g,fetchPriority:Y}):N==="script"&&B.d.X(I,{crossOrigin:X,integrity:g,fetchPriority:Y,nonce:typeof H.nonce==="string"?H.nonce:void 0})}},xR.preinitModule=function(I,H){var N="";if(typeof I==="string"&&I||(N+=" The `href` argument encountered was "+D(I)+"."),H!==void 0&&typeof H!=="object"?N+=" The `options` argument encountered was "+D(H)+".":H&&("as"in H)&&H.as!=="script"&&(N+=" The `as` option encountered was "+b(H.as)+"."),N)console.error("ReactDOM.preinitModule(): Expected up to two arguments, a non-empty `href` string and, optionally, an `options` object with a valid `as` property.%s",N);else switch(N=H&&typeof H.as==="string"?H.as:"script",N){case"script":break;default:N=b(N),console.error('ReactDOM.preinitModule(): Currently the only supported "as" type for this function is "script" but received "%s" instead. This warning was generated for `href` "%s". In the future other module types will be supported, aligning with the import-attributes proposal. Learn more here: (https://github.com/tc39/proposal-import-attributes)',N,I)}if(typeof I==="string")if(typeof H==="object"&&H!==null){if(H.as==null||H.as==="script")N=u(H.as,H.crossOrigin),B.d.M(I,{crossOrigin:N,integrity:typeof H.integrity==="string"?H.integrity:void 0,nonce:typeof H.nonce==="string"?H.nonce:void 0,fetchPriority:typeof H.fetchPriority==="string"?H.fetchPriority:void 0})}else H==null&&B.d.M(I)},xR.preload=function(I,H){var N="";if(typeof I==="string"&&I||(N+=" The `href` argument encountered was "+D(I)+"."),H==null||typeof H!=="object"?N+=" The `options` argument encountered was "+D(H)+".":typeof H.as==="string"&&H.as||(N+=" The `as` option encountered was "+D(H.as)+"."),N&&console.error('ReactDOM.preload(): Expected two arguments, a non-empty `href` string and an `options` object with an `as` property valid for a `<link rel="preload" as="..." />` tag.%s',N),typeof I==="string"&&typeof H==="object"&&H!==null&&typeof H.as==="string"){N=H.as;var X=u(N,H.crossOrigin);B.d.L(I,N,{crossOrigin:X,integrity:typeof H.integrity==="string"?H.integrity:void 0,nonce:typeof H.nonce==="string"?H.nonce:void 0,type:typeof H.type==="string"?H.type:void 0,fetchPriority:typeof H.fetchPriority==="string"?H.fetchPriority:void 0,referrerPolicy:typeof H.referrerPolicy==="string"?H.referrerPolicy:void 0,imageSrcSet:typeof H.imageSrcSet==="string"?H.imageSrcSet:void 0,imageSizes:typeof H.imageSizes==="string"?H.imageSizes:void 0,media:typeof H.media==="string"?H.media:void 0})}},xR.preloadModule=function(I,H){var N="";typeof I==="string"&&I||(N+=" The `href` argument encountered was "+D(I)+"."),H!==void 0&&typeof H!=="object"?N+=" The `options` argument encountered was "+D(H)+".":H&&("as"in H)&&typeof H.as!=="string"&&(N+=" The `as` option encountered was "+D(H.as)+"."),N&&console.error('ReactDOM.preloadModule(): Expected two arguments, a non-empty `href` string and, optionally, an `options` object with an `as` property valid for a `<link rel="modulepreload" as="..." />` tag.%s',N),typeof I==="string"&&(H?(N=u(H.as,H.crossOrigin),B.d.m(I,{as:typeof H.as==="string"&&H.as!=="script"?H.as:void 0,crossOrigin:N,integrity:typeof H.integrity==="string"?H.integrity:void 0,nonce:typeof H.nonce==="string"?H.nonce:void 0,fetchPriority:typeof H.fetchPriority==="string"?H.fetchPriority:void 0})):B.d.m(I))},xR.requestFormReset=function(I){B.d.r(I)},xR.unstable_batchedUpdates=function(I,H){return I(H)},xR.useFormState=function(I,H,N){return A().useFormState(I,H,N)},xR.useFormStatus=function(){return A().useHostTransitionStatus()},xR.version="19.3.1",typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop==="function"&&__REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(Error())})()});var yI=A0(function(gR,Su){Su.exports=Te(RI())});var SI=A0(function(XR){var tt=Te(TI()),ji=Te(kt()),Bb=Te(yI());(function(){function o(e,t){for(e=e.memoizedState;e!==null&&0<t;)e=e.next,t--;return e}function i(e,t,a,l){if(a>=t.length)return l;var n=t[a],r=ta(e)?e.slice():ge({},e);return r[n]=i(e[n],t,a+1,l),r}function c(e,t,a){if(t.length!==a.length)console.warn("copyWithRename() expects paths of the same length");else{for(var l=0;l<a.length-1;l++)if(t[l]!==a[l]){console.warn("copyWithRename() expects paths to be the same except for the deepest key");return}return u(e,t,a,0)}}function u(e,t,a,l){var n=t[l],r=ta(e)?e.slice():ge({},e);return l+1===t.length?(r[a[l]]=r[n],ta(r)?r.splice(n,1):delete r[n]):r[n]=u(e[n],t,a,l+1),r}function D(e,t,a){var l=t[a],n=ta(e)?e.slice():ge({},e);if(a+1===t.length)return ta(n)?n.splice(l,1):delete n[l],n;return n[l]=D(e[l],t,a+1),n}function b(){return!1}function A(){return null}function B(){console.error("Do not call Hooks inside useEffect(...), useMemo(...), or other built-in Hooks. You can only call Hooks at the top level of your React function. For more information, see https://react.dev/link/rules-of-hooks")}function L(){console.error("Context can only be read while React is rendering. In classes, you can read it in the render method or getDerivedStateFromProps. In function components, you can read it directly in the function body, but not inside Hooks like useReducer() or useMemo().")}function y(){}function S(){}function R(e){var t=[];return e.forEach(function(a){t.push(a)}),t.sort().join(", ")}function I(e,t,a,l){return new qC(e,t,a,l)}function H(e,t){e.context===nr&&(yp(e.current,2,t,e,null,null),k0())}function N(e,t){if(pn!==null){var a=t.staleFamilies;t=t.updatedFamilies,Jd(),rB(e.current,t,a),k0()}}function X(e){pn=e}function g(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function Y(e){for(var t=e,a=t;a&&!a.alternate;)t=a,(t.flags&4098)!==0&&(e=t.return),a=t.return;for(;t.return;)t=t.return;return t.tag===3?e:null}function ee(e){if(e.tag===13){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function w(e){if(e.tag===31){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function _(e){if(Y(e)!==e)throw Error("Unable to find node on an unmounted component.")}function ie(e){var t=e.alternate;if(!t){if(t=Y(e),t===null)throw Error("Unable to find node on an unmounted component.");return t!==e?null:e}for(var a=e,l=t;;){var n=a.return;if(n===null)break;var r=n.alternate;if(r===null){if(l=n.return,l!==null){a=l;continue}break}if(n.child===r.child){for(r=n.child;r;){if(r===a)return _(n),e;if(r===l)return _(n),t;r=r.sibling}throw Error("Unable to find node on an unmounted component.")}if(a.return!==l.return)a=n,l=r;else{for(var d=!1,s=n.child;s;){if(s===a){d=!0,a=n,l=r;break}if(s===l){d=!0,l=n,a=r;break}s=s.sibling}if(!d){for(s=r.child;s;){if(s===a){d=!0,a=r,l=n;break}if(s===l){d=!0,l=r,a=n;break}s=s.sibling}if(!d)throw Error("Child was not found in either parent set. This indicates a bug in React related to the return pointer. Please file an issue.")}}if(a.alternate!==l)throw Error("Return fibers should always be each others' alternates. This error is likely caused by a bug in React. Please file an issue.")}if(a.tag!==3)throw Error("Unable to find node on an unmounted component.");return a.stateNode.current===a?e:t}function re(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e;for(e=e.child;e!==null;){if(t=re(e),t!==null)return t;e=e.sibling}return null}function le(e,t,a,l,n){Z(e.child,!1,t,a,l,n)}function Z(e,t,a,l,n,r){for(;e!==null;){if((e.tag===5||e.tag===27||e.tag===6)&&a(e,l,n,r)||(e.tag!==22||e.memoizedState===null)&&(t||e.tag!==5&&e.tag!==27)&&Z(e.child,t,a,l,n,r))return!0;e=e.sibling}return!1}function ne(e){for(e=e.return;e!==null;){if(e.tag===3||e.tag===5||e.tag===27)return e;e=e.return}return null}function W(e){var t=!1;for(e=e.return;e!==null;){if(e.tag===4&&(t=!0),e.tag===3||e.tag===5||e.tag===27)break;e=e.return}return t}function We(e){var t=[null,null],a=ne(e);if(a===null)return t;return Ye(t,e,a.child,{foundSelf:!1}),t}function Ye(e,t,a,l){for(;a!==null;){if(a===t)l.foundSelf=!0;else if(a.tag===5||a.tag===27||a.tag===6){if(l.foundSelf)return e[1]=a,!0;e[0]=a}else if((a.tag!==22||a.memoizedState===null)&&Ye(e,t,a.child,l))return!0;a=a.sibling}return!1}function He(e){switch(e.tag){case 5:case 27:case 6:return e.stateNode;case 3:return e.stateNode.containerInfo;default:throw Error("Expected to find a host node. This is a bug in React.")}}function je(e,t,a){return e===a?!0:e===t?(ni=e,!0):!1}function z(e,t,a){return e===a?(Xp=e,!1):e===t?(Xp!==null&&(ni=e),!0):!1}function be(e){if(e===null)return null;do e=e===null?null:e.return;while(e&&e.tag!==5&&e.tag!==27&&e.tag!==3);return e?e:null}function fe(e,t,a){for(var l=0,n=e;n;n=a(n))l++;n=0;for(var r=t;r;r=a(r))n++;for(;0<l-n;)e=a(e),l--;for(;0<n-l;)t=a(t),n--;for(;l--;){if(e===t||t!==null&&e===t.alternate)return e;e=a(e),t=a(t)}return null}function Ce(e){if(e===null||typeof e!=="object")return null;return e=qP&&e[qP]||e["@@iterator"],typeof e==="function"?e:null}function ue(e){if(e==null)return null;if(typeof e==="function")return e.$$typeof===JF?null:e.displayName||e.name||null;if(typeof e==="string")return e;switch(e){case ii:return"Fragment";case Mp:return"Profiler";case f$:return"StrictMode";case Np:return"Suspense";case vp:return"SuspenseList";case Yp:return"Activity";case Gp:return"ViewTransition"}if(typeof e==="object")switch(typeof e.tag==="number"&&console.error("Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue."),e.$$typeof){case ri:return"Portal";case Zl:return e.displayName||"Context";case qp:return(e._context.displayName||"Context")+".Consumer";case B$:var t=e.render;return e=e.displayName,e||(e=t.displayName||t.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case A$:return t=e.displayName||null,t!==null?t:ue(e.type)||"Memo";case za:t=e._payload,e=e._init;try{return ue(e(t))}catch(a){}}return null}function $t(e){return typeof e.tag==="number"?x(e):typeof e.name==="string"?e.name:null}function x(e){var t=e.type;switch(e.tag){case 31:return"Activity";case 24:return"Cache";case 9:return(t._context.displayName||"Context")+".Consumer";case 10:return t.displayName||"Context";case 18:return"DehydratedFragment";case 11:return e=t.render,e=e.displayName||e.name||"",t.displayName||(e!==""?"ForwardRef("+e+")":"ForwardRef");case 7:return"Fragment";case 26:case 27:case 5:return t;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return ue(t);case 8:return t===f$?"StrictMode":"Mode";case 22:if(e.return!==null)return x(e.return);break;case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 30:return"ViewTransition";case 1:case 0:case 14:case 15:if(typeof t==="function")return t.displayName||t.name||null;if(typeof t==="string")return t;break;case 29:if(t=e._debugInfo,t!=null){for(var a=t.length-1;0<=a;a--)if(typeof t[a].name==="string")return t[a].name}if(e.return!==null)return x(e.return)}return null}function de(e){return{current:e}}function se(e,t){0>cn?console.error("Unexpected pop."):(t!==Up[cn]&&console.error("Unexpected Fiber popped."),e.current=wp[cn],wp[cn]=null,Up[cn]=null,cn--)}function ce(e,t,a){cn++,wp[cn]=e.current,Up[cn]=a,e.current=t}function ot(e){return e===null&&console.error("Expected host context to exist. This error is likely caused by a bug in React. Please file an issue."),e}function Ze(e,t){ce(Wn,t,e),ce(Od,e,e),ce(kn,null,e);var a=t.nodeType;switch(a){case 9:case 11:a=a===9?"#document":"#fragment",t=(t=t.documentElement)?(t=t.namespaceURI)?KH(t):En:En;break;default:if(a=t.tagName,t=t.namespaceURI)t=KH(t),t=jH(t,a);else switch(a){case"svg":t=wi;break;case"math":t=Iu;break;default:t=En}}a=a.toLowerCase(),a=Rf(null,a),a={context:t,ancestorInfo:a},se(kn,e),ce(kn,a,e)}function Oe(e){se(kn,e),se(Od,e),se(Wn,e)}function At(){return ot(kn.current)}function Lt(e){var t=e.memoizedState;t!==null&&(Oi._currentValue=t.memoizedState,ce(H$,e,e)),t=ot(kn.current);var a=e.type,l=jH(t.context,a);a=Rf(t.ancestorInfo,a),l={context:l,ancestorInfo:a},t!==l&&(ce(Od,e,e),ce(kn,l,e))}function Jt(e){Od.current===e&&(se(kn,e),se(Od,e)),H$.current===e&&(se(H$,e),Oi._currentValue=B0)}function il(){}function dl(){if(zd===0){NP=console.log,vP=console.info,YP=console.warn,GP=console.error,wP=console.group,UP=console.groupCollapsed,OP=console.groupEnd;var e={configurable:!0,enumerable:!0,value:il,writable:!0};Object.defineProperties(console,{info:e,log:e,warn:e,error:e,group:e,groupCollapsed:e,groupEnd:e})}zd++}function Cl(){if(zd--,zd===0){var e={configurable:!0,enumerable:!0,writable:!0};Object.defineProperties(console,{log:ge({},e,{value:NP}),info:ge({},e,{value:vP}),warn:ge({},e,{value:YP}),error:ge({},e,{value:GP}),group:ge({},e,{value:wP}),groupCollapsed:ge({},e,{value:UP}),groupEnd:ge({},e,{value:OP})})}0>zd&&console.error("disabledDepth fell below zero. This is a bug in React. Please file an issue.")}function Ol(e){var t=Error.prepareStackTrace;if(Error.prepareStackTrace=void 0,e=e.stack,Error.prepareStackTrace=t,e.startsWith(`Error: react-stack-top-frame
`)&&(e=e.slice(29)),t=e.indexOf(`
`),t!==-1&&(e=e.slice(t+1)),t=e.indexOf("react_stack_bottom_frame"),t!==-1&&(t=e.lastIndexOf(`
`,t)),t!==-1)e=e.slice(0,t);else return"";return e}function xt(e){if(Op===void 0)try{throw Error()}catch(a){var t=a.stack.trim().match(/\n( *(at )?)/);Op=t&&t[1]||"",zP=-1<a.stack.indexOf(`
    at`)?" (<anonymous>)":-1<a.stack.indexOf("@")?"@unknown:0:0":""}return`
`+Op+e+zP}function Ra(e,t){if(!e||zp)return"";var a=Kp.get(e);if(a!==void 0)return a;zp=!0,a=Error.prepareStackTrace,Error.prepareStackTrace=void 0;var l=null;l=v.H,v.H=null,dl();try{var n={DetermineComponentFrameRoot:function(){try{if(t){var C=function(){throw Error()};if(Object.defineProperty(C.prototype,"props",{set:function(){throw Error()}}),typeof Reflect==="object"&&Reflect.construct){try{Reflect.construct(C,[])}catch(ae){var Q=ae}Reflect.construct(e,[],C)}else{try{C.call()}catch(ae){Q=ae}C=!1;try{var G=Object.getOwnPropertyDescriptor(e.prototype,"props");Object.defineProperty(e.prototype,"props",{configurable:!0,set:function(){throw Error()}}),C=!0,new e}finally{C&&(G!==void 0?Object.defineProperty(e.prototype,"props",G):delete e.prototype.props)}}}else{try{throw Error()}catch(ae){Q=ae}(C=e())&&typeof C.catch==="function"&&C.catch(function(){})}}catch(ae){if(ae&&Q&&typeof ae.stack==="string")return[ae.stack,Q.stack]}return[null,null]}};n.DetermineComponentFrameRoot.displayName="DetermineComponentFrameRoot";var r=Object.getOwnPropertyDescriptor(n.DetermineComponentFrameRoot,"name");r&&r.configurable&&Object.defineProperty(n.DetermineComponentFrameRoot,"name",{value:"DetermineComponentFrameRoot"});var d=n.DetermineComponentFrameRoot(),s=d[0],p=d[1];if(s&&p){var h=s.split(`
`),P=p.split(`
`);for(d=r=0;r<h.length&&!h[r].includes("DetermineComponentFrameRoot");)r++;for(;d<P.length&&!P[d].includes("DetermineComponentFrameRoot");)d++;if(r===h.length||d===P.length)for(r=h.length-1,d=P.length-1;1<=r&&0<=d&&h[r]!==P[d];)d--;for(;1<=r&&0<=d;r--,d--)if(h[r]!==P[d]){if(r!==1||d!==1)do if(r--,d--,0>d||h[r]!==P[d]){var F=`
`+h[r].replace(" at new "," at ");return e.displayName&&F.includes("<anonymous>")&&(F=F.replace("<anonymous>",e.displayName)),typeof e==="function"&&Kp.set(e,F),F}while(1<=r&&0<=d);break}}}finally{zp=!1,v.H=l,Cl(),Error.prepareStackTrace=a}return h=(h=e?e.displayName||e.name:"")?xt(h):"",typeof e==="function"&&Kp.set(e,h),h}function co(e,t){switch(e.tag){case 26:case 27:case 5:return xt(e.type);case 16:return xt("Lazy");case 13:return e.child!==t&&t!==null?xt("Suspense Fallback"):xt("Suspense");case 19:return xt("SuspenseList");case 0:case 15:return Ra(e.type,!1);case 11:return Ra(e.type.render,!1);case 1:return Ra(e.type,!0);case 31:return xt("Activity");case 30:return xt("ViewTransition");default:return""}}function Wt(e){try{var t="",a=null;do{t+=co(e,a);var l=e._debugInfo;if(l)for(var n=l.length-1;0<=n;n--){var r=l[n];if(typeof r.name==="string"){var d=t;e:{var{name:s,env:p,debugLocation:h}=r;if(h!=null){var P=Ol(h),F=P.lastIndexOf(`
`),C=F===-1?P:P.slice(F+1);if(C.indexOf(s)!==-1){var Q=`
`+C;break e}}Q=xt(s+(p?" ["+p+"]":""))}t=d+Q}}a=e,e=e.return}while(e);return t}catch(G){return`
Error generating stack: `+G.message+`
`+G.stack}}function Jn(e){return(e=e?e.displayName||e.name:"")?xt(e):""}function xn(){if(Bl===null)return null;var e=Bl._debugOwner;return e!=null?$t(e):null}function Se(){if(Bl===null)return"";var e=Bl;try{var t="";switch(e.tag===6&&(e=e.return),e.tag){case 26:case 27:case 5:t+=xt(e.type);break;case 13:t+=xt("Suspense");break;case 19:t+=xt("SuspenseList");break;case 31:t+=xt("Activity");break;case 30:t+=xt("ViewTransition");break;case 0:case 15:case 1:e._debugOwner||t!==""||(t+=Jn(e.type));break;case 11:e._debugOwner||t!==""||(t+=Jn(e.type.render))}for(;e;)if(typeof e.tag==="number"){var a=e;e=a._debugOwner;var l=a._debugStack;if(e&&l){var n=Ol(l);n!==""&&(t+=`
`+n)}}else if(e.debugStack!=null){var r=e.debugStack;(e=e.owner)&&r&&(t+=`
`+Ol(r))}else break;var d=t}catch(s){d=`
Error generating stack: `+s.message+`
`+s.stack}return d}function te(e,t,a,l,n,r,d){var s=Bl;gn(e);try{return e!==null&&e._debugTask?e._debugTask.run(t.bind(null,a,l,n,r,d)):t(a,l,n,r,d)}finally{gn(s)}throw Error("runWithFiberInDEV should never be called in production. This is a bug in React.")}function gn(e){v.getCurrentStack=e===null?null:Se,yo=!1,Bl=e}function Zo(e){return typeof Symbol==="function"&&Symbol.toStringTag&&e[Symbol.toStringTag]||e.constructor.name||"Object"}function ko(e){try{return $o(e),!1}catch(t){return!0}}function $o(e){return""+e}function nt(e,t){if(ko(e))return console.error("The provided `%s` attribute is an unsupported type %s. This value must be coerced to a string before using it here.",t,Zo(e)),$o(e)}function Xn(e,t){if(ko(e))return console.error("The provided `%s` CSS property is an unsupported type %s. This value must be coerced to a string before using it here.",t,Zo(e)),$o(e)}function Wo(e){if(ko(e))return console.error("Form field values (value, checked, defaultValue, or defaultChecked props) must be strings, not %s. This value must be coerced to a string before using it here.",Zo(e)),$o(e)}function Rr(e){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u")return!1;var t=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(t.isDisabled)return!0;if(!t.supportsFiber)return console.error("The installed version of React DevTools is too old and will not work with the current version of React. Please update React DevTools. https://react.dev/link/react-devtools"),!0;try{si=t.inject(e),La=t}catch(a){console.error("React instrumentation encountered an error: %o.",a)}return t.checkDCE?!0:!1}function ut(e){if(typeof vF==="function"&&YF(e),La&&typeof La.setStrictMode==="function")try{La.setStrictMode(si,e)}catch(t){So||(So=!0,console.error("React instrumentation encountered an error: %o",t))}}function Q0(e){return e>>>=0,e===0?32:31-(GF(e)/wF|0)|0}function Ua(e){var t=e&42;if(t!==0)return t;switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return e&-e;case 262144:case 524288:case 1048576:case 2097152:return e&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return e&62914560;case 67108864:return 67108864;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 0;default:return console.error("Should have found matching lanes. This is a bug in React."),e}}function V(e,t,a){var l=e.pendingLanes;if(l===0)return 0;var n=0,r=e.suspendedLanes,d=e.pingedLanes;e=e.warmLanes;var s=l&134217727;return s!==0?(l=s&~r,l!==0?n=Ua(l):(d&=s,d!==0?n=Ua(d):a||(a=s&~e,a!==0&&(n=Ua(a))))):(s=l&~r,s!==0?n=Ua(s):d!==0?n=Ua(d):a||(a=l&~e,a!==0&&(n=Ua(a)))),n===0?0:t!==0&&t!==n&&(t&r)===0&&(r=n&-n,a=t&-t,r>=a||r===32&&(a&4194048)!==0)?t:n}function Be(e,t){return(e.pendingLanes&~(e.suspendedLanes&~e.pingedLanes)&t)===0}function Ve(e,t){(t&8)!==0&&(t|=t&32);var a=e.entangledLanes;if(a!==0)for(e=e.entanglements,a&=t;0<a;){var l=31-ga(a),n=1<<l;t|=e[l],a&=~n}return t}function jt(e,t){switch(e){case 1:case 2:case 4:case 8:case 64:return t+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5000;case 4194304:case 8388608:case 16777216:case 33554432:return-1;case 67108864:case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return console.error("Should have found matching lanes. This is a bug in React."),-1}}function gt(){var e=I$;return I$<<=1,(I$&62914560)===0&&(I$=4194304),e}function f(e){for(var t=[],a=0;31>a;a++)t.push(e);return t}function J(e,t){e.pendingLanes|=t,t!==268435456&&(e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0)}function K(e,t,a,l,n,r){var d=e.pendingLanes;e.pendingLanes=a,e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0,e.expiredLanes&=a,e.entangledLanes&=a,e.errorRecoveryDisabledLanes&=a,e.shellSuspendCounter=0;var{entanglements:s,expirationTimes:p,hiddenUpdates:h}=e;for(a=d&~a;0<a;){var P=31-ga(a),F=1<<P;s[P]=0,p[P]=-1;var C=h[P];if(C!==null)for(h[P]=null,P=0;P<C.length;P++){var Q=C[P];Q!==null&&(Q.lane&=-536870913)}a&=~F}l!==0&&j(e,l,0),r!==0&&n===0&&e.tag!==0&&(e.suspendedLanes|=r&~(d&~t))}function j(e,t,a){e.pendingLanes|=t,e.suspendedLanes&=~t;var l=31-ga(t);e.entangledLanes|=t,e.entanglements[l]=e.entanglements[l]|1073741824|a&261930}function oe(e,t){var a=e.entangledLanes|=t;for(e=e.entanglements;a;){var l=31-ga(a),n=1<<l;n&t|e[l]&t&&(e[l]|=t),a&=~n}}function at(e,t){var a=t&-t;return a=(a&42)!==0?1:De(a),(a&(e.suspendedLanes|t))!==0?0:a}function De(e){switch(e){case 2:e=1;break;case 8:e=4;break;case 32:e=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:e=128;break;case 268435456:e=134217728;break;default:e=0}return e}function Qe(e,t,a){if(Qo)for(e=e.pendingUpdatersLaneMap;0<a;){var l=31-ga(a),n=1<<l;e[l].add(t),a&=~n}}function et(e,t){if(Qo)for(var a=e.pendingUpdatersLaneMap,l=e.memoizedUpdaters;0<t;){var n=31-ga(t);e=1<<n,n=a[n],0<n.size&&(n.forEach(function(r){var d=r.alternate;d!==null&&l.has(d)||l.add(r)}),n.clear()),t&=~e}}function Fl(e){return e&=-e,Xa!==0&&Xa<e?kl!==0&&kl<e?(e&134217727)!==0?Jo:E$:kl:Xa}function uo(){var e=it.p;if(e!==0)return e;return e=window.event,e===void 0?Jo:SP(e.type)}function lc(e,t){var a=it.p;try{return it.p=e,t()}finally{it.p=a}}function J0(e){delete e[ba],delete e[Ma],delete e[UF],delete e[OF]}function yr(e){var t;if(t=e[ba])return t;for(var a=e.parentNode;a;){if(t=a[er]||a[ba]){if(a=t.alternate,t.child!==null||a!==null&&a.child!==null)for(e=DP(e);e!==null;){if(a=e[ba])return a;e=DP(e)}return t}e=a,a=e.parentNode}return null}function Do(e){if(e=e[ba]||e[er]){var t=e.tag;if(t===5||t===6||t===13||t===31||t===26||t===27||t===3)return e}return null}function dd(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e.stateNode;throw Error("getNodeFromInstance: Invalid argument.")}function x0(e){var t=e[jP];return t||(t=e[jP]={hoistableStyles:new Map,hoistableScripts:new Map}),t}function ia(e){e[Kd]=!0}function uf(e){e[m$]=void 0}function Sr(e,t){g0(e,t),g0(e+"Capture",t)}function g0(e,t){jr[e]&&console.error("EventRegistry: More than one plugin attempted to publish the same registration name, `%s`.",e),jr[e]=t;var a=e.toLowerCase();kp[a]=e,e==="onDoubleClick"&&(kp.ondblclick=e);for(e=0;e<t.length;e++)VP.add(t[e])}function X0(e,t){zF[t.type]||t.onChange||t.onInput||t.readOnly||t.disabled||t.value==null||(e==="select"?console.error("You provided a `value` prop to a form field without an `onChange` handler. This will render a read-only field. If the field should be mutable use `defaultValue`. Otherwise, set `onChange`."):console.error("You provided a `value` prop to a form field without an `onChange` handler. This will render a read-only field. If the field should be mutable use `defaultValue`. Otherwise, set either `onChange` or `readOnly`.")),t.onChange||t.readOnly||t.disabled||t.checked==null||console.error("You provided a `checked` prop to a form field without an `onChange` handler. This will render a read-only field. If the field should be mutable use `defaultChecked`. Otherwise, set either `onChange` or `readOnly`.")}function DD(e){if(Ql.call(ZP,e))return!0;if(Ql.call(_P,e))return!1;if(KF.test(e))return ZP[e]=!0;return _P[e]=!0,console.error("Invalid attribute name: `%s`",e),!1}function Df(){var e=lt;return lt=!1,e}function pf(e,t,a){if(DD(t)){if(!e.hasAttribute(t)){switch(typeof a){case"symbol":case"object":return a;case"function":return a;case"boolean":if(a===!1)return a}return a===void 0?void 0:null}if(e=t.toLowerCase()==="nonce"?e.nonce:e.getAttribute(t),e===""&&a===!0)return!0;return nt(a,t),e===""+a?a:e}}function oc(e,t,a){if(DD(t))if(a===null)e.removeAttribute(t);else{switch(typeof a){case"undefined":case"function":case"symbol":e.removeAttribute(t);return;case"boolean":var l=t.toLowerCase().slice(0,5);if(l!=="data-"&&l!=="aria-"){e.removeAttribute(t);return}}nt(a,t),e.setAttribute(t,a)}}function nc(e,t,a){if(a===null)e.removeAttribute(t);else{switch(typeof a){case"undefined":case"function":case"symbol":case"boolean":e.removeAttribute(t);return}nt(a,t),e.setAttribute(t,a)}}function en(e,t,a,l){if(l===null)e.removeAttribute(a);else{switch(typeof l){case"undefined":case"function":case"symbol":case"boolean":e.removeAttribute(a);return}nt(l,a),e.setAttributeNS(t,a,l)}}function sl(e){switch(typeof e){case"bigint":case"boolean":case"number":case"string":case"undefined":return e;case"object":return Wo(e),e;default:return""}}function hf(e){var t=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(t==="checkbox"||t==="radio")}function fC(e,t,a){var l=Object.getOwnPropertyDescriptor(e.constructor.prototype,t);if(!e.hasOwnProperty(t)&&typeof l<"u"&&typeof l.get==="function"&&typeof l.set==="function"){var{get:n,set:r}=l;return Object.defineProperty(e,t,{configurable:!0,get:function(){return n.call(this)},set:function(d){Wo(d),a=""+d,r.call(this,d)}}),Object.defineProperty(e,t,{enumerable:l.enumerable}),{getValue:function(){return a},setValue:function(d){Wo(d),a=""+d},stopTracking:function(){e._valueTracker=null,delete e[t]}}}}function pD(e){if(!e._valueTracker){var t=hf(e)?"checked":"value";e._valueTracker=fC(e,t,""+e[t])}}function bf(e){if(!e)return!1;var t=e._valueTracker;if(!t)return!0;var a=t.getValue(),l="";return e&&(l=hf(e)?e.checked?"true":"false":e.value),e=l,e!==a?(t.setValue(e),!0):!1}function Tl(e){return e.replace(jF,function(t){return"\\"+t.charCodeAt(0).toString(16)+" "})}function ff(e,t){t.checked===void 0||t.defaultChecked===void 0||WP||(console.error("%s contains an input of type %s with both checked and defaultChecked props. Input elements must be either controlled or uncontrolled (specify either the checked prop, or the defaultChecked prop, but not both). Decide between using a controlled or uncontrolled input element and remove one of these props. More info: https://react.dev/link/controlled-components",xn()||"A component",t.type),WP=!0),t.value===void 0||t.defaultValue===void 0||kP||(console.error("%s contains an input of type %s with both value and defaultValue props. Input elements must be either controlled or uncontrolled (specify either the value prop, or the defaultValue prop, but not both). Decide between using a controlled or uncontrolled input element and remove one of these props. More info: https://react.dev/link/controlled-components",xn()||"A component",t.type),kP=!0)}function hD(e,t,a,l,n,r,d,s){if(e.name="",d!=null&&typeof d!=="function"&&typeof d!=="symbol"&&typeof d!=="boolean"?(nt(d,"type"),e.type=d):e.removeAttribute("type"),t!=null)if(d==="number"){if(t===0&&e.value===""||e.value!=t)e.value=""+sl(t)}else e.value!==""+sl(t)&&(e.value=""+sl(t));else d!=="submit"&&d!=="reset"||e.removeAttribute("value");t!=null?d==="number"&&e.value==t?bD(e,sl(e.value)):bD(e,sl(t)):a!=null?bD(e,sl(a)):l!=null&&e.removeAttribute("value"),n==null&&r!=null&&(e.defaultChecked=!!r),n!=null&&(e.checked=n&&typeof n!=="function"&&typeof n!=="symbol"),s!=null&&typeof s!=="function"&&typeof s!=="symbol"&&typeof s!=="boolean"?(nt(s,"name"),e.name=""+sl(s)):e.removeAttribute("name")}function Bf(e,t,a,l,n,r,d,s){if(r!=null&&typeof r!=="function"&&typeof r!=="symbol"&&typeof r!=="boolean"&&(nt(r,"type"),e.type=r),t!=null||a!=null){if(!(r!=="submit"&&r!=="reset"||t!==void 0&&t!==null)){pD(e);return}a=a!=null?""+sl(a):"",t=t!=null?""+sl(t):a,s||t===e.value||(e.value=t),e.defaultValue=t}l=l!=null?l:n,l=typeof l!=="function"&&typeof l!=="symbol"&&!!l,e.checked=s?e.checked:!!l,e.defaultChecked=!!l,d!=null&&typeof d!=="function"&&typeof d!=="symbol"&&typeof d!=="boolean"&&(nt(d,"name"),e.name=d),pD(e)}function bD(e,t){e.defaultValue!==""+t&&(e.defaultValue=""+t)}function Af(e,t){t.value==null&&(typeof t.children==="object"&&t.children!==null?ji.Children.forEach(t.children,function(a){a==null||typeof a==="string"||typeof a==="number"||typeof a==="bigint"||t2||(t2=!0,console.error("Cannot infer the option value of complex children. Pass a `value` prop or use a plain string as children to <option>."))}):t.dangerouslySetInnerHTML==null||a2||(a2=!0,console.error("Pass a `value` prop if you set dangerouslyInnerHTML so React knows which value should be selected."))),t.selected==null||e2||(console.error("Use the `defaultValue` or `value` props on <select> instead of setting `selected` on <option>."),e2=!0)}function Hf(){var e=xn();return e?`

Check the render method of \``+e+"`.":""}function M0(e,t,a,l){if(e=e.options,t){t={};for(var n=0;n<a.length;n++)t["$"+a[n]]=!0;for(a=0;a<e.length;a++)n=t.hasOwnProperty("$"+e[a].value),e[a].selected!==n&&(e[a].selected=n),n&&l&&(e[a].defaultSelected=!0)}else{a=""+sl(a),t=null;for(n=0;n<e.length;n++){if(e[n].value===a){e[n].selected=!0,l&&(e[n].defaultSelected=!0);return}t!==null||e[n].disabled||(t=e[n])}t!==null&&(t.selected=!0)}}function Pf(e,t){for(e=0;e<o2.length;e++){var a=o2[e];if(t[a]!=null){var l=ta(t[a]);t.multiple&&!l?console.error("The `%s` prop supplied to <select> must be an array if `multiple` is true.%s",a,Hf()):!t.multiple&&l&&console.error("The `%s` prop supplied to <select> must be a scalar value if `multiple` is false.%s",a,Hf())}}t.value===void 0||t.defaultValue===void 0||l2||(console.error("Select elements must be either controlled or uncontrolled (specify either the value prop, or the defaultValue prop, but not both). Decide between using a controlled or uncontrolled select element and remove one of these props. More info: https://react.dev/link/controlled-components"),l2=!0)}function Lf(e,t){t.value===void 0||t.defaultValue===void 0||n2||(console.error("%s contains a textarea with both value and defaultValue props. Textarea elements must be either controlled or uncontrolled (specify either the value prop, or the defaultValue prop, but not both). Decide between using a controlled or uncontrolled textarea and remove one of these props. More info: https://react.dev/link/controlled-components",xn()||"A component"),n2=!0),t.children!=null&&t.value==null&&console.error("Use the `defaultValue` or `value` props instead of setting children on <textarea>.")}function If(e,t,a){if(t!=null&&(t=""+sl(t),t!==e.value&&(e.value=t),a==null)){e.defaultValue!==t&&(e.defaultValue=t);return}e.defaultValue=a!=null?""+sl(a):""}function Ef(e,t,a,l){if(t==null){if(l!=null){if(a!=null)throw Error("If you supply `defaultValue` on a <textarea>, do not pass children.");if(ta(l)){if(1<l.length)throw Error("<textarea> can only have at most one child.");l=l[0]}a=l}a==null&&(a=""),t=a}a=sl(t),e.defaultValue=a,l=e.textContent,l===a&&l!==""&&l!==null&&(e.value=l),pD(e)}function mf(e,t){return e.serverProps===void 0&&e.serverTail.length===0&&e.children.length===1&&3<e.distanceFromLeaf&&e.distanceFromLeaf>15-t?mf(e.children[0],t):e}function cl(e){return"  "+"  ".repeat(e)}function q0(e){return"+ "+"  ".repeat(e)}function Qr(e){return"- "+"  ".repeat(e)}function Cf(e){switch(e.tag){case 26:case 27:case 5:return e.type;case 16:return"Lazy";case 31:return"Activity";case 13:return"Suspense";case 19:return"SuspenseList";case 0:case 15:return e=e.type,e.displayName||e.name||null;case 11:return e=e.type.render,e.displayName||e.name||null;case 1:return e=e.type,e.displayName||e.name||null;default:return null}}function sd(e,t){return r2.test(e)?(e=JSON.stringify(e),e.length>t-2?8>t?'{"..."}':"{"+e.slice(0,t-7)+'..."}':"{"+e+"}"):e.length>t?5>t?'{"..."}':e.slice(0,t-3)+"...":e}function rc(e,t,a){var l=120-2*a;if(t===null)return q0(a)+sd(e,l)+`
`;if(typeof t==="string"){for(var n=0;n<t.length&&n<e.length&&t.charCodeAt(n)===e.charCodeAt(n);n++);return n>l-8&&10<n&&(e="..."+e.slice(n-8),t="..."+t.slice(n-8)),q0(a)+sd(e,l)+`
`+Qr(a)+sd(t,l)+`
`}return cl(a)+sd(e,l)+`
`}function fD(e){return Object.prototype.toString.call(e).replace(/^\[object (.*)\]$/,function(t,a){return a})}function cd(e,t){switch(typeof e){case"string":return e=JSON.stringify(e),e.length>t?5>t?'"..."':e.slice(0,t-4)+'..."':e;case"object":if(e===null)return"null";if(ta(e))return"[...]";if(e.$$typeof===Ro)return(t=ue(e.type))?"<"+t+">":"<...>";var a=fD(e);if(a==="Object"){a="",t-=2;for(var l in e)if(e.hasOwnProperty(l)){var n=JSON.stringify(l);if(n!=='"'+l+'"'&&(l=n),t-=l.length-2,n=cd(e[l],15>t?t:15),t-=n.length,0>t){a+=a===""?"...":", ...";break}a+=(a===""?"":",")+l+":"+n}return"{"+a+"}"}return a;case"function":return(t=e.displayName||e.name)?"function "+t:"function";default:return String(e)}}function N0(e,t){return typeof e!=="string"||r2.test(e)?"{"+cd(e,t-2)+"}":e.length>t-2?5>t?'"..."':'"'+e.slice(0,t-5)+'..."':'"'+e+'"'}function BD(e,t,a){var l=120-a.length-e.length,n=[],r;for(r in t)if(t.hasOwnProperty(r)&&r!=="children"){var d=N0(t[r],120-a.length-r.length-1);l-=r.length+d.length+2,n.push(r+"="+d)}return n.length===0?a+"<"+e+`>
`:0<l?a+"<"+e+" "+n.join(" ")+`>
`:a+"<"+e+`
`+a+"  "+n.join(`
`+a+"  ")+`
`+a+`>
`}function BC(e,t,a){var l="",n=ge({},t),r;for(r in e)if(e.hasOwnProperty(r)){delete n[r];var d=120-2*a-r.length-2,s=cd(e[r],d);t.hasOwnProperty(r)?(d=cd(t[r],d),l+=q0(a)+r+": "+s+`
`,l+=Qr(a)+r+": "+d+`
`):l+=q0(a)+r+": "+s+`
`}for(var p in n)n.hasOwnProperty(p)&&(e=cd(n[p],120-2*a-p.length-2),l+=Qr(a)+p+": "+e+`
`);return l}function AC(e,t,a,l){var n="",r=new Map;for(h in a)a.hasOwnProperty(h)&&r.set(h.toLowerCase(),h);if(r.size===1&&r.has("children"))n+=BD(e,t,cl(l));else{for(var d in t)if(t.hasOwnProperty(d)&&d!=="children"){var s=120-2*(l+1)-d.length-1,p=r.get(d.toLowerCase());if(p!==void 0){r.delete(d.toLowerCase());var h=t[d];p=a[p];var P=N0(h,s);s=N0(p,s),typeof h==="object"&&h!==null&&typeof p==="object"&&p!==null&&fD(h)==="Object"&&fD(p)==="Object"&&(2<Object.keys(h).length||2<Object.keys(p).length||-1<P.indexOf("...")||-1<s.indexOf("..."))?n+=cl(l+1)+d+`={{
`+BC(h,p,l+2)+cl(l+1)+`}}
`:(n+=q0(l+1)+d+"="+P+`
`,n+=Qr(l+1)+d+"="+s+`
`)}else n+=cl(l+1)+d+"="+N0(t[d],s)+`
`}r.forEach(function(F){if(F!=="children"){var C=120-2*(l+1)-F.length-1;n+=Qr(l+1)+F+"="+N0(a[F],C)+`
`}}),n=n===""?cl(l)+"<"+e+`>
`:cl(l)+"<"+e+`
`+n+cl(l)+`>
`}if(e=a.children,t=t.children,typeof e==="string"||typeof e==="number"||typeof e==="bigint"){if(r="",typeof t==="string"||typeof t==="number"||typeof t==="bigint")r=""+t;n+=rc(r,""+e,l+1)}else if(typeof t==="string"||typeof t==="number"||typeof t==="bigint")n=e==null?n+rc(""+t,null,l+1):n+rc(""+t,void 0,l+1);return n}function Ff(e,t){var a=Cf(e);if(a===null){a="";for(e=e.child;e;)a+=Ff(e,t),e=e.sibling;return a}return cl(t)+"<"+a+`>
`}function AD(e,t){var a=mf(e,t);if(a!==e&&(e.children.length!==1||e.children[0]!==a))return cl(t)+`...
`+AD(a,t+1);a="";var l=e.fiber._debugInfo;if(l)for(var n=0;n<l.length;n++){var r=l[n].name;typeof r==="string"&&(a+=cl(t)+"<"+r+`>
`,t++)}if(l="",n=e.fiber.pendingProps,e.fiber.tag===6)l=rc(n,e.serverProps,t),t++;else if(r=Cf(e.fiber),r!==null)if(e.serverProps===void 0){l=t;var d=120-2*l-r.length-2,s="";for(h in n)if(n.hasOwnProperty(h)&&h!=="children"){var p=N0(n[h],15);if(d-=h.length+p.length+2,0>d){s+=" ...";break}s+=" "+h+"="+p}l=cl(l)+"<"+r+s+`>
`,t++}else e.serverProps===null?(l=BD(r,n,q0(t)),t++):typeof e.serverProps==="string"?console.error("Should not have matched a non HostText fiber to a Text node. This is a bug in React."):(l=AC(r,n,e.serverProps,t),t++);var h="";n=e.fiber.child;for(r=0;n&&r<e.children.length;)d=e.children[r],d.fiber===n?(h+=AD(d,t),r++):h+=Ff(n,t),n=n.sibling;n&&0<e.children.length&&(h+=cl(t)+`...
`),n=e.serverTail,e.serverProps===null&&t--;for(e=0;e<n.length;e++)r=n[e],h=typeof r==="string"?h+(Qr(t)+sd(r,120-2*t)+`
`):h+BD(r.type,r.props,Qr(t));return a+l+h}function HD(e){try{return`

`+AD(e,0)}catch(t){return""}}function Tf(e,t,a){for(var l=t,n=null,r=0;l;)l===e&&(r=0),n={fiber:l,children:n!==null?[n]:[],serverProps:l===t?a:l===e?null:void 0,serverTail:[],distanceFromLeaf:r},r++,l=l.return;return n!==null?HD(n).replaceAll(/^[+-]/gm,">"):""}function Rf(e,t){var a=ge({},e||d2),l={tag:t};if(i2.indexOf(t)!==-1&&(a.aTagInScope=null,a.buttonTagInScope=null,a.nobrTagInScope=null),_F.indexOf(t)!==-1&&(a.pTagInButtonScope=null),VF.indexOf(t)!==-1&&t!=="address"&&t!=="div"&&t!=="p"&&(a.listItemTagAutoclosing=null,a.dlItemTagAutoclosing=null),a.current=l,t==="form"&&(a.formTag=l),t==="a"&&(a.aTagInScope=l),t==="button"&&(a.buttonTagInScope=l),t==="nobr"&&(a.nobrTagInScope=l),t==="p"&&(a.pTagInButtonScope=l),t==="li"&&(a.listItemTagAutoclosing=l),t==="dd"||t==="dt")a.dlItemTagAutoclosing=l;return t==="#document"||t==="html"?a.containerTagInScope=null:a.containerTagInScope||(a.containerTagInScope=l),e!==null||t!=="#document"&&t!=="html"&&t!=="body"?a.implicitRootScope===!0&&(a.implicitRootScope=!1):a.implicitRootScope=!0,a}function yf(e,t,a){switch(t){case"tr":return e==="th"||e==="td"||e==="style"||e==="script"||e==="template";case"tbody":case"thead":case"tfoot":return e==="tr"||e==="style"||e==="script"||e==="template";case"colgroup":return e==="col"||e==="template";case"table":return e==="caption"||e==="colgroup"||e==="tbody"||e==="tfoot"||e==="thead"||e==="style"||e==="script"||e==="template";case"head":return e==="base"||e==="basefont"||e==="bgsound"||e==="link"||e==="meta"||e==="title"||e==="noscript"||e==="noframes"||e==="style"||e==="script"||e==="template";case"html":if(a)break;return e==="head"||e==="body"||e==="frameset";case"frameset":return e==="frame";case"#document":if(!a)return e==="html"}switch(e){case"h1":case"h2":case"h3":case"h4":case"h5":case"h6":return t!=="h1"&&t!=="h2"&&t!=="h3"&&t!=="h4"&&t!=="h5"&&t!=="h6";case"rp":case"rt":return ZF.indexOf(t)===-1;case"caption":case"col":case"colgroup":case"input":return t!=="select";case"frameset":case"frame":case"tbody":case"td":case"tfoot":case"th":case"thead":case"tr":return t==null;case"head":return a||t===null;case"html":return a&&t==="#document"||t===null;case"body":return a&&(t==="#document"||t==="html")||t===null}return!0}function HC(e,t){switch(e){case"address":case"article":case"aside":case"blockquote":case"center":case"details":case"dialog":case"dir":case"div":case"dl":case"fieldset":case"figcaption":case"figure":case"footer":case"header":case"hgroup":case"main":case"menu":case"nav":case"ol":case"p":case"section":case"summary":case"ul":case"pre":case"listing":case"table":case"hr":case"xmp":case"h1":case"h2":case"h3":case"h4":case"h5":case"h6":return t.pTagInButtonScope;case"form":return t.formTag||t.pTagInButtonScope;case"li":return t.listItemTagAutoclosing;case"dd":case"dt":return t.dlItemTagAutoclosing;case"button":return t.buttonTagInScope;case"a":return t.aTagInScope;case"nobr":return t.nobrTagInScope}return null}function Sf(e,t){for(;e;){switch(e.tag){case 5:case 26:case 27:if(e.type===t)return e}e=e.return}return null}function PD(e,t){t=t||d2;var a=t.current;if(t=(a=yf(e,a&&a.tag,t.implicitRootScope)?null:a)?null:HC(e,t),t=a||t,!t)return!0;var l=t.tag;if(t=String(!!a)+"|"+e+"|"+l,C$[t])return!1;C$[t]=!0;var n=(t=Bl)?Sf(t.return,l):null,r=t!==null&&n!==null?Tf(n,t,null):"",d="<"+e+">";return a?(a="",l==="table"&&e==="tr"&&(a+=" Add a <tbody>, <thead> or <tfoot> to your code to match the DOM tree generated by the browser."),console.error(`In HTML, %s cannot be a child of <%s>.%s
This will cause a hydration error.%s`,d,l,a,r)):console.error(`In HTML, %s cannot be a descendant of <%s>.
This will cause a hydration error.%s`,d,l,r),t&&(e=t.return,n===null||e===null||n===e&&e._debugOwner===t._debugOwner||te(n,function(){console.error(`<%s> cannot contain a nested %s.
See this log for the ancestor stack trace.`,l,d)})),!1}function ic(e,t,a){if(a||yf("#text",t,!1))return!0;if(a="#text|"+t,C$[a])return!1;C$[a]=!0;var l=(a=Bl)?Sf(a,t):null;return a=a!==null&&l!==null?Tf(l,a,a.tag!==6?{children:null}:null):"",/\S/.test(e)?console.error(`In HTML, text nodes cannot be a child of <%s>.
This will cause a hydration error.%s`,t,a):console.error(`In HTML, whitespace text nodes cannot be a child of <%s>. Make sure you don't have any extra whitespace between tags on each line of your source code.
This will cause a hydration error.%s`,t,a),!1}function $d(e,t){if(t){var a=e.firstChild;if(a&&a===e.lastChild&&a.nodeType===3){a.nodeValue=t;return}}e.textContent=t}function PC(e){return e.replace(eT,function(t,a){return a.toUpperCase()})}function Qf(e,t,a){var l=t.indexOf("--")===0;l||(-1<t.indexOf("-")?ci.hasOwnProperty(t)&&ci[t]||(ci[t]=!0,console.error("Unsupported style property %s. Did you mean %s?",t,PC(t.replace(WF,"ms-")))):kF.test(t)?ci.hasOwnProperty(t)&&ci[t]||(ci[t]=!0,console.error("Unsupported vendor-prefixed style property %s. Did you mean %s?",t,t.charAt(0).toUpperCase()+t.slice(1))):!$2.test(a)||eh.hasOwnProperty(a)&&eh[a]||(eh[a]=!0,console.error(`Style property values shouldn't contain a semicolon. Try "%s: %s" instead.`,t,a.replace($2,""))),typeof a==="number"&&(isNaN(a)?u2||(u2=!0,console.error("`NaN` is an invalid value for the `%s` css style property.",t)):isFinite(a)||D2||(D2=!0,console.error("`Infinity` is an invalid value for the `%s` css style property.",t)))),a==null||typeof a==="boolean"||a===""?l?e.setProperty(t,""):t==="float"?e.cssFloat="":e[t]="":l?e.setProperty(t,a):typeof a!=="number"||a===0||p2.has(t)?t==="float"?e.cssFloat=a:(Xn(a,t),e[t]=(""+a).trim()):e[t]=a+"px"}function Jf(e,t,a){if(t!=null&&typeof t!=="object")throw Error("The `style` prop expects a mapping from style properties to values, not a string. For example, style={{marginRight: spacing + 'em'}} when using JSX.");if(t&&Object.freeze(t),e=e.style,a!=null){if(t){var l={};if(a){for(var n in a)if(a.hasOwnProperty(n)&&!t.hasOwnProperty(n))for(var r=Wp[n]||[n],d=0;d<r.length;d++)l[r[d]]=n}for(var s in t)if(t.hasOwnProperty(s)&&(!a||a[s]!==t[s]))for(n=Wp[s]||[s],r=0;r<n.length;r++)l[n[r]]=s;s={};for(var p in t)for(n=Wp[p]||[p],r=0;r<n.length;r++)s[n[r]]=p;p={};for(var h in l)if(n=l[h],(r=s[h])&&n!==r&&(d=n+","+r,!p[d])){p[d]=!0,d=console;var P=t[n];d.error.call(d,"%s a style property during rerender (%s) when a conflicting property is set (%s) can lead to styling bugs. To avoid this, don't mix shorthand and non-shorthand properties for the same value; instead, replace the shorthand with separate values.",P==null||typeof P==="boolean"||P===""?"Removing":"Updating",n,r)}}for(var F in a)!a.hasOwnProperty(F)||t!=null&&t.hasOwnProperty(F)||(F.indexOf("--")===0?e.setProperty(F,""):F==="float"?e.cssFloat="":e[F]="",lt=!0);for(var C in t)h=t[C],t.hasOwnProperty(C)&&a[C]!==h&&(Qf(e,C,h),lt=!0)}else for(l in t)t.hasOwnProperty(l)&&Qf(e,l,t[l])}function ud(e){if(e.indexOf("-")===-1)return!1;switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}function xf(e){return tT.get(e)||e}function LC(e,t){if(Ql.call(ui,t)&&ui[t])return!0;if(lT.test(t)){if(e="aria-"+t.slice(4).toLowerCase(),e=h2.hasOwnProperty(e)?e:null,e==null)return console.error("Invalid ARIA attribute `%s`. ARIA attributes follow the pattern aria-* and must be lowercase.",t),ui[t]=!0;if(t!==e)return console.error("Invalid ARIA attribute `%s`. Did you mean `%s`?",t,e),ui[t]=!0}if(aT.test(t)){if(e=t.toLowerCase(),e=h2.hasOwnProperty(e)?e:null,e==null)return ui[t]=!0,!1;t!==e&&(console.error("Unknown ARIA attribute `%s`. Did you mean `%s`?",t,e),ui[t]=!0)}return!0}function IC(e,t){var a=[],l;for(l in t)LC(e,l)||a.push(l);t=a.map(function(n){return"`"+n+"`"}).join(", "),a.length===1?console.error("Invalid aria prop %s on <%s> tag. For details, see https://react.dev/link/invalid-aria-props",t,e):1<a.length&&console.error("Invalid aria props %s on <%s> tag. For details, see https://react.dev/link/invalid-aria-props",t,e)}function EC(e,t,a,l){if(Ql.call(qa,t)&&qa[t])return!0;var n=t.toLowerCase();if(n==="onfocusin"||n==="onfocusout")return console.error("React uses onFocus and onBlur instead of onFocusIn and onFocusOut. All React events are normalized to bubble, so onFocusIn and onFocusOut are not needed/supported by React."),qa[t]=!0;if(typeof a==="function"&&(e==="form"&&t==="action"||e==="input"&&t==="formAction"||e==="button"&&t==="formAction"))return!0;if(l!=null){if(e=l.possibleRegistrationNames,l.registrationNameDependencies.hasOwnProperty(t))return!0;if(l=e.hasOwnProperty(n)?e[n]:null,l!=null)return console.error("Invalid event handler property `%s`. Did you mean `%s`?",t,l),qa[t]=!0;if(f2.test(t))return console.error("Unknown event handler property `%s`. It will be ignored.",t),qa[t]=!0}else if(f2.test(t))return oT.test(t)&&console.error("Invalid event handler property `%s`. React events use the camelCase naming convention, for example `onClick`.",t),qa[t]=!0;if(nT.test(t)||rT.test(t))return!0;if(n==="innerhtml")return console.error("Directly setting property `innerHTML` is not permitted. For more information, lookup documentation on `dangerouslySetInnerHTML`."),qa[t]=!0;if(n==="aria")return console.error("The `aria` attribute is reserved for future use in React. Pass individual `aria-` attributes instead."),qa[t]=!0;if(n==="is"&&a!==null&&a!==void 0&&typeof a!=="string")return console.error("Received a `%s` for a string attribute `is`. If this is expected, cast the value to a string.",typeof a),qa[t]=!0;if(typeof a==="number"&&isNaN(a))return console.error("Received NaN for the `%s` attribute. If this is expected, cast the value to a string.",t),qa[t]=!0;if(T$.hasOwnProperty(n)){if(n=T$[n],n!==t)return console.error("Invalid DOM property `%s`. Did you mean `%s`?",t,n),qa[t]=!0}else if(t!==n)return console.error("React does not recognize the `%s` prop on a DOM element. If you intentionally want it to appear in the DOM as a custom attribute, spell it as lowercase `%s` instead. If you accidentally passed it from a parent component, remove it from the DOM element.",t,n),qa[t]=!0;switch(t){case"dangerouslySetInnerHTML":case"children":case"style":case"suppressContentEditableWarning":case"suppressHydrationWarning":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":return!0;case"innerText":case"textContent":return!0}switch(typeof a){case"boolean":switch(t){case"autoFocus":case"checked":case"multiple":case"muted":case"selected":case"contentEditable":case"spellCheck":case"draggable":case"value":case"autoReverse":case"externalResourcesRequired":case"focusable":case"preserveAlpha":case"allowFullScreen":case"async":case"autoPlay":case"controls":case"credentialless":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":case"capture":case"download":case"inert":return!0;default:if(n=t.toLowerCase().slice(0,5),n==="data-"||n==="aria-")return!0;return a?console.error('Received `%s` for a non-boolean attribute `%s`.\n\nIf you want to write it to the DOM, pass a string instead: %s="%s" or %s={value.toString()}.',a,t,t,a,t):console.error('Received `%s` for a non-boolean attribute `%s`.\n\nIf you want to write it to the DOM, pass a string instead: %s="%s" or %s={value.toString()}.\n\nIf you used to conditionally omit it with %s={condition && value}, pass %s={condition ? value : undefined} instead.',a,t,t,a,t,t,t),qa[t]=!0}case"function":case"symbol":return qa[t]=!0,!1;case"string":if(a==="false"||a==="true"){switch(t){case"checked":case"selected":case"multiple":case"muted":case"allowFullScreen":case"async":case"autoPlay":case"controls":case"credentialless":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":case"inert":break;default:return!0}console.error("Received the string `%s` for the boolean attribute `%s`. %s Did you mean %s={%s}?",a,t,a==="false"?"The browser will interpret it as a truthy value.":'Although this works, it will not work as expected if you pass the string "false".',t,a),qa[t]=!0}}return!0}function mC(e,t,a){var l=[],n;for(n in t)EC(e,n,t[n],a)||l.push(n);t=l.map(function(r){return"`"+r+"`"}).join(", "),l.length===1?console.error("Invalid value for prop %s on <%s> tag. Either remove it from the element, or pass a string or number value to keep it in the DOM. For details, see https://react.dev/link/attribute-behavior ",t,e):1<l.length&&console.error("Invalid values for props %s on <%s> tag. Either remove them from the element, or pass a string or number value to keep them in the DOM. For details, see https://react.dev/link/attribute-behavior ",t,e)}function Dd(e){return iT.test(""+e)?"javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')":e}function po(){}function LD(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}function gf(e){var t=Do(e);if(t&&(e=t.stateNode)){var a=e[Ma]||null;e:switch(e=t.stateNode,t.type){case"input":if(hD(e,a.value,a.defaultValue,a.defaultValue,a.checked,a.defaultChecked,a.type,a.name),t=a.name,a.type==="radio"&&t!=null){for(a=e;a.parentNode;)a=a.parentNode;nt(t,"name"),a=a.querySelectorAll('input[name="'+Tl(""+t)+'"][type="radio"]');for(t=0;t<a.length;t++){var l=a[t];if(l!==e&&l.form===e.form){var n=l[Ma]||null;if(!n)throw Error("ReactDOMInput: Mixing React and non-React radio inputs with the same `name` is not supported.");hD(l,n.value,n.defaultValue,n.defaultValue,n.checked,n.defaultChecked,n.type,n.name)}}for(t=0;t<a.length;t++)l=a[t],l.form===e.form&&bf(l)}break e;case"textarea":If(e,a.value,a.defaultValue);break e;case"select":t=a.value,t!=null&&M0(e,!!a.multiple,t,!1)}}}function Xf(e,t,a){if(th)return e(t,a);th=!0;try{var l=e(t);return l}finally{if(th=!1,Di!==null||pi!==null){if(k0(),Di&&(t=Di,e=pi,pi=Di=null,gf(t),e))for(t=0;t<e.length;t++)gf(e[t])}}}function pd(e,t){var a=e.stateNode;if(a===null)return null;var l=a[Ma]||null;if(l===null)return null;a=l[t];e:switch(t){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(l=!l.disabled)||(e=e.type,l=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!l;break e;default:e=!1}if(e)return null;if(a&&typeof a!=="function")throw Error("Expected `"+t+"` listener to be a function, instead got a value of `"+typeof a+"` type.");return a}function Mf(){if(R$)return R$;var e,t=lh,a=t.length,l,n="value"in tr?tr.value:tr.textContent,r=n.length;for(e=0;e<a&&t[e]===n[e];e++);var d=a-e;for(l=1;l<=d&&t[a-l]===n[r-l];l++);return R$=n.slice(e,1<l?1-l:void 0)}function dc(e){var t=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&t===13&&(e=13)):e=t,e===10&&(e=13),32<=e||e===13?e:0}function sc(){return!0}function qf(){return!1}function ya(e){function t(a,l,n,r,d){this._reactName=a,this._targetInst=n,this.type=l,this.nativeEvent=r,this.target=d,this.currentTarget=null;for(var s in e)e.hasOwnProperty(s)&&(a=e[s],this[s]=a?a(r):r[s]);return this.isDefaultPrevented=(r.defaultPrevented!=null?r.defaultPrevented:r.returnValue===!1)?sc:qf,this.isPropagationStopped=qf,this}return ge(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var a=this.nativeEvent;a&&(a.preventDefault?a.preventDefault():typeof a.returnValue!=="unknown"&&(a.returnValue=!1),this.isDefaultPrevented=sc)},stopPropagation:function(){var a=this.nativeEvent;a&&(a.stopPropagation?a.stopPropagation():typeof a.cancelBubble!=="unknown"&&(a.cancelBubble=!0),this.isPropagationStopped=sc)},persist:function(){},isPersistent:sc}),t}function CC(e){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(e):(e=HT[e])?!!t[e]:!1}function ID(){return CC}function Nf(e,t){switch(e){case"keyup":return xT.indexOf(t.keyCode)!==-1;case"keydown":return t.keyCode!==P2;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function vf(e){return e=e.detail,typeof e==="object"&&"data"in e?e.data:null}function FC(e,t){switch(e){case"compositionend":return vf(t);case"keypress":if(t.which!==I2)return null;return m2=!0,E2;case"textInput":return e=t.data,e===E2&&m2?null:e;default:return null}}function TC(e,t){if(hi)return e==="compositionend"||!ih&&Nf(e,t)?(e=Mf(),R$=lh=tr=null,hi=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case"compositionend":return L2&&t.locale!=="ko"?null:t.data;default:return null}}function Yf(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t==="input"?!!XT[e.type]:t==="textarea"?!0:!1}function RC(e){if(!xo)return!1;e="on"+e;var t=e in document;return t||(t=document.createElement("div"),t.setAttribute(e,"return;"),t=typeof t[e]==="function"),t}function Gf(e,t,a,l){Di?pi?pi.push(l):pi=[l]:Di=l,t=c$(t,"onChange"),0<t.length&&(a=new y$("onChange","change",null,a,l),e.push({event:a,listeners:t}))}function yC(e){xH(e,0)}function cc(e){var t=dd(e);if(bf(t))return e}function wf(e,t){if(e==="change")return t}function Uf(){Wd&&(Wd.detachEvent("onpropertychange",Of),es=Wd=null)}function Of(e){if(e.propertyName==="value"&&cc(es)){var t=[];Gf(t,es,e,LD(e)),Xf(yC,t)}}function SC(e,t,a){e==="focusin"?(Uf(),Wd=t,es=a,Wd.attachEvent("onpropertychange",Of)):e==="focusout"&&Uf()}function QC(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return cc(es)}function JC(e,t){if(e==="click")return cc(t)}function xC(e,t){if(e==="input"||e==="change")return cc(t)}function gC(e,t){return e===t&&(e!==0||1/e===1/t)||e!==e&&t!==t}function hd(e,t){if(Na(e,t))return!0;if(typeof e!=="object"||e===null||typeof t!=="object"||t===null)return!1;var a=Object.keys(e),l=Object.keys(t);if(a.length!==l.length)return!1;for(l=0;l<a.length;l++){var n=a[l];if(!Ql.call(t,n)||!Na(e[n],t[n]))return!1}return!0}function ED(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch(t){return e.body}}function zf(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function Kf(e,t){var a=zf(e);e=0;for(var l;a;){if(a.nodeType===3){if(l=e+a.textContent.length,e<=t&&l>=t)return{node:a,offset:t-e};e=l}e:{for(;a;){if(a.nextSibling){a=a.nextSibling;break e}a=a.parentNode}a=void 0}a=zf(a)}}function jf(e,t){return e&&t?e===t?!0:e&&e.nodeType===3?!1:t&&t.nodeType===3?jf(e,t.parentNode):("contains"in e)?e.contains(t):e.compareDocumentPosition?!!(e.compareDocumentPosition(t)&16):!1:!1}function Vf(e){e=e!=null&&e.ownerDocument!=null&&e.ownerDocument.defaultView!=null?e.ownerDocument.defaultView:window;for(var t=ED(e.document);t instanceof e.HTMLIFrameElement;){try{var a=typeof t.contentWindow.location.href==="string"}catch(l){a=!1}if(a)e=t.contentWindow;else break;t=ED(e.document)}return t}function mD(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t&&(t==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||t==="textarea"||e.contentEditable==="true")}function _f(e,t,a){var l=a.window===a?a.document:a.nodeType===9?a:a.ownerDocument;sh||bi==null||bi!==ED(l)||(l=bi,("selectionStart"in l)&&mD(l)?l={start:l.selectionStart,end:l.selectionEnd}:(l=(l.ownerDocument&&l.ownerDocument.defaultView||window).getSelection(),l={anchorNode:l.anchorNode,anchorOffset:l.anchorOffset,focusNode:l.focusNode,focusOffset:l.focusOffset}),ts&&hd(ts,l)||(ts=l,l=c$(dh,"onSelect"),0<l.length&&(t=new y$("onSelect","select",null,t,a),e.push({event:t,listeners:l}),t.target=bi)))}function Jr(e,t){var a={};return a[e.toLowerCase()]=t.toLowerCase(),a["Webkit"+e]="webkit"+t,a["Moz"+e]="moz"+t,a}function xr(e){if(ch[e])return ch[e];if(!fi[e])return e;var t=fi[e],a;for(a in t)if(t.hasOwnProperty(a)&&a in F2)return ch[e]=t[a];return e}function zl(e,t){Q2.set(e,t),Sr(t,[e])}function tn(e,t){if(e.name!=null&&e.name!=="auto")return e.name;if(t.autoName!==null)return t.autoName;e=no.identifierPrefix;var a=YT++;return e="_"+e+"t_"+a.toString(32)+"_",t.autoName=e}function Zf(e){if(e==null||typeof e==="string")return e;var t=null,a=qi;if(a!==null)for(var l=0;l<a.length;l++){var n=e[a[l]];if(n!=null){if(n==="none")return"none";t=t==null?n:t+(" "+n)}}return t==null?e.default:t}function an(e,t){return e=Zf(e),t=Zf(t),t==null?e==="auto"?null:e:t==="auto"?null:t}function XC(e){for(var t=Q$,a=0;a<e.length&&a<Jl;a++){var l=e[a];if(typeof l==="object"&&l!==null)if(ta(l)&&l.length===2&&typeof l[0]==="string"){if(t!==Q$&&t!==hh)return Dh;t=hh}else return Dh;else{if(typeof l==="function"||typeof l==="string"&&50<l.length||t!==Q$&&t!==ph||typeof l==="bigint")return Dh;t=ph}}return t}function CD(e,t,a,l){if(!ArrayBuffer.isView(e)){var n=0,r;for(r in e)if(Ql.call(e,r)&&r[0]!=="_"&&(n++,Kl(r,e[r],t,a,l),n>=Jl)){t.push([l+"  ".repeat(a)+"Only "+Jl+" properties are shown. React will not log more properties of this object.",""]);break}}}function $c(e){return"$$typeof"in e&&Ql.call(e,"$$typeof")?e.$$typeof:void 0}function Kl(e,t,a,l,n){switch(typeof t){case"object":if(t===null){t="null";break}else{if($c(t)===Ro){var r=ue(t.type)||"…",d=t.key;t=t.props;var s=Object.keys(t),p=s.length;if(d==null&&p===0){t="<"+r+" />";break}if(3>l||p===1&&s[0]==="children"&&d==null){t="<"+r+" … />";break}a.push([n+"  ".repeat(l)+e,"<"+r]),d!==null&&Kl("key",d,a,l+1,n),e=!1,d=0;for(var h in t)if(d++,h==="children"?t.children!=null&&(!ta(t.children)||0<t.children.length)&&(e=!0):Ql.call(t,h)&&h[0]!=="_"&&Kl(h,t[h],a,l+1,n),d>=Jl)break;a.push(["",e?">…</"+r+">":"/>"]);return}if(r=Object.prototype.toString.call(t),r=r.slice(8,r.length-1),ArrayBuffer.isView(t)){t=t.length,t=typeof t==="number"?r+"("+t+")":r;break}if(r==="Array"){if(h=t.length>Jl,d=XC(t),d===ph||d===Q$){t=JSON.stringify(h?t.slice(0,Jl).concat("…"):t);break}else if(d===hh){a.push([n+"  ".repeat(l)+e,""]);for(e=0;e<t.length&&e<Jl;e++)r=t[e],Kl(r[0],r[1],a,l+1,n);h&&Kl(Jl.toString(),"…",a,l+1,n);return}}if(r==="Promise"){if(t.status==="fulfilled"){if(r=a.length,Kl(e,t.value,a,l,n),a.length>r){a=a[r],a[1]="Promise<"+(a[1]||"Object")+">";return}}else if(t.status==="rejected"&&(r=a.length,Kl(e,t.reason,a,l,n),a.length>r)){a=a[r],a[1]="Rejected Promise<"+a[1]+">";return}a.push(["  ".repeat(l)+e,"Promise"]);return}r==="Object"&&(h=Object.getPrototypeOf(t))&&typeof h.constructor==="function"&&(r=h.constructor.name),a.push([n+"  ".repeat(l)+e,r==="Object"?3>l?"":"…":r]),3>l&&CD(t,a,l+1,n);return}case"function":t=t.name,t=t===""||typeof t!=="string"?"() => {}":t+"() {}";break;case"string":t=t===UT?"…":JSON.stringify(1024<=t.length?t.slice(0,1023)+"…":t);break;case"undefined":t="undefined";break;case"boolean":t=t?"true":"false";break;default:t=String(t)}a.push([n+"  ".repeat(l)+e,t])}function kf(e,t,a,l){var n=!0,r=0;for(s in e){if(r>Jl){a.push(["Previous object has more than "+Jl+" properties. React will not attempt to diff objects with too many properties.",""]),n=!1;break}s in t||(a.push([J$+"  ".repeat(l)+s,"…"]),n=!1),r++}r=0;for(var d in t){if(r>Jl){a.push(["Next object has more than "+Jl+" properties. React will not attempt to diff objects with too many properties.",""]),n=!1;break}if(d in e){var s=e[d],p=t[d];if(s!==p){if(l===0&&d==="children"){n="  ".repeat(l)+d,a.push([J$+n,"…"],[x$+n,"…"]),n=!1;continue}if(!(3<=l)){if(typeof s==="object"&&typeof p==="object"&&s!==null&&p!==null&&$c(s)===$c(p))if($c(p)===Ro){if(s.type===p.type&&s.key===p.key){s=ue(p.type)||"…",n="  ".repeat(l)+d,s="<"+s+" … />",a.push([J$+n,s],[x$+n,s]),n=!1;continue}}else{var h=Object.prototype.toString.call(s),P=Object.prototype.toString.call(p);if(h===P&&(P==="[object Object]"||P==="[object Array]")){h=[g2+"  ".repeat(l)+d,P==="[object Array]"?"Array":""],a.push(h),P=a.length,kf(s,p,a,l+1)?P===a.length&&(h[1]="Referentially unequal but deeply equal objects. Consider memoization."):n=!1;continue}}else if(typeof s==="function"&&typeof p==="function"&&s.name===p.name&&s.length===p.length&&(h=Function.prototype.toString.call(s),P=Function.prototype.toString.call(p),h===P)){s=p.name===""?"() => {}":p.name+"() {}",a.push([g2+"  ".repeat(l)+d,s+" Referentially unequal function closure. Consider memoization."]);continue}}Kl(d,s,a,l,J$),Kl(d,p,a,l,x$),n=!1}}else a.push([x$+"  ".repeat(l)+d,"…"]),n=!1;r++}return n}function Ha(e){ze=e&63?"Blocking":e&64?"Gesture":e&4194176?"Transition":e&62914560?"Suspense":e&2080374784?"Idle":"Other"}function ho(e,t,a,l){It&&(or.start=t,or.end=a,un.color="warning",un.tooltipText=l,un.properties=null,(e=e._debugTask)?e.run(performance.measure.bind(performance,l,or)):performance.measure(l,or),performance.clearMeasures(l))}function uc(e,t,a){ho(e,t,a,"Reconnect")}function Dc(e,t,a,l,n){var r=x(e);if(r!==null&&It){var d=e.alternate,s=e.actualDuration;if(d===null||d.child!==e.child)for(var p=e.child;p!==null;p=p.sibling)s-=p.actualDuration;s=0.5>s?l?"tertiary-light":"primary-light":10>s?l?"tertiary":"primary":100>s?l?"tertiary-dark":"primary-dark":"error";var h=e.memoizedProps;l=e._debugTask,h!==null&&d!==null&&d.memoizedProps!==h?(p=[OT],h=kf(d.memoizedProps,h,p,0),1<p.length?(h&&!lr&&(d.lanes&n)===0&&100<e.actualDuration?(lr=!0,p[0]=zT,un.color="warning",un.tooltipText=X2):(un.color=s,un.tooltipText=r),un.properties=p,or.start=t,or.end=a,e="​"+r,l!=null?l.run(performance.measure.bind(performance,e,or)):performance.measure(e,or),performance.clearMeasures(e)):l!=null?l.run(console.timeStamp.bind(console,r,t,a,Ka,void 0,s)):console.timeStamp(r,t,a,Ka,void 0,s)):l!=null?l.run(console.timeStamp.bind(console,r,t,a,Ka,void 0,s)):console.timeStamp(r,t,a,Ka,void 0,s)}}function FD(e,t,a,l){if(It){var n=x(e);if(n!==null){for(var r=null,d=[],s=0;s<l.length;s++){var p=l[s];r==null&&p.source!==null&&(r=p.source._debugTask),p=p.value,d.push(["Error",typeof p==="object"&&p!==null&&typeof p.message==="string"?String(p.message):String(p)])}e.key!==null&&Kl("key",e.key,d,0,""),e.memoizedProps!==null&&CD(e.memoizedProps,d,0,""),r==null&&(r=e._debugTask),e={start:t,end:a,detail:{devtools:{color:"error",track:Ka,tooltipText:e.tag===13?"Hydration failed":"Error boundary caught an error",properties:d}}},n="​"+n,r?r.run(performance.measure.bind(performance,n,e)):performance.measure(n,e),performance.clearMeasures(n)}}}function bo(e,t,a,l,n){if(n!==null){if(It){var r=x(e);if(r!==null){l=[];for(var d=0;d<n.length;d++){var s=n[d].value;l.push(["Error",typeof s==="object"&&s!==null&&typeof s.message==="string"?String(s.message):String(s)])}e.key!==null&&Kl("key",e.key,l,0,""),e.memoizedProps!==null&&CD(e.memoizedProps,l,0,""),t={start:t,end:a,detail:{devtools:{color:"error",track:Ka,tooltipText:"A lifecycle or effect errored",properties:l}}},e=e._debugTask,a="​"+r,e?e.run(performance.measure.bind(performance,a,t)):performance.measure(a,t),performance.clearMeasures(a)}}}else r=x(e),r!==null&&It&&(n=1>l?"secondary-light":100>l?"secondary":500>l?"secondary-dark":"error",(e=e._debugTask)?e.run(console.timeStamp.bind(console,r,t,a,Ka,void 0,n)):console.timeStamp(r,t,a,Ka,void 0,n))}function Wf(e,t,a,l){!It||t<=e||(a=(a&738197653)===a?"tertiary-dark":"primary-dark",l?l.run(console.timeStamp.bind(console,"Prewarm",e,t,ze,we,a)):console.timeStamp("Prewarm",e,t,ze,we,a))}function eB(e,t,a,l){!It||t<=e||(a=(a&738197653)===a?"tertiary-dark":"primary-dark",l?l.run(console.timeStamp.bind(console,"Suspended",e,t,ze,we,a)):console.timeStamp("Suspended",e,t,ze,we,a))}function TD(e,t,a,l){!It||t<=e||(l?l.run(console.timeStamp.bind(console,"Errored",e,t,ze,we,"error")):console.timeStamp("Errored",e,t,ze,we,"error"))}function MC(e,t,a,l){!It||t<=e||(l?l.run(console.timeStamp.bind(console,a,e,t,ze,we,"secondary-light")):console.timeStamp(a,e,t,ze,we,"secondary-light"))}function tB(e,t,a,l,n){if(It&&!(t<=e)){for(var r=[],d=0;d<a.length;d++){var s=a[d].value;r.push(["Error",typeof s==="object"&&s!==null&&typeof s.message==="string"?String(s.message):String(s)])}e={start:e,end:t,detail:{devtools:{color:"error",track:ze,trackGroup:we,tooltipText:l?"Remaining Effects Errored":"Commit Errored",properties:r}}},n?n.run(performance.measure.bind(performance,"Errored",e)):performance.measure("Errored",e),performance.clearMeasures("Errored")}}function aB(e,t,a,l,n){a!==null?tB(e,t,a,!1,n):!It||t<=e||(n?n.run(console.timeStamp.bind(console,l?"Commit Interrupted View Transition":"Commit",e,t,ze,we,l?"error":"secondary-dark")):console.timeStamp(l?"Commit Interrupted View Transition":"Commit",e,t,ze,we,l?"error":"secondary-dark"))}function Mn(e,t,a){!It||t<=e||(a?a.run(console.timeStamp.bind(console,"Animating",e,t,ze,we,"secondary-dark")):console.timeStamp("Animating",e,t,ze,we,"secondary-dark"))}function pc(){for(var e=Bi,t=bh=Bi=0;t<e;){var a=xl[t];xl[t++]=null;var l=xl[t];xl[t++]=null;var n=xl[t];xl[t++]=null;var r=xl[t];if(xl[t++]=null,l!==null&&n!==null){var d=l.pending;d===null?n.next=n:(n.next=d.next,d.next=n),l.pending=n}r!==0&&lB(a,n,r)}}function hc(e,t,a,l){xl[Bi++]=e,xl[Bi++]=t,xl[Bi++]=a,xl[Bi++]=l,bh|=l,e.lanes|=l,e=e.alternate,e!==null&&(e.lanes|=l)}function RD(e,t,a,l){return hc(e,t,a,l),bc(e)}function Pa(e,t){return hc(e,null,null,t),bc(e)}function lB(e,t,a){e.lanes|=a;var l=e.alternate;l!==null&&(l.lanes|=a);for(var n=!1,r=e.return;r!==null;)r.childLanes|=a,l=r.alternate,l!==null&&(l.childLanes|=a),r.tag===22&&(e=r.stateNode,e===null||e._visibility&as||(n=!0)),e=r,r=r.return;return e.tag===3?(r=e.stateNode,n&&t!==null&&(n=31-ga(a),e=r.hiddenUpdates,l=e[n],l===null?e[n]=[t]:l.push(t),t.lane=a|536870912),r):null}function bc(e){if(Js>iR)throw u0=Js=0,xs=Du=null,Error("Maximum update depth exceeded. This can happen when a component repeatedly calls setState inside componentWillUpdate or componentDidUpdate. React limits the number of nested updates to prevent infinite loops.");u0>dR&&(u0=0,xs=null,console.error("Maximum update depth exceeded. This can happen when a component calls setState inside useEffect, but useEffect either doesn't have a dependency array, or one of the dependencies changes on every render.")),e.alternate===null&&(e.flags&4098)!==0&&TH(e);for(var t=e,a=t.return;a!==null;)t.alternate===null&&(t.flags&4098)!==0&&TH(e),t=a,a=t.return;return t.tag===3?t.stateNode:null}function v0(e){if(pn===null)return e;var t=pn(e);return t===void 0?e:t.current}function oB(e,t){if(pn===null)return!1;var a=pn,l=e.elementType;t=t.type;var n=!1,r=typeof t==="object"&&t!==null?t.$$typeof:null;switch(e.tag){case 1:typeof t==="function"&&(n=!0);break;case 0:typeof t==="function"?n=!0:r===za&&(n=!0);break;case 11:r===B$?n=!0:r===za&&(n=!0);break;case 14:case 15:r===A$?n=!0:r===za&&(n=!0);break;default:return!1}return n&&(e=a(l),e!==void 0&&e===a(t))?!0:!1}function nB(e){pn!==null&&typeof WeakSet==="function"&&(Ai===null&&(Ai=new WeakSet),Ai.add(e))}function rB(e,t,a){do{var l=e,n=l.alternate,r=l.child,d=l.sibling,s=l.tag,p=l.type,h=l.elementType,P=null;switch(l=null,s){case 0:case 1:P=p;break;case 15:P=p,l=h;break;case 14:l=h;break;case 11:P=p.render,l=h}if(pn===null)throw Error("Expected resolveFamily to be set during hot reload.");var F=pn;if(p=h=!1,P!==null&&(P=F(P),P!==void 0&&(a.has(P)?p=!0:t.has(P)&&(s===1?p=!0:h=!0))),p||l===null||(s=F(l),s!==void 0&&a.has(s)?p=!0:typeof l==="object"&&l.$$typeof===za&&(s=l._payload,s._status===1&&(s=F(s._result.default),s!==void 0&&a.has(s)&&(p=!0)))),Ai!==null&&(Ai.has(e)||n!==null&&Ai.has(n))&&(p=!0),p&&(e._debugNeedsRemount=!0),p||h)n=Pa(e,2),n!==null&&Xt(n,e,2);if(r===null||p||rB(r,t,a),d===null)break;e=d}while(1)}function qC(e,t,a,l){this.tag=e,this.key=a,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=l,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null,this.actualDuration=-0,this.actualStartTime=-1.1,this.treeBaseDuration=this.selfBaseDuration=-0,this._debugTask=this._debugStack=this._debugOwner=this._debugInfo=null,this._debugNeedsRemount=!1,this._debugHookTypes=null,q2||typeof Object.preventExtensions!=="function"||Object.preventExtensions(this)}function yD(e){return e=e.prototype,!(!e||!e.isReactComponent)}function ln(e,t){var a=e.alternate;switch(a===null?(a=I(e.tag,t,e.key,e.mode),a.elementType=e.elementType,a.type=e.type,a.stateNode=e.stateNode,a._debugOwner=e._debugOwner,a._debugStack=e._debugStack,a._debugTask=e._debugTask,a._debugHookTypes=e._debugHookTypes,a.alternate=e,e.alternate=a):(a.pendingProps=t,a.type=e.type,a.flags=0,a.subtreeFlags=0,a.deletions=null,a.actualDuration=-0,a.actualStartTime=-1.1),a.flags=e.flags&1206910976,a.childLanes=e.childLanes,a.lanes=e.lanes,a.child=e.child,a.memoizedProps=e.memoizedProps,a.memoizedState=e.memoizedState,a.updateQueue=e.updateQueue,t=e.dependencies,a.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext,_debugThenableState:t._debugThenableState},a.sibling=e.sibling,a.index=e.index,a.ref=e.ref,a.refCleanup=e.refCleanup,a.selfBaseDuration=e.selfBaseDuration,a.treeBaseDuration=e.treeBaseDuration,a._debugInfo=e._debugInfo,a._debugNeedsRemount=e._debugNeedsRemount,a.tag){case 0:case 15:case 14:case 1:case 11:a.type=v0(e.type)}return a}function iB(e,t){e.flags&=1206910978;var a=e.alternate;return a===null?(e.childLanes=0,e.lanes=t,e.child=null,e.subtreeFlags=0,e.memoizedProps=null,e.memoizedState=null,e.updateQueue=null,e.dependencies=null,e.stateNode=null,e.selfBaseDuration=0,e.treeBaseDuration=0):(e.childLanes=a.childLanes,e.lanes=a.lanes,e.child=a.child,e.subtreeFlags=0,e.deletions=null,e.memoizedProps=a.memoizedProps,e.memoizedState=a.memoizedState,e.updateQueue=a.updateQueue,e.type=a.type,t=a.dependencies,e.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext,_debugThenableState:t._debugThenableState},e.selfBaseDuration=a.selfBaseDuration,e.treeBaseDuration=a.treeBaseDuration),e}function SD(e,t,a,l,n,r){var d=0,s=v0(e);if(typeof s==="function")yD(s)&&(d=1);else if(typeof s==="string")d=At(),d=BF(e,a,d)?26:e==="html"||e==="head"||e==="body"?27:5;else e:switch(s){case Yp:return t=I(31,a,t,n),t.elementType=Yp,t.lanes=r,t;case ii:return gr(a.children,n,r,t);case f$:d=8,n|=Ia,n|=Wl;break;case Mp:return e=a,l=n,typeof e.id!=="string"&&console.error('Profiler must specify an "id" of type `string` as a prop. Received the type `%s` instead.',typeof e.id),t=I(12,e,t,l|Xe),t.elementType=Mp,t.lanes=r,t.stateNode={effectDuration:0,passiveEffectDuration:0},t;case Np:return t=I(13,a,t,n),t.elementType=Np,t.lanes=r,t;case vp:return t=I(19,a,t,n),t.elementType=vp,t.lanes=r,t;case yF:case Gp:return e=n|M2,t=I(30,a,t,e),t.elementType=Gp,t.lanes=r,t.stateNode={autoName:null,paired:null,clones:null,ref:null},t;default:if(typeof s==="object"&&s!==null)switch(s.$$typeof){case Zl:d=10;break e;case qp:d=9;break e;case B$:d=11;break e;case A$:d=14;break e;case za:d=16,s=null;break e}if(a="",e===void 0||typeof e==="object"&&e!==null&&Object.keys(e).length===0)a+=" You likely forgot to export your component from the file it's defined in, or you might have mixed up default and named imports.";e===null?s="null":ta(e)?s="array":e!==void 0&&e.$$typeof===Ro?(s="<"+(ue(e.type)||"Unknown")+" />",a=" Did you accidentally export a JSX literal instead of a component?"):s=typeof e,(d=l?$t(l):null)&&(a+=`

Check the render method of \``+d+"`."),d=29,a=Error("Element type is invalid: expected a string (for built-in components) or a class/function (for composite components) but got: "+(s+"."+a)),s=null}return t=I(d,a,t,n),t.elementType=e,t.type=s,t.lanes=r,t._debugOwner=l,t}function fc(e,t,a){return t=SD(e.type,e.key,e.props,e._owner,t,a),t._debugOwner=e._owner,t._debugStack=e._debugStack,t._debugTask=e._debugTask,t}function gr(e,t,a,l){return e=I(7,e,l,t),e.lanes=a,e}function QD(e,t,a){return e=I(6,e,null,t),e.lanes=a,e}function dB(e){var t=I(18,null,null,Ee);return t.stateNode=e,t}function JD(e,t,a){return t=I(4,e.children!==null?e.children:[],e.key,t),t.lanes=a,t.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},t}function $l(e,t){if(typeof e==="object"&&e!==null){var a=fh.get(e);if(a!==void 0)return a;return t={value:e,source:t,stack:Wt(t)},fh.set(e,t),t}return{value:e,source:t,stack:Wt(t)}}function on(e,t){qn(),Hi[Pi++]=ls,Hi[Pi++]=g$,g$=e,ls=t}function sB(e,t,a){qn(),gl[Xl++]=hn,gl[Xl++]=bn,gl[Xl++]=Vr,Vr=e;var l=hn;e=bn;var n=32-ga(l)-1;l&=~(1<<n),a+=1;var r=32-ga(t)+n;if(30<r){var d=n-n%5;r=(l&(1<<d)-1).toString(32),l>>=d,n-=d,hn=1<<32-ga(t)+n|a<<n|l,bn=r+e}else hn=1<<r|a<<n|l,bn=e}function Bc(e){qn(),e.return!==null&&(on(e,1),sB(e,1,0))}function xD(e){for(;e===g$;)g$=Hi[--Pi],Hi[Pi]=null,ls=Hi[--Pi],Hi[Pi]=null;for(;e===Vr;)Vr=gl[--Xl],gl[Xl]=null,bn=gl[--Xl],gl[Xl]=null,hn=gl[--Xl],gl[Xl]=null}function cB(){return qn(),Vr!==null?{id:hn,overflow:bn}:null}function $B(e,t){qn(),gl[Xl++]=hn,gl[Xl++]=bn,gl[Xl++]=Vr,hn=t.id,bn=t.overflow,Vr=e}function qn(){Me||console.error("Expected to be hydrating. This is a bug in React. Please file an issue.")}function Xr(e,t){if(e.return===null){if(Al===null)Al={fiber:e,children:[],serverProps:void 0,serverTail:[],distanceFromLeaf:t};else{if(Al.fiber!==e)throw Error("Saw multiple hydration diff roots in a pass. This is a bug in React.");Al.distanceFromLeaf>t&&(Al.distanceFromLeaf=t)}return Al}var a=Xr(e.return,t+1).children;if(0<a.length&&a[a.length-1].fiber===e)return a=a[a.length-1],a.distanceFromLeaf>t&&(a.distanceFromLeaf=t),a;return t={fiber:e,children:[],serverProps:void 0,serverTail:[],distanceFromLeaf:t},a.push(t),t}function uB(){Me&&console.error("We should not be hydrating here. This is a bug in React. Please file a bug.")}function Ac(e,t){go||(e=Xr(e,0),e.serverProps=null,t!==null&&(t=$P(t),e.serverTail.push(t)))}function Nn(e){var t=1<arguments.length&&arguments[1]!==void 0?arguments[1]:!1,a="",l=Al;throw l!==null&&(Al=null,a=HD(l)),bd($l(Error("Hydration failed because the server rendered "+(t?"text":"HTML")+` didn't match the client. As a result this tree will be regenerated on the client. This can happen if a SSR-ed Client Component used:

- A server/client branch \`if (typeof window !== 'undefined')\`.
- Variable input such as \`Date.now()\` or \`Math.random()\` which changes each time it's called.
- Date formatting in a user's locale which doesn't match the server.
- External changing data without sending a snapshot of it along with the HTML.
- Invalid HTML tag nesting.

It can also happen if the client has a browser extension installed which messes with the HTML before React loaded.

https://react.dev/link/hydration-mismatch`+a),e)),Bh}function DB(e){var{stateNode:t,type:a,memoizedProps:l}=e;switch(t[ba]=e,t[Ma]=l,pp(a,l),a){case"dialog":Ke("cancel",t),Ke("close",t);break;case"iframe":case"object":case"embed":Ke("load",t);break;case"video":case"audio":for(a=0;a<gs.length;a++)Ke(gs[a],t);break;case"source":Ke("error",t);break;case"img":case"image":case"link":Ke("error",t),Ke("load",t);break;case"details":Ke("toggle",t);break;case"input":X0("input",l),Ke("invalid",t),ff(t,l),Bf(t,l.value,l.defaultValue,l.checked,l.defaultChecked,l.type,l.name,!0);break;case"option":Af(t,l);break;case"select":X0("select",l),Ke("invalid",t),Pf(t,l);break;case"textarea":X0("textarea",l),Ke("invalid",t),Lf(t,l),Ef(t,l.value,l.defaultValue,l.children)}a=l.children,typeof a!=="string"&&typeof a!=="number"&&typeof a!=="bigint"||t.textContent===""+a||l.suppressHydrationWarning===!0||vH(t.textContent,a)?(l.popover!=null&&(Ke("beforetoggle",t),Ke("toggle",t)),l.onScroll!=null&&Ke("scroll",t),l.onScrollEnd!=null&&Ke("scrollend",t),l.onClick!=null&&(t.onclick=po),t=!0):t=!1,t||Nn(e,!0)}function Hc(e){for(sa=e.return;sa;)switch(sa.tag){case 5:case 31:case 13:Ml=!1;return;case 27:case 3:Ml=!0;return;default:sa=sa.return}}function Y0(e){if(e!==sa)return!1;if(!Me)return Hc(e),Me=!0,!1;var t=e.tag,a;if(a=t!==3&&t!==27){if(a=t===5)a=e.type,a=!(a!=="form"&&a!=="button")||Ap(e.type,e.memoizedProps);a=!a}if(a&&Ht){for(a=Ht;a;){var l=Xr(e,0),n=$P(a);l.serverTail.push(n),a=n.type==="Suspense"?mp(a):fl(a.nextSibling)}Nn(e)}if(Hc(e),t===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error("Expected to have a hydrated suspense instance. This error is likely caused by a bug in React. Please file an issue.");Ht=mp(e)}else if(t===31){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error("Expected to have a hydrated suspense instance. This error is likely caused by a bug in React. Please file an issue.");Ht=mp(e)}else t===27?(t=Ht,Zn(e.type)?(e=pb,pb=null,Ht=e):Ht=t):Ht=sa?fl(e.stateNode.nextSibling):null;return!0}function Mr(){Ht=sa=null,go=Me=!1}function gD(){var e=rr;return e!==null&&(Ga===null?Ga=e:Ga.push.apply(Ga,e),rr=null),e}function bd(e){rr===null?rr=[e]:rr.push(e)}function XD(){var e=Al;if(e!==null){Al=null;for(var t=HD(e);0<e.children.length;)e=e.children[0];te(e.fiber,function(){console.error(`A tree hydrated but some attributes of the server rendered HTML didn't match the client properties. This won't be patched up. This can happen if a SSR-ed Client Component used:

- A server/client branch \`if (typeof window !== 'undefined')\`.
- Variable input such as \`Date.now()\` or \`Math.random()\` which changes each time it's called.
- Date formatting in a user's locale which doesn't match the server.
- External changing data without sending a snapshot of it along with the HTML.
- Invalid HTML tag nesting.

It can also happen if the client has a browser extension installed which messes with the HTML before React loaded.

%s%s`,"https://react.dev/link/hydration-mismatch",t)})}}function Pc(){Li=X$=null,Ii=!1}function vn(e,t,a){ce(Ah,t._currentValue,e),t._currentValue=a,ce(Hh,t._currentRenderer,e),t._currentRenderer!==void 0&&t._currentRenderer!==null&&t._currentRenderer!==v2&&console.error("Detected multiple renderers concurrently rendering the same context provider. This is currently unsupported."),t._currentRenderer=v2}function nn(e,t){e._currentValue=Ah.current;var a=Hh.current;se(Hh,t),e._currentRenderer=a,se(Ah,t)}function Lc(e,t,a){for(;e!==null;){var l=e.alternate;if((e.childLanes&t)!==t?(e.childLanes|=t,l!==null&&(l.childLanes|=t)):l!==null&&(l.childLanes&t)!==t&&(l.childLanes|=t),e===a)break;e=e.return}e!==a&&console.error("Expected to find the propagation root when scheduling context work. This error is likely caused by a bug in React. Please file an issue.")}function MD(e,t,a,l){var n=e.child;n!==null&&(n.return=e);for(;n!==null;){var r=n.dependencies;if(r!==null){var d=n.child;r=r.firstContext;e:for(;r!==null;){var s=r;r=n;for(var p=0;p<t.length;p++)if(s.context===t[p]){r.lanes|=a,s=r.alternate,s!==null&&(s.lanes|=a),Lc(r.return,a,e),l||(d=null);break e}r=s.next}}else if(n.tag===18){if(d=n.return,d===null)throw Error("We just came from a parent so we must have had a parent. This is a bug in React.");d.lanes|=a,r=d.alternate,r!==null&&(r.lanes|=a),Lc(d,a,e),d=null}else n.tag===13&&n.memoizedState!==null&&n.memoizedState.dehydrated===null?(n.lanes|=a,d=n.alternate,d!==null&&(d.lanes|=a),Lc(n.return,a,e),d=n.child,d=d!==null?d.sibling:null):d=n.child;if(d!==null)d.return=n;else for(d=n;d!==null;){if(d===e){d=null;break}if(n=d.sibling,n!==null){n.return=d.return,d=n;break}d=d.return}n=d}}function qr(e,t,a,l){e=null;for(var n=t,r=!1;n!==null;){if(!r){if((n.flags&524288)!==0)r=!0;else if((n.flags&262144)!==0)break}if(n.tag===10){var d=n.alternate;if(d===null)throw Error("Should have a current fiber. This is a bug in React.");if(d=d.memoizedProps,d!==null){var s=n.type;Na(n.pendingProps.value,d.value)||(e!==null?e.push(s):e=[s])}}else if(n===H$.current){if(d=n.alternate,d===null)throw Error("Should have a current fiber. This is a bug in React.");d.memoizedState.memoizedState!==n.memoizedState.memoizedState&&(e!==null?e.push(Oi):e=[Oi])}n=n.return}return e!==null&&MD(t,e,a,l),t.flags|=262144,e!==null}function Ic(e){for(e=e.firstContext;e!==null;){if(!Na(e.context._currentValue,e.memoizedValue))return!0;e=e.next}return!1}function Nr(e){X$=e,Li=null,e=e.dependencies,e!==null&&(e.firstContext=null)}function mt(e){return Ii&&console.error("Context can only be read while React is rendering. In classes, you can read it in the render method or getDerivedStateFromProps. In function components, you can read it directly in the function body, but not inside Hooks like useReducer() or useMemo()."),pB(X$,e)}function Ec(e,t){return X$===null&&Nr(e),pB(e,t)}function pB(e,t){var a=t._currentValue;if(t={context:t,memoizedValue:a,next:null},Li===null){if(e===null)throw Error("Context can only be read while React is rendering. In classes, you can read it in the render method or getDerivedStateFromProps. In function components, you can read it directly in the function body, but not inside Hooks like useReducer() or useMemo().");Li=t,e.dependencies={lanes:0,firstContext:t,_debugThenableState:null},e.flags|=524288}else Li=Li.next=t;return a}function qD(){return{controller:new jT,data:new Map,refCount:0}}function vr(e){e.controller.signal.aborted&&console.warn("A cache instance was retained after it was already freed. This likely indicates a bug in React."),e.refCount++}function fd(e){e.refCount--,0>e.refCount&&console.warn("A cache instance was released after it was already freed. This likely indicates a bug in React."),e.refCount===0&&VT(_T,function(){e.controller.abort()})}function hB(e,t){if((e.pendingLanes&4194048)!==0){var a=e.transitionTypes;a===null&&(a=e.transitionTypes=[]);for(e=0;e<t.length;e++){var l=t[e];a.indexOf(l)===-1&&a.push(l)}}}function NC(e){var t=e.transitionTypes;return e.transitionTypes=null,t}function fo(e,t,a){if((e&127)!==0)0>Xo&&(Xo=wt(),rs=M$(t),Ph=t,a!=null&&(Lh=x(a)),(ke&(la|Ll))!==Da&&(Mt=!0,dr=ns),e=Nd(),t=qd(),e!==Ei||t!==is?Ei=-1.1:t!==null&&(dr=ns),Zr=e,is=t);else if((e&4194048)!==0&&0>ql&&(ql=wt(),ds=M$(t),Y2=t,a!=null&&(G2=x(a)),0>An)){if(e=Nd(),t=qd(),e!==cr||t!==kr)cr=-1.1;sr=e,kr=t}}function vC(e){if(0>Xo){Xo=wt(),rs=e._debugTask!=null?e._debugTask:null,(ke&(la|Ll))!==Da&&(dr=ns);var t=Nd(),a=qd();t!==Ei||a!==is?Ei=-1.1:a!==null&&(dr=ns),Zr=t,is=a}if(0>ql&&(ql=wt(),ds=e._debugTask!=null?e._debugTask:null,0>An)){if(e=Nd(),t=qd(),e!==cr||t!==kr)cr=-1.1;sr=e,kr=t}}function rn(){var e=_r;return _r=0,e}function mc(e){var t=_r;return _r=e,t}function Bd(e){var t=_r;return _r+=e,t}function Cc(){Le=Ae=-1.1}function ul(){var e=Ae;return Ae=-1.1,e}function Dl(e){0<=e&&(Ae=e)}function Bo(){var e=Tt;return Tt=-0,e}function Ao(e){0<=e&&(Tt=e)}function Ho(){var e=Ct;return Ct=null,e}function Po(){var e=Mt;return Mt=!1,e}function ND(e){va=wt(),0>e.actualStartTime&&(e.actualStartTime=va)}function vD(e){if(0<=va){var t=wt()-va;e.actualDuration+=t,e.selfBaseDuration=t,va=-1}}function bB(e){if(0<=va){var t=wt()-va;e.actualDuration+=t,va=-1}}function Lo(){if(0<=va){var e=wt(),t=e-va;va=-1,_r+=t,Tt+=t,Le=e}}function fB(e){Ct===null&&(Ct=[]),Ct.push(e),Bn===null&&(Bn=[]),Bn.push(e)}function Io(){va=wt(),0>Ae&&(Ae=va)}function Ad(e){for(var t=e.child;t;)e.actualDuration+=t.actualDuration,t=t.sibling}function YC(e,t){if(cs===null){var a=cs=[];Ch=0,$r=cp(),mi={status:"pending",value:void 0,then:function(l){a.push(l)}}}return Ch++,t.then(BB,BB),t}function BB(){if(--Ch===0&&(-1<ql||(An=-1.1),os=null,cs!==null)){mi!==null&&(mi.status="fulfilled");var e=cs;cs=null,$r=0,mi=null;for(var t=0;t<e.length;t++)(0,e[t])()}}function GC(e,t){var a=[],l={status:"pending",value:null,reason:null,then:function(n){a.push(n)}};return e.then(function(){l.status="fulfilled",l.value=t;for(var n=0;n<a.length;n++)(0,a[n])(t)},function(n){l.status="rejected",l.reason=n;for(n=0;n<a.length;n++)(0,a[n])(void 0)}),l}function YD(){var e=e0.current;return e!==null?e:ft.pooledCache}function Fc(e,t){t===null?ce(e0,e0.current,e):ce(e0,t.pool,e)}function AB(){var e=YD();return e===null?null:{parent:Vt._currentValue,pool:e}}function HB(){return{didWarnAboutUncachedPromise:!1,thenables:[]}}function PB(e){return e=e.status,e==="fulfilled"||e==="rejected"}function LB(e,t,a,l){v.actQueue!==null&&(v.didUsePromise=!0);var n=e.thenables;if(a=n[a],a===void 0?n.push(t):a!==t&&(e.didWarnAboutUncachedPromise||(e.didWarnAboutUncachedPromise=!0,console.error("A component was suspended by an uncached promise. Creating promises inside a Client Component or hook is not yet supported, except via a Suspense-compatible library or framework.")),t.then(po,po),t=a),t._debugInfo===void 0){e=performance.now(),n=t.displayName;var r={name:typeof n==="string"?n:"Promise",start:e,end:e,value:t};t._debugInfo=[{awaited:r}],t.status!=="fulfilled"&&t.status!=="rejected"&&(e=function(){r.end=performance.now()},t.then(e,e))}switch(t.status){case"fulfilled":return t.value;case"rejected":if(l=t.reason,EB(l),l===void 0&&!("reason"in t))throw Error("A rejected Promise was passed to React without a `reason` property. React threw a generic error from where the Promise was used to assist in identifying the problematic Promise. Make sure that instrumented Promises correctly set the `reason` property when setting `status` to `'rejected'`.");throw l;default:if(typeof t.status==="string")t.then(po,po);else{if(e=ft,e!==null&&100<e.shellSuspendCounter)throw Error("An unknown Component is an async Client Component. Only Server Components can be async at the moment. This error is often caused by accidentally adding `'use client'` to a module that was originally written for the server.");e=t,e.status="pending",e.then(function(d){if(t.status==="pending"){var s=t;s.status="fulfilled",s.value=d}},function(d){if(t.status==="pending"){var s=t;s.status="rejected",s.reason=d}})}switch(t.status){case"fulfilled":return t.value;case"rejected":throw l=t.reason,EB(l),l}throw l0=t,fs=!0,yh||l===null||l.alternate!==null||(a0=l,z$=Error("This library called use() to suspend in a previous render but did not call use() when it finished. This indicates an incorrect use of use(). Learn more: https://react.dev/warnings/conditional-use-of-use")),Ci}}function Yn(e){try{return tR(e)}catch(t){if(t!==null&&typeof t==="object"&&typeof t.then==="function")throw l0=t,fs=!0,Ci;throw t}}function IB(){if(l0===null)throw Error("Expected a suspended thenable. This is a bug in React. Please file an issue.");var e=l0;return l0=null,fs=!1,e}function EB(e){if(e===Ci||e===U$)throw Error("Hooks are not supported inside an async component. This error is often caused by accidentally adding `'use client'` to a module that was originally written for the server.")}function mB(e,t){return e===t?!0:e.tag!==t.tag||e.type!==t.type||e.key!==t.key||e.index!==t.index||e.tag===3&&e.stateNode!==t.stateNode||e.return===null||t.return===null?!1:mB(e.return,t.return)}function Sa(e){var t=Ue;return e!=null&&(Ue=t===null?e:t.concat(e)),t}function GD(){var e=Ue;if(e!=null){for(var t=e.length-1;0<=t;t--)if(e[t].name!=null){var a=e[t].debugTask;if(a!=null)return a}}return null}function Tc(e,t,a){for(var l=Object.keys(e.props),n=0;n<l.length;n++){var r=l[n];if(r!=="children"&&r!=="key"&&r!=="ref"){t===null&&(t=fc(e,a.mode,0),t._debugInfo=Ue,t.return=a),te(t,function(d){console.error("Invalid prop `%s` supplied to `React.Fragment`. React.Fragment can only have `key`, `ref`, and `children` props.",d)},r);break}}}function Rc(e){var t=Bs;return Bs+=1,Fi===null&&(Fi=HB()),LB(Fi,e,t,null)}function Gn(e,t){t=t.props.ref,e.ref=t!==void 0?t:null}function CB(e,t){if(t.$$typeof===RF)throw Error(`A React Element from an older version of React was rendered. This is not supported. It can happen if:
- Multiple copies of the "react" package is used.
- A library pre-bundled an old copy of "react" or "react/jsx-runtime".
- A compiler tries to "inline" JSX instead of using the runtime.`);throw e=Object.prototype.toString.call(t),Error("Objects are not valid as a React child (found: "+(e==="[object Object]"?"object with keys {"+Object.keys(t).join(", ")+"}":e)+"). If you meant to render a collection of children, use an array instead.")}function yc(e,t){var a=GD();a!==null?a.run(CB.bind(null,e,t)):CB(e,t)}function FB(e,t){var a=x(e)||"Component";rL[a]||(rL[a]=!0,t=t.displayName||t.name||"Component",e.tag===3?console.error(`Functions are not valid as a React child. This may happen if you return %s instead of <%s /> from render. Or maybe you meant to call this function rather than return it.
  root.render(%s)`,t,t,t):console.error(`Functions are not valid as a React child. This may happen if you return %s instead of <%s /> from render. Or maybe you meant to call this function rather than return it.
  <%s>{%s}</%s>`,t,t,a,t,a))}function Sc(e,t){var a=GD();a!==null?a.run(FB.bind(null,e,t)):FB(e,t)}function TB(e,t){var a=x(e)||"Component";iL[a]||(iL[a]=!0,t=String(t),e.tag===3?console.error(`Symbols are not valid as a React child.
  root.render(%s)`,t):console.error(`Symbols are not valid as a React child.
  <%s>%s</%s>`,a,t,a))}function Qc(e,t){var a=GD();a!==null?a.run(TB.bind(null,e,t)):TB(e,t)}function RB(e){function t(E,m){if(e){var T=E.deletions;T===null?(E.deletions=[m],E.flags|=16):T.push(m)}}function a(E,m){if(!e)return null;for(;m!==null;)t(E,m),m=m.sibling;return null}function l(E){for(var m=new Map;E!==null;)E.key===null?m.set(E.index,E):m.set(E.key,E),E=E.sibling;return m}function n(E,m){return E=ln(E,m),E.index=0,E.sibling=null,E}function r(E,m,T){if(E.index=T,!e)return E.flags|=1048576,m;if(T=E.alternate,T!==null)return T=T.index,T<m?(E.flags|=2,m):T;return E.flags|=134217730,m}function d(E){return e&&E.alternate===null&&(E.flags|=134217730),E}function s(E,m,T,q){if(m===null||m.tag!==6)return m=QD(T,E.mode,q),m.return=E,m._debugOwner=E,m._debugTask=E._debugTask,m._debugInfo=Ue,m;return m=n(m,T),m.return=E,m._debugInfo=Ue,m}function p(E,m,T,q){var O=T.type;if(O===ii)return m=P(E,m,T.props.children,q,T.key),Gn(m,T),Tc(T,m,E),m;if(m!==null&&(m.elementType===O||oB(m,T)||typeof O==="object"&&O!==null&&O.$$typeof===za&&Yn(O)===m.type))return m=n(m,T.props),Gn(m,T),m.return=E,m._debugOwner=T._owner,m._debugInfo=Ue,m;return m=fc(T,E.mode,q),Gn(m,T),m.return=E,m._debugInfo=Ue,m}function h(E,m,T,q){if(m===null||m.tag!==4||m.stateNode.containerInfo!==T.containerInfo||m.stateNode.implementation!==T.implementation)return m=JD(T,E.mode,q),m.return=E,m._debugInfo=Ue,m;return m=n(m,T.children||[]),m.return=E,m._debugInfo=Ue,m}function P(E,m,T,q,O){if(m===null||m.tag!==7)return m=gr(T,E.mode,q,O),m.return=E,m._debugOwner=E,m._debugTask=E._debugTask,m._debugInfo=Ue,m;return m=n(m,T),m.return=E,m._debugInfo=Ue,m}function F(E,m,T){if(typeof m==="string"&&m!==""||typeof m==="number"||typeof m==="bigint")return m=QD(""+m,E.mode,T),m.return=E,m._debugOwner=E,m._debugTask=E._debugTask,m._debugInfo=Ue,m;if(typeof m==="object"&&m!==null){switch(m.$$typeof){case Ro:return T=fc(m,E.mode,T),Gn(T,m),T.return=E,E=Sa(m._debugInfo),T._debugInfo=Ue,Ue=E,T;case ri:return m=JD(m,E.mode,T),m.return=E,m._debugInfo=Ue,m;case za:var q=Sa(m._debugInfo);return m=Yn(m),E=F(E,m,T),Ue=q,E}if(ta(m)||Ce(m))return T=gr(m,E.mode,T,null),T.return=E,T._debugOwner=E,T._debugTask=E._debugTask,E=Sa(m._debugInfo),T._debugInfo=Ue,Ue=E,T;if(typeof m.then==="function")return q=Sa(m._debugInfo),E=F(E,Rc(m),T),Ue=q,E;if(m.$$typeof===Zl)return F(E,Ec(E,m),T);yc(E,m)}return typeof m==="function"&&Sc(E,m),typeof m==="symbol"&&Qc(E,m),null}function C(E,m,T,q){var O=m!==null?m.key:null;if(typeof T==="string"&&T!==""||typeof T==="number"||typeof T==="bigint")return O!==null?null:s(E,m,""+T,q);if(typeof T==="object"&&T!==null){switch(T.$$typeof){case Ro:return T.key===O?(O=Sa(T._debugInfo),E=p(E,m,T,q),Ue=O,E):null;case ri:return T.key===O?h(E,m,T,q):null;case za:return O=Sa(T._debugInfo),T=Yn(T),E=C(E,m,T,q),Ue=O,E}if(ta(T)||Ce(T)){if(O!==null)return null;return O=Sa(T._debugInfo),E=P(E,m,T,q,null),Ue=O,E}if(typeof T.then==="function")return O=Sa(T._debugInfo),E=C(E,m,Rc(T),q),Ue=O,E;if(T.$$typeof===Zl)return C(E,m,Ec(E,T),q);yc(E,T)}return typeof T==="function"&&Sc(E,T),typeof T==="symbol"&&Qc(E,T),null}function Q(E,m,T,q,O){if(typeof q==="string"&&q!==""||typeof q==="number"||typeof q==="bigint")return E=E.get(T)||null,s(m,E,""+q,O);if(typeof q==="object"&&q!==null){switch(q.$$typeof){case Ro:return T=E.get(q.key===null?T:q.key)||null,E=Sa(q._debugInfo),m=p(m,T,q,O),Ue=E,m;case ri:return E=E.get(q.key===null?T:q.key)||null,h(m,E,q,O);case za:var Ie=Sa(q._debugInfo);return q=Yn(q),m=Q(E,m,T,q,O),Ue=Ie,m}if(ta(q)||Ce(q))return T=E.get(T)||null,E=Sa(q._debugInfo),m=P(m,T,q,O,null),Ue=E,m;if(typeof q.then==="function")return Ie=Sa(q._debugInfo),m=Q(E,m,T,Rc(q),O),Ue=Ie,m;if(q.$$typeof===Zl)return Q(E,m,T,Ec(m,q),O);yc(m,q)}return typeof q==="function"&&Sc(m,q),typeof q==="symbol"&&Qc(m,q),null}function G(E,m,T,q){if(typeof T!=="object"||T===null)return q;switch(T.$$typeof){case Ro:case ri:S(E,m,T);var O=T.key;if(typeof O!=="string")break;if(q===null){q=new Set,q.add(O);break}if(!q.has(O)){q.add(O);break}te(m,function(){console.error("Encountered two children with the same key, `%s`. Keys should be unique so that components maintain their identity across updates. Non-unique keys may cause children to be duplicated and/or omitted — the behavior is unsupported and could change in a future version.",O)});break;case za:T=Yn(T),G(E,m,T,q)}return q}function ae(E,m,T,q){for(var O=null,Ie=null,he=null,Je=m,Ne=m=0,St=null;Je!==null&&Ne<T.length;Ne++){Je.index>Ne?(St=Je,Je=null):St=Je.sibling;var pt=C(E,Je,T[Ne],q);if(pt===null){Je===null&&(Je=St);break}O=G(E,pt,T[Ne],O),e&&Je&&pt.alternate===null&&t(E,Je),m=r(pt,m,Ne),he===null?Ie=pt:he.sibling=pt,he=pt,Je=St}if(Ne===T.length)return a(E,Je),Me&&on(E,Ne),Ie;if(Je===null){for(;Ne<T.length;Ne++)Je=F(E,T[Ne],q),Je!==null&&(O=G(E,Je,T[Ne],O),m=r(Je,m,Ne),he===null?Ie=Je:he.sibling=Je,he=Je);return Me&&on(E,Ne),Ie}for(Je=l(Je);Ne<T.length;Ne++)St=Q(Je,E,Ne,T[Ne],q),St!==null&&(O=G(E,St,T[Ne],O),e&&(pt=St.alternate,pt!==null&&Je.delete(pt.key===null?Ne:pt.key)),m=r(St,m,Ne),he===null?Ie=St:he.sibling=St,he=St);return e&&Je.forEach(function(Cn){return t(E,Cn)}),Me&&on(E,Ne),Ie}function pe(E,m,T,q){if(T==null)throw Error("An iterable object provided no iterator.");for(var O=null,Ie=null,he=m,Je=m=0,Ne=null,St=null,pt=T.next();he!==null&&!pt.done;Je++,pt=T.next()){he.index>Je?(Ne=he,he=null):Ne=he.sibling;var Cn=C(E,he,pt.value,q);if(Cn===null){he===null&&(he=Ne);break}St=G(E,Cn,pt.value,St),e&&he&&Cn.alternate===null&&t(E,he),m=r(Cn,m,Je),Ie===null?O=Cn:Ie.sibling=Cn,Ie=Cn,he=Ne}if(pt.done)return a(E,he),Me&&on(E,Je),O;if(he===null){for(;!pt.done;Je++,pt=T.next())he=F(E,pt.value,q),he!==null&&(St=G(E,he,pt.value,St),m=r(he,m,Je),Ie===null?O=he:Ie.sibling=he,Ie=he);return Me&&on(E,Je),O}for(he=l(he);!pt.done;Je++,pt=T.next())Ne=Q(he,E,Je,pt.value,q),Ne!==null&&(St=G(E,Ne,pt.value,St),e&&(pt=Ne.alternate,pt!==null&&he.delete(pt.key===null?Je:pt.key)),m=r(Ne,m,Je),Ie===null?O=Ne:Ie.sibling=Ne,Ie=Ne);return e&&he.forEach(function(CR){return t(E,CR)}),Me&&on(E,Je),O}function xe(E,m,T,q){if(typeof T==="object"&&T!==null&&T.type===ii&&T.key===null&&T.props.ref===void 0&&(Tc(T,null,E),T=T.props.children),typeof T==="object"&&T!==null){switch(T.$$typeof){case Ro:var O=Sa(T._debugInfo);e:{for(var Ie=T.key;m!==null;){if(m.key===Ie){if(Ie=T.type,Ie===ii){if(m.tag===7){a(E,m.sibling),q=n(m,T.props.children),Gn(q,T),q.return=E,q._debugOwner=T._owner,q._debugInfo=Ue,Tc(T,q,E),E=q;break e}}else if(m.elementType===Ie||oB(m,T)||typeof Ie==="object"&&Ie!==null&&Ie.$$typeof===za&&Yn(Ie)===m.type){a(E,m.sibling),q=n(m,T.props),Gn(q,T),q.return=E,q._debugOwner=T._owner,q._debugInfo=Ue,E=q;break e}a(E,m);break}else t(E,m);m=m.sibling}T.type===ii?(q=gr(T.props.children,E.mode,q,T.key),Gn(q,T),q.return=E,q._debugOwner=E,q._debugTask=E._debugTask,q._debugInfo=Ue,Tc(T,q,E),E=q):(q=fc(T,E.mode,q),Gn(q,T),q.return=E,q._debugInfo=Ue,E=q)}return E=d(E),Ue=O,E;case ri:e:{O=T;for(T=O.key;m!==null;){if(m.key===T)if(m.tag===4&&m.stateNode.containerInfo===O.containerInfo&&m.stateNode.implementation===O.implementation){a(E,m.sibling),q=n(m,O.children||[]),q.return=E,E=q;break e}else{a(E,m);break}else t(E,m);m=m.sibling}q=JD(O,E.mode,q),q.return=E,E=q}return d(E);case za:return O=Sa(T._debugInfo),T=Yn(T),E=xe(E,m,T,q),Ue=O,E}if(ta(T))return ae(E,m,T,q);if(Ce(T)){if(O=T,T=Ce(O),typeof T!=="function")throw Error("An object is not an iterable. This error is likely caused by a bug in React. Please file an issue.");if(Ie=T.call(O),Ie===O){if(E.tag!==0||Object.prototype.toString.call(E.type)!=="[object GeneratorFunction]"||Object.prototype.toString.call(Ie)!=="[object Generator]")oL||console.error("Using Iterators as children is unsupported and will likely yield unexpected results because enumerating a generator mutates it. You may convert it to an array with `Array.from()` or the `[...spread]` operator before rendering. You can also use an Iterable that can iterate multiple times over the same items."),oL=!0}else O.entries!==T||Sh||(console.error("Using Maps as children is not supported. Use an array of keyed ReactElements instead."),Sh=!0);return pe(E,m,Ie,q)}if(typeof T.then==="function")return O=Sa(T._debugInfo),E=xe(E,m,Rc(T),q),Ue=O,E;if(T.$$typeof===Zl)return xe(E,m,Ec(E,T),q);yc(E,T)}if(typeof T==="string"&&T!==""||typeof T==="number"||typeof T==="bigint")return O=""+T,m!==null&&m.tag===6?(a(E,m.sibling),q=n(m,O),q.return=E,E=q):(a(E,m),q=QD(O,E.mode,q),q.return=E,q._debugOwner=E,q._debugTask=E._debugTask,q._debugInfo=Ue,E=q),d(E);return typeof T==="function"&&Sc(E,T),typeof T==="symbol"&&Qc(E,T),a(E,m)}return function(E,m,T,q){var O=Ue;Ue=null;try{Bs=0;var Ie=xe(E,m,T,q);return Fi=null,Ie}catch(St){if(St===Ci||St===U$)throw St;var he=I(29,St,null,E.mode);he.lanes=q,he.return=E;var Je=he._debugInfo=Ue;if(he._debugOwner=E._debugOwner,he._debugTask=E._debugTask,Je!=null){for(var Ne=Je.length-1;0<=Ne;Ne--)if(typeof Je[Ne].stack==="string"){he._debugOwner=Je[Ne],he._debugTask=Je[Ne].debugTask;break}}return he}finally{Ue=O}}}function yB(e,t){var a=ta(e);return e=!a&&typeof Ce(e)==="function",a||e?(a=a?"array":"iterable",console.error("A nested %s was passed to row #%s in <SuspenseList />. Wrap it in an additional SuspenseList to configure its revealOrder: <SuspenseList revealOrder=...> ... <SuspenseList revealOrder=...>{%s}</SuspenseList> ... </SuspenseList>",a,t,a),!1):!0}function wD(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function UD(e,t){e=e.updateQueue,t.updateQueue===e&&(t.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,callbacks:null})}function wn(e){return{lane:e,tag:sL,payload:null,callback:null,next:null}}function Un(e,t,a){var l=e.updateQueue;if(l===null)return null;if(l=l.shared,Jh===l&&!uL){var n=x(e);console.error(`An update (setState, replaceState, or forceUpdate) was scheduled from inside an update function. Update functions should be pure, with zero side-effects. Consider using componentDidUpdate or a callback.

Please update the following component: %s`,n),uL=!0}if((ke&la)!==Da)return n=l.pending,n===null?t.next=t:(t.next=n.next,n.next=t),l.pending=t,t=bc(e),lB(e,null,a),t;return hc(e,l,t,a),bc(e)}function Hd(e,t,a){if(t=t.updateQueue,t!==null&&(t=t.shared,(a&4194048)!==0)){var l=t.lanes;l&=e.pendingLanes,a|=l,t.lanes=a,oe(e,a)}}function Jc(e,t){var a=e.updateQueue,l=e.alternate;if(l!==null&&(l=l.updateQueue,a===l)){var n=null,r=null;if(a=a.firstBaseUpdate,a!==null){do{var d={lane:a.lane,tag:a.tag,payload:a.payload,callback:null,next:null};r===null?n=r=d:r=r.next=d,a=a.next}while(a!==null);r===null?n=r=t:r=r.next=t}else n=r=t;a={baseState:l.baseState,firstBaseUpdate:n,lastBaseUpdate:r,shared:l.shared,callbacks:l.callbacks},e.updateQueue=a;return}e=a.lastBaseUpdate,e===null?a.firstBaseUpdate=t:e.next=t,a.lastBaseUpdate=t}function Pd(){if(xh){var e=mi;if(e!==null)throw e}}function Ld(e,t,a,l){xh=!1;var n=e.updateQueue;ur=!1,Jh=n.shared;var{firstBaseUpdate:r,lastBaseUpdate:d}=n,s=n.shared.pending;if(s!==null){n.shared.pending=null;var p=s,h=p.next;p.next=null,d===null?r=h:d.next=h,d=p;var P=e.alternate;P!==null&&(P=P.updateQueue,s=P.lastBaseUpdate,s!==d&&(s===null?P.firstBaseUpdate=h:s.next=h,P.lastBaseUpdate=p))}if(r!==null){var F=n.baseState;d=0,P=h=p=null,s=r;do{var C=s.lane&-536870913,Q=C!==s.lane;if(Q?(ye&C)===C:(l&C)===C){C!==0&&C===$r&&(xh=!0),P!==null&&(P=P.next={lane:0,tag:s.tag,payload:s.payload,callback:null,next:null});e:{C=e;var G=s,ae=t,pe=a;switch(G.tag){case cL:if(G=G.payload,typeof G==="function"){Ii=!0;var xe=G.call(pe,F,ae);if(C.mode&Ia){ut(!0);try{G.call(pe,F,ae)}finally{ut(!1)}}Ii=!1,F=xe;break e}F=G;break e;case Qh:C.flags=C.flags&-65537|128;case sL:if(xe=G.payload,typeof xe==="function"){if(Ii=!0,G=xe.call(pe,F,ae),C.mode&Ia){ut(!0);try{xe.call(pe,F,ae)}finally{ut(!1)}}Ii=!1}else G=xe;if(G===null||G===void 0)break e;F=ge({},F,G);break e;case $L:ur=!0}}C=s.callback,C!==null&&(e.flags|=64,Q&&(e.flags|=8192),Q=n.callbacks,Q===null?n.callbacks=[C]:Q.push(C))}else Q={lane:C,tag:s.tag,payload:s.payload,callback:s.callback,next:null},P===null?(h=P=Q,p=F):P=P.next=Q,d|=C;if(s=s.next,s===null)if(s=n.shared.pending,s===null)break;else Q=s,s=Q.next,Q.next=null,n.lastBaseUpdate=Q,n.shared.pending=null}while(1);P===null&&(p=F),n.baseState=p,n.firstBaseUpdate=h,n.lastBaseUpdate=P,r===null&&(n.shared.lanes=0),hr|=d,e.lanes=d,e.memoizedState=F}Jh=null}function SB(e,t){if(typeof e!=="function")throw Error("Invalid argument passed as callback. Expected a function. Instead received: "+e);e.call(t)}function wC(e,t){var a=e.shared.hiddenCallbacks;if(a!==null)for(e.shared.hiddenCallbacks=null,e=0;e<a.length;e++)SB(a[e],t)}function QB(e,t){var a=e.callbacks;if(a!==null)for(e.callbacks=null,e=0;e<a.length;e++)SB(a[e],t)}function JB(e,t){var a=Go;ce(K$,a,e),ce(Dr,t,e),Go=a|t.baseLanes}function OD(e){ce(K$,Go,e),ce(Dr,Dr.current,e)}function zD(e){Go=K$.current,se(Dr,e),se(K$,e)}function On(e){var t=e.alternate;ce(Ba,Ba.current&Ti,e),ce(fa,e,e),Ea===null&&(t===null||Dr.current!==null?Ea=e:t.memoizedState!==null&&(Ea=e))}function KD(e){ce(Ba,Ba.current,e),ce(fa,e,e),Ea===null&&(Ea=e)}function xB(e){e.tag===22?(ce(Ba,Ba.current,e),ce(fa,e,e),Ea===null&&(Ea=e)):zn(e)}function zn(e){ce(Ba,Ba.current,e),ce(fa,fa.current,e)}function pl(e){se(fa,e),Ea===e&&(Ea=null),se(Ba,e)}function Id(e,t){ce(fa,fa.current,e),ce(Ba,t,e)}function jD(e){se(Ba,e),se(fa,e),Ea===e&&(Ea=null)}function xc(e){for(var t=e;t!==null;){if(t.tag===13){var a=t.memoizedState;if(a!==null&&(a=a.dehydrated,a===null||Ip(a)||Ep(a)))return t}else if(t.tag===19&&t.memoizedProps.revealOrder!=="independent"){if((t.flags&128)!==0)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}function Ge(){var e=M;vl===null?vl=[e]:vl.push(e)}function U(){var e=M;if(vl!==null&&(Pn++,vl[Pn]!==e)){var t=x(Fe);if(!DL.has(t)&&(DL.add(t),vl!==null)){for(var a="",l=0;l<=Pn;l++){var n=vl[l],r=l===Pn?e:n;for(n=l+1+". "+n;30>n.length;)n+=" ";n+=r+`
`,a+=n}console.error(`React has detected a change in the order of Hooks called by %s. This will lead to bugs and errors if not fixed. For more information, read the Rules of Hooks: https://react.dev/link/rules-of-hooks

   Previous render            Next render
   ------------------------------------------------------
%s   ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
`,t,a)}}}function G0(e){e===void 0||e===null||ta(e)||console.error("%s received a final argument that is not an array (instead, received `%s`). When specified, the final argument must be an array.",M,typeof e)}function gc(){var e=x(Fe);hL.has(e)||(hL.add(e),console.error("ReactDOM.useFormState has been renamed to React.useActionState. Please update %s to use React.useActionState.",e))}function vt(){throw Error(`Invalid hook call. Hooks can only be called inside of the body of a function component. This could happen for one of the following reasons:
1. You might have mismatching versions of React and the renderer (such as React DOM)
2. You might be breaking the Rules of Hooks
3. You might have more than one copy of React in the same app
See https://react.dev/link/invalid-hook-call for tips about how to debug and fix this problem.`)}function VD(e,t){if(Ls)return!1;if(t===null)return console.error("%s received a final argument during this render, but not during the previous render. Even though the final argument is optional, its type cannot change between renders.",M),!1;e.length!==t.length&&console.error(`The final argument passed to %s changed size between renders. The order and size of this array must remain constant.

Previous: %s
Incoming: %s`,M,"["+t.join(", ")+"]","["+e.join(", ")+"]");for(var a=0;a<t.length&&a<e.length;a++)if(!Na(e[a],t[a]))return!1;return!0}function _D(e,t,a,l,n,r){if(Hn=r,Fe=t,vl=e!==null?e._debugHookTypes:null,Pn=-1,Ls=e!==null&&e.type!==t.type,Object.prototype.toString.call(a)==="[object AsyncFunction]"||Object.prototype.toString.call(a)==="[object AsyncGeneratorFunction]")r=x(Fe),gh.has(r)||(gh.add(r),console.error("%s is an async Client Component. Only Server Components can be async at the moment. This error is often caused by accidentally adding `'use client'` to a module that was originally written for the server.",r===null?"An unknown Component":"<"+r+">"));t.memoizedState=null,t.updateQueue=null,t.lanes=0,v.H=e!==null&&e.memoizedState!==null?Mh:vl!==null?bL:Xh,n0=r=(t.mode&Ia)!==Ee;var d=Fh(a,l,n);if(n0=!1,yi&&(d=ZD(t,a,l,n)),r){ut(!0);try{d=ZD(t,a,l,n)}finally{ut(!1)}}return gB(e,t),d}function gB(e,t){t._debugHookTypes=vl,t.dependencies===null?Mo!==null&&(t.dependencies={lanes:0,firstContext:null,_debugThenableState:Mo}):t.dependencies._debugThenableState=Mo;var a=Mo;if(a0!==null&&mB(a0,t)&&(a!==null||z$===null||yh||(yh=!0,console.error(z$)),z$=a0=null),v.H=_$,a=bt!==null&&bt.next!==null,Hn=0,vl=M=_t=bt=Fe=null,Pn=-1,e!==null&&(e.flags&1206910976)!==(t.flags&1206910976)&&console.error("Internal React error: Expected static flag was missing. Please notify the React team."),j$=!1,Ps=0,Mo=null,a)throw Error("Rendered fewer hooks than expected. This may be caused by an accidental early return statement.");e===null||Ut||(e=e.dependencies,e!==null&&Ic(e)&&(Ut=!0)),fs?(fs=!1,e=!0):e=!1,e&&(t=x(t)||"Unknown",pL.has(t)||gh.has(t)||(pL.add(t),console.error("`use` was called from inside a try/catch block. This is not allowed and can lead to unexpected behavior. To handle errors triggered by `use`, wrap your component in a error boundary.")))}function ZD(e,t,a,l){Fe=e;var n=0;do{if(yi&&(Mo=null),Ps=0,yi=!1,n>=lR)throw Error("Too many re-renders. React limits the number of renders to prevent an infinite loop.");if(n+=1,Ls=!1,_t=bt=null,e.updateQueue!=null){var r=e.updateQueue;r.lastEffect=null,r.events=null,r.stores=null,r.memoCache!=null&&(r.memoCache.index=0)}Pn=-1,v.H=fL,r=Fh(t,a,l)}while(yi);return r}function UC(){var e=v.H,t=e.useState()[0];return t=typeof t.then==="function"?Ed(t):t,e=e.useState()[0],(bt!==null?bt.memoizedState:null)!==e&&(Fe.flags|=1024),t}function kD(){var e=V$!==0;return V$=0,e}function WD(e,t,a){t.updateQueue=e.updateQueue,t.flags=(t.mode&Wl)!==Ee?t.flags&-805308421:t.flags&-2053,e.lanes&=~a}function e1(e){if(j$){for(e=e.memoizedState;e!==null;){var t=e.queue;t!==null&&(t.pending=null),e=e.next}j$=!1}Hn=0,vl=_t=bt=Fe=null,Pn=-1,M=null,yi=!1,Ps=V$=0,Mo=null}function Qa(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return _t===null?Fe.memoizedState=_t=e:_t=_t.next=e,_t}function dt(){if(bt===null){var e=Fe.alternate;e=e!==null?e.memoizedState:null}else e=bt.next;var t=_t===null?Fe.memoizedState:_t.next;if(t!==null)_t=t,bt=e;else{if(e===null){if(Fe.alternate===null)throw Error("Update hook called on initial render. This is likely a bug in React. Please file an issue.");throw Error("Rendered more hooks than during the previous render.")}bt=e,e={memoizedState:bt.memoizedState,baseState:bt.baseState,baseQueue:bt.baseQueue,queue:bt.queue,next:null},_t===null?Fe.memoizedState=_t=e:_t=_t.next=e}return _t}function Xc(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function Ed(e){var t=Ps;return Ps+=1,Mo===null&&(Mo=HB()),e=LB(Mo,e,t,Fe),t=Fe,(_t===null?t.memoizedState:_t.next)===null&&(t=t.alternate,v.H=t!==null&&t.memoizedState!==null?Mh:Xh),e}function Kn(e){if(e!==null&&typeof e==="object"){if(typeof e.then==="function")return Ed(e);if(e.$$typeof===QF)return;if(e.$$typeof===Zl)return mt(e)}throw Error("An unsupported type was passed to use(): "+String(e))}function Yr(e){var t=null,a=Fe.updateQueue;if(a!==null&&(t=a.memoCache),t==null){var l=Fe.alternate;l!==null&&(l=l.updateQueue,l!==null&&(l=l.memoCache,l!=null&&(t={data:l.data.map(function(n){return n.slice()}),index:0})))}if(t==null&&(t={data:[],index:0}),a===null&&(a=Xc(),Fe.updateQueue=a),a.memoCache=t,a=t.data[t.index],a===void 0||Ls)for(a=t.data[t.index]=Array(e),l=0;l<e;l++)a[l]=SF;else a.length!==e&&console.error("Expected a constant size argument for each invocation of useMemoCache. The previous cache was allocated with size %s but size %s was requested.",a.length,e);return t.index++,a}function jl(e,t){return typeof t==="function"?t(e):t}function t1(e,t,a){var l=Qa();if(a!==void 0){var n=a(t);if(n0){ut(!0);try{a(t)}finally{ut(!1)}}}else n=t;return l.memoizedState=l.baseState=n,e={pending:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:n},l.queue=e,e=e.dispatch=VC.bind(null,Fe,e),[l.memoizedState,e]}function w0(e){var t=dt();return a1(t,bt,e)}function a1(e,t,a){var l=e.queue;if(l===null)throw Error("Should have a queue. You are likely calling Hooks conditionally, which is not allowed. (https://react.dev/link/invalid-hook-call)");l.lastRenderedReducer=a;var n=e.baseQueue,r=l.pending;if(r!==null){if(n!==null){var d=n.next;n.next=r.next,r.next=d}t.baseQueue!==n&&console.error("Internal error: Expected work-in-progress queue to be a clone. This is a bug in React."),t.baseQueue=n=r,l.pending=null}if(r=e.baseState,n===null)e.memoizedState=r;else{t=n.next;var s=d=null,p=null,h=t,P=!1;do{var F=h.lane&-536870913;if(F!==h.lane?(ye&F)===F:(Hn&F)===F){var C=h.revertLane;if(C===0)p!==null&&(p=p.next={lane:0,revertLane:0,gesture:null,action:h.action,hasEagerState:h.hasEagerState,eagerState:h.eagerState,next:null}),F===$r&&(P=!0);else if((Hn&C)===C){h=h.next,C===$r&&(P=!0);continue}else F={lane:0,revertLane:h.revertLane,gesture:null,action:h.action,hasEagerState:h.hasEagerState,eagerState:h.eagerState,next:null},p===null?(s=p=F,d=r):p=p.next=F,Fe.lanes|=C,hr|=C;F=h.action,n0&&a(r,F),r=h.hasEagerState?h.eagerState:a(r,F)}else C={lane:F,revertLane:h.revertLane,gesture:h.gesture,action:h.action,hasEagerState:h.hasEagerState,eagerState:h.eagerState,next:null},p===null?(s=p=C,d=r):p=p.next=C,Fe.lanes|=F,hr|=F;h=h.next}while(h!==null&&h!==t);if(p===null?d=r:p.next=s,!Na(r,e.memoizedState)&&(Ut=!0,P&&(a=mi,a!==null)))throw a;e.memoizedState=r,e.baseState=d,e.baseQueue=p,l.lastRenderedState=r}return n===null&&(l.lanes=0),[e.memoizedState,l.dispatch]}function md(e){var t=dt(),a=t.queue;if(a===null)throw Error("Should have a queue. You are likely calling Hooks conditionally, which is not allowed. (https://react.dev/link/invalid-hook-call)");a.lastRenderedReducer=e;var{dispatch:l,pending:n}=a,r=t.memoizedState;if(n!==null){a.pending=null;var d=n=n.next;do r=e(r,d.action),d=d.next;while(d!==n);Na(r,t.memoizedState)||(Ut=!0),t.memoizedState=r,t.baseQueue===null&&(t.baseState=r),a.lastRenderedState=r}return[r,l]}function l1(e,t,a){var l=Fe,n=Qa();if(Me){if(a===void 0)throw Error("Missing getServerSnapshot, which is required for server-rendered content. Will revert to client rendering.");var r=a();Ri||r===a()||(console.error("The result of getServerSnapshot should be cached to avoid an infinite loop"),Ri=!0)}else{if(r=t(),Ri||(a=t(),Na(r,a)||(console.error("The result of getSnapshot should be cached to avoid an infinite loop"),Ri=!0)),ft===null)throw Error("Expected a work-in-progress root. This is a bug in React. Please file an issue.");(ye&127)!==0||XB(l,t,r)}return n.memoizedState=r,a={value:r,getSnapshot:t},n.queue=a,vc(qB.bind(null,l,a,e),[e]),l.flags|=2048,O0(Nl|ma,{destroy:void 0},MB.bind(null,l,a,r,t),null),r}function Mc(e,t,a){var l=Fe,n=dt(),r=Me;if(r){if(a===void 0)throw Error("Missing getServerSnapshot, which is required for server-rendered content. Will revert to client rendering.");a=a()}else if(a=t(),!Ri){var d=t();Na(a,d)||(console.error("The result of getSnapshot should be cached to avoid an infinite loop"),Ri=!0)}if(d=!Na((bt||n).memoizedState,a))n.memoizedState=a,Ut=!0;n=n.queue;var s=qB.bind(null,l,n,e);if(Oa(2048,ma,s,[e]),e=n.getSnapshot!==t||d||_t!==null&&(_t.memoizedState.tag&Nl)!==Hs,O0(e?Nl|ma:ma,{destroy:void 0},MB.bind(null,l,n,a,t),null),e){if(l.flags|=2048,ft===null)throw Error("Expected a work-in-progress root. This is a bug in React. Please file an issue.");r||(Hn&127)!==0||XB(l,t,a)}return a}function XB(e,t,a){e.flags|=16384,e={getSnapshot:t,value:a},t=Fe.updateQueue,t===null?(t=Xc(),Fe.updateQueue=t,t.stores=[e]):(a=t.stores,a===null?t.stores=[e]:a.push(e))}function MB(e,t,a,l){t.value=a,t.getSnapshot=l,NB(t)&&vB(e)}function qB(e,t,a){return a(function(){NB(t)&&(fo(2,"updateSyncExternalStore()",e),vB(e))})}function NB(e){var t=e.getSnapshot;e=e.value;try{var a=t();return!Na(e,a)}catch(l){return!0}}function vB(e){var t=Pa(e,2);t!==null&&Xt(t,e,2)}function o1(e){var t=Qa();if(typeof e==="function"){var a=e;if(e=a(),n0){ut(!0);try{a()}finally{ut(!1)}}}return t.memoizedState=t.baseState=e,t.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:jl,lastRenderedState:e},t}function n1(e){e=o1(e);var t=e.queue,a=nA.bind(null,Fe,t);return t.dispatch=a,[e.memoizedState,a]}function r1(e){var t=Qa();t.memoizedState=t.baseState=e;var a={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return t.queue=a,t=H1.bind(null,Fe,!0,a),a.dispatch=t,[e,t]}function YB(e,t){var a=dt();return GB(a,bt,e,t)}function GB(e,t,a,l){return e.baseState=a,a1(e,bt,typeof l==="function"?l:jl)}function wB(e,t){var a=dt();if(bt!==null)return GB(a,bt,e,t);return a.baseState=e,[e,a.queue.dispatch]}function OC(e,t,a,l,n){if(zc(e))throw Error("Cannot update action state while rendering.");if(e=t.action,e!==null){var r={payload:n,action:e,next:null,isTransition:!0,status:"pending",value:null,reason:null,listeners:[],then:function(d){r.listeners.push(d)}};v.T!==null?a(!0):r.isTransition=!1,l(r),a=t.pending,a===null?(r.next=t.pending=r,UB(t,r)):(r.next=a.next,t.pending=a.next=r)}}function UB(e,t){var{action:a,payload:l}=t,n=e.state;if(t.isTransition){var r=v.T,d={};d.types=r!==null?r.types:null,d._updatedFibers=new Set,v.T=d;try{var s=a(n,l),p=v.S;p!==null&&p(d,s),OB(e,t,s)}catch(h){i1(e,t,h)}finally{r!==null&&d.types!==null&&(r.types!==null&&r.types!==d.types&&console.error("We expected inner Transitions to have transferred the outer types set and that you cannot add to the outer Transition while inside the inner.This is a bug in React."),r.types=d.types),v.T=r,r===null&&d._updatedFibers&&(e=d._updatedFibers.size,d._updatedFibers.clear(),10<e&&console.warn("Detected a large number of updates inside startTransition. If this is due to a subscription please re-write it to use React provided hooks. Otherwise concurrent mode guarantees are off the table."))}}else try{d=a(n,l),OB(e,t,d)}catch(h){i1(e,t,h)}}function OB(e,t,a){a!==null&&typeof a==="object"&&typeof a.then==="function"?(v.asyncTransitions++,a.then(Oc,Oc),a.then(function(l){zB(e,t,l)},function(l){return i1(e,t,l)}),t.isTransition||console.error("An async function with useActionState was called outside of a transition. This is likely not what you intended (for example, isPending will not update correctly). Either call the returned function inside startTransition, or pass it to an `action` or `formAction` prop.")):zB(e,t,a)}function zB(e,t,a){t.status="fulfilled",t.value=a,KB(t),e.state=a,t=e.pending,t!==null&&(a=t.next,a===t?e.pending=null:(a=a.next,t.next=a,UB(e,a)))}function i1(e,t,a){var l=e.pending;if(e.pending=null,l!==null){l=l.next;do t.status="rejected",t.reason=a,KB(t),t=t.next;while(t!==l)}e.action=null}function KB(e){e=e.listeners;for(var t=0;t<e.length;t++)(0,e[t])()}function jB(e,t){return t}function U0(e,t){if(Me){var a=ft.formState;if(a!==null){e:{var l=Fe;if(Me){if(Ht){t:{var n=Ht;for(var r=Ml;n.nodeType!==8;){if(!r){n=null;break t}if(n=fl(n.nextSibling),n===null){n=null;break t}}r=n.data,n=r===db||r===tI?n:null}if(n){Ht=fl(n.nextSibling),l=n.data===db;break e}}Nn(l)}l=!1}l&&(t=a[0])}}return a=Qa(),a.memoizedState=a.baseState=t,l={pending:null,lanes:0,dispatch:null,lastRenderedReducer:jB,lastRenderedState:t},a.queue=l,a=nA.bind(null,Fe,l),l.dispatch=a,l=o1(!1),r=H1.bind(null,Fe,!1,l.queue),l=Qa(),n={state:t,dispatch:null,action:e,pending:null},l.queue=n,a=OC.bind(null,Fe,n,r,a),n.dispatch=a,l.memoizedState=e,[t,a,!1]}function qc(e){var t=dt();return VB(t,bt,e)}function VB(e,t,a){if(t=a1(e,t,jB)[0],e=w0(jl)[0],typeof t==="object"&&t!==null&&typeof t.then==="function")try{var l=Ed(t)}catch(d){if(d===Ci)throw U$;throw d}else l=t;t=dt();var n=t.queue,r=n.dispatch;return a!==t.memoizedState&&(Fe.flags|=2048,O0(Nl|ma,{destroy:void 0},zC.bind(null,n,a),null)),[l,r,e]}function zC(e,t){e.action=t}function Nc(e){var t=dt(),a=bt;if(a!==null)return VB(t,a,e);dt(),t=t.memoizedState,a=dt();var l=a.queue.dispatch;return a.memoizedState=e,[t,l,!1]}function O0(e,t,a,l){return e={tag:e,create:a,deps:l,inst:t,next:null},t=Fe.updateQueue,t===null&&(t=Xc(),Fe.updateQueue=t),a=t.lastEffect,a===null?t.lastEffect=e.next=e:(l=a.next,a.next=e,e.next=l,t.lastEffect=e),e}function d1(e){var t=Qa();return e={current:e},t.memoizedState=e}function Gr(e,t,a,l){var n=Qa();Fe.flags|=e,n.memoizedState=O0(Nl|t,{destroy:void 0},a,l===void 0?null:l)}function Oa(e,t,a,l){var n=dt();l=l===void 0?null:l;var r=n.memoizedState.inst;bt!==null&&l!==null&&VD(l,bt.memoizedState.deps)?n.memoizedState=O0(t,r,a,l):(Fe.flags|=e,n.memoizedState=O0(Nl|t,r,a,l))}function vc(e,t){(Fe.mode&Wl)!==Ee?Gr(545261568,ma,e,t):Gr(8390656,ma,e,t)}function KC(e){Fe.flags|=4;var t=Fe.updateQueue;if(t===null)t=Xc(),Fe.updateQueue=t,t.events=[e];else{var a=t.events;a===null?t.events=[e]:a.push(e)}}function s1(e){var t=Qa(),a={impl:e};return t.memoizedState=a,function(){if((ke&la)!==Da)throw Error("A function wrapped in useEffectEvent can't be called during rendering.");return a.impl.apply(void 0,arguments)}}function Yc(e){var t=dt().memoizedState;return KC({ref:t,nextImpl:e}),function(){if((ke&la)!==Da)throw Error("A function wrapped in useEffectEvent can't be called during rendering.");return t.impl.apply(void 0,arguments)}}function c1(e,t){var a=4194308;return(Fe.mode&Wl)!==Ee&&(a|=268435456),Gr(a,Hl,e,t)}function _B(e,t){if(typeof t==="function"){e=e();var a=t(e);return function(){typeof a==="function"?a():t(null)}}if(t!==null&&t!==void 0)return t.hasOwnProperty("current")||console.error("Expected useImperativeHandle() first argument to either be a ref callback or React.createRef() object. Instead received: %s.","an object with keys {"+Object.keys(t).join(", ")+"}"),e=e(),t.current=e,function(){t.current=null}}function $1(e,t,a){typeof t!=="function"&&console.error("Expected useImperativeHandle() second argument to be a function that creates a handle. Instead received: %s.",t!==null?typeof t:"null"),a=a!==null&&a!==void 0?a.concat([e]):null;var l=4194308;(Fe.mode&Wl)!==Ee&&(l|=268435456),Gr(l,Hl,_B.bind(null,t,e),a)}function Gc(e,t,a){typeof t!=="function"&&console.error("Expected useImperativeHandle() second argument to be a function that creates a handle. Instead received: %s.",t!==null?typeof t:"null"),a=a!==null&&a!==void 0?a.concat([e]):null,Oa(4,Hl,_B.bind(null,t,e),a)}function u1(e,t){return Qa().memoizedState=[e,t===void 0?null:t],e}function wc(e,t){var a=dt();t=t===void 0?null:t;var l=a.memoizedState;if(t!==null&&VD(t,l[1]))return l[0];return a.memoizedState=[e,t],e}function D1(e,t){var a=Qa();t=t===void 0?null:t;var l=e();if(n0){ut(!0);try{e()}finally{ut(!1)}}return a.memoizedState=[l,t],l}function Uc(e,t){var a=dt();t=t===void 0?null:t;var l=a.memoizedState;if(t!==null&&VD(t,l[1]))return l[0];if(l=e(),n0){ut(!0);try{e()}finally{ut(!1)}}return a.memoizedState=[l,t],l}function p1(e,t){var a=Qa();return h1(a,e,t)}function ZB(e,t){var a=dt();return WB(a,bt.memoizedState,e,t)}function kB(e,t){var a=dt();return bt===null?h1(a,e,t):WB(a,bt.memoizedState,e,t)}function h1(e,t,a){if(a===void 0||(Hn&1073741824)!==0&&(ye&261930)===0)return e.memoizedState=t;return e.memoizedState=a,e=$H(),Fe.lanes|=e,hr|=e,a}function WB(e,t,a,l){if(Na(a,t))return a;if(Dr.current!==null)return e=h1(e,a,l),Na(e,t)||(Ut=!0),e;if((Hn&106)===0||(Hn&1073741824)!==0&&(ye&261930)===0)return Ut=!0,e.memoizedState=a;return e=$H(),Fe.lanes|=e,hr|=e,t}function Oc(){v.asyncTransitions--}function eA(e,t,a,l,n){var r=it.p;it.p=r!==0&&r<kl?r:kl;var d=v.T,s={};s.types=d!==null?d.types:null,s._updatedFibers=new Set,v.T=s,H1(e,!1,t,a);try{var p=n(),h=v.S;if(h!==null&&h(s,p),p!==null&&typeof p==="object"&&typeof p.then==="function"){v.asyncTransitions++,p.then(Oc,Oc);var P=GC(p,l);Cd(e,t,P,hl(e))}else Cd(e,t,l,hl(e))}catch(F){Cd(e,t,{then:function(){},status:"rejected",reason:F},hl(e))}finally{it.p=r,d!==null&&s.types!==null&&(d.types!==null&&d.types!==s.types&&console.error("We expected inner Transitions to have transferred the outer types set and that you cannot add to the outer Transition while inside the inner.This is a bug in React."),d.types=s.types),v.T=d,d===null&&s._updatedFibers&&(e=s._updatedFibers.size,s._updatedFibers.clear(),10<e&&console.warn("Detected a large number of updates inside startTransition. If this is due to a subscription please re-write it to use React provided hooks. Otherwise concurrent mode guarantees are off the table."))}}function b1(e,t,a,l){if(e.tag!==5)throw Error("Expected the form instance to be a HostComponent. This is a bug in React.");var n=tA(e).queue;vC(e),eA(e,n,t,B0,a===null?y:function(){return aA(e),a(l)})}function tA(e){var t=e.memoizedState;if(t!==null)return t;t={memoizedState:B0,baseState:B0,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:jl,lastRenderedState:B0},next:null};var a={};return t.next={memoizedState:a,baseState:a,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:jl,lastRenderedState:a},next:null},e.memoizedState=t,e=e.alternate,e!==null&&(e.memoizedState=t),t}function aA(e){v.T===null&&console.error("requestFormReset was called outside a transition or action. To fix, move to an action, or wrap with startTransition.");var t=tA(e);t.next===null&&(t=e.alternate.memoizedState),Cd(e,t.next.queue,{},hl(e))}function f1(){var e=o1(!1);return e=eA.bind(null,Fe,e.queue,!0,!1),Qa().memoizedState=e,[!1,e]}function lA(){var e=w0(jl)[0],t=dt().memoizedState;return[typeof e==="boolean"?e:Ed(e),t]}function oA(){var e=md(jl)[0],t=dt().memoizedState;return[typeof e==="boolean"?e:Ed(e),t]}function wr(){return mt(Oi)}function B1(){var e=Qa(),t=ft.identifierPrefix;if(Me){var a=bn,l=hn;a=(l&~(1<<32-ga(l)-1)).toString(32)+a,t="_"+t+"R_"+a,a=V$++,0<a&&(t+="H"+a.toString(32)),t+="_"}else a=aR++,t="_"+t+"r_"+a.toString(32)+"_";return e.memoizedState=t}function A1(){return Qa().memoizedState=jC.bind(null,Fe)}function jC(e,t){for(var a=e.return;a!==null;){switch(a.tag){case 24:case 3:var l=hl(a),n=wn(l),r=Un(a,n,l);r!==null&&(fo(l,"refresh()",e),Xt(r,a,l),Hd(r,a,l)),e=qD(),t!==null&&t!==void 0&&r!==null&&console.error("The seed argument is not enabled outside experimental channels."),n.payload={cache:e};return}a=a.return}}function VC(e,t,a){var l=arguments;typeof l[3]==="function"&&console.error("State updates from the useState() and useReducer() Hooks don't support the second callback argument. To execute a side effect after rendering, declare it in the component body with useEffect()."),l=hl(e);var n={lane:l,revertLane:0,gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null};zc(e)?rA(t,n):(n=RD(e,t,n,l),n!==null&&(fo(l,"dispatch()",e),Xt(n,e,l),iA(n,t,l)))}function nA(e,t,a){var l=arguments;typeof l[3]==="function"&&console.error("State updates from the useState() and useReducer() Hooks don't support the second callback argument. To execute a side effect after rendering, declare it in the component body with useEffect()."),l=hl(e),Cd(e,t,a,l)&&fo(l,"setState()",e)}function Cd(e,t,a,l){var n={lane:l,revertLane:0,gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null};if(zc(e))rA(t,n);else{var r=e.alternate;if(e.lanes===0&&(r===null||r.lanes===0)&&(r=t.lastRenderedReducer,r!==null)){var d=v.H;v.H=lo;try{var s=t.lastRenderedState,p=r(s,a);if(n.hasEagerState=!0,n.eagerState=p,Na(p,s))return hc(e,t,n,0),ft===null&&pc(),!1}catch(h){}finally{v.H=d}}if(a=RD(e,t,n,l),a!==null)return Xt(a,e,l),iA(a,t,l),!0}return!1}function H1(e,t,a,l){if(v.T===null&&$r===0&&console.error("An optimistic state update occurred outside a transition or action. To fix, move the update to an action, or wrap with startTransition."),l={lane:2,revertLane:cp(),gesture:null,action:l,hasEagerState:!1,eagerState:null,next:null},zc(e)){if(t)throw Error("Cannot update optimistic state while rendering.");console.error("Cannot call startTransition while rendering.")}else t=RD(e,a,l,2),t!==null&&(fo(2,"setOptimistic()",e),Xt(t,e,2))}function zc(e){var t=e.alternate;return e===Fe||t!==null&&t===Fe}function rA(e,t){yi=j$=!0;var a=e.pending;a===null?t.next=t:(t.next=a.next,a.next=t),e.pending=t}function iA(e,t,a){if((a&4194048)!==0){var l=t.lanes;l&=e.pendingLanes,a|=l,t.lanes=a,oe(e,a)}}function P1(e){if(e!==null&&typeof e!=="function"){var t=String(e);TL.has(t)||(TL.add(t),console.error("Expected the last optional `callback` argument to be a function. Instead received: %s.",e))}}function L1(e,t,a,l){var n=e.memoizedState,r=a(l,n);if(e.mode&Ia){ut(!0);try{r=a(l,n)}finally{ut(!1)}}r===void 0&&(t=ue(t)||"Component",EL.has(t)||(EL.add(t),console.error("%s.getDerivedStateFromProps(): A valid state object (or null) must be returned. You have returned undefined.",t))),n=r===null||r===void 0?n:ge({},n,r),e.memoizedState=n,e.lanes===0&&(e.updateQueue.baseState=n)}function dA(e,t,a,l,n,r,d){var s=e.stateNode;if(typeof s.shouldComponentUpdate==="function"){if(a=s.shouldComponentUpdate(l,r,d),e.mode&Ia){ut(!0);try{a=s.shouldComponentUpdate(l,r,d)}finally{ut(!1)}}return a===void 0&&console.error("%s.shouldComponentUpdate(): Returned undefined instead of a boolean value. Make sure to return true or false.",ue(t)||"Component"),a}return t.prototype&&t.prototype.isPureReactComponent?!hd(a,l)||!hd(n,r):!0}function sA(e,t,a,l){var n=t.state;typeof t.componentWillReceiveProps==="function"&&t.componentWillReceiveProps(a,l),typeof t.UNSAFE_componentWillReceiveProps==="function"&&t.UNSAFE_componentWillReceiveProps(a,l),t.state!==n&&(e=x(e)||"Component",AL.has(e)||(AL.add(e),console.error("%s.componentWillReceiveProps(): Assigning directly to this.state is deprecated (except inside a component's constructor). Use setState instead.",e)),qh.enqueueReplaceState(t,t.state,null))}function Ur(e,t){var a=t;if("ref"in t){a={};for(var l in t)l!=="ref"&&(a[l]=t[l])}if(e=e.defaultProps){a===t&&(a=ge({},a));for(var n in e)a[n]===void 0&&(a[n]=e[n])}return a}function cA(e){uh(e),console.warn(`%s

%s
`,Si?"An error occurred in the <"+Si+"> component.":"An error occurred in one of your React components.",`Consider adding an error boundary to your tree to customize error handling behavior.
Visit https://react.dev/link/error-boundaries to learn more about error boundaries.`)}function $A(e){var t=Si?"The above error occurred in the <"+Si+"> component.":"The above error occurred in one of your React components.",a="React will try to recreate this component tree from scratch using the error boundary you provided, "+((Nh||"Anonymous")+".");if(typeof e==="object"&&e!==null&&typeof e.environmentName==="string"){var l=e.environmentName;e=[`%o

%s

%s
`,e,t,a].slice(0),typeof e[0]==="string"?e.splice(0,1,$I+" "+e[0],uI,Fu+l+Fu,DI):e.splice(0,0,$I,uI,Fu+l+Fu,DI),e.unshift(console),l=ER.apply(console.error,e),l()}else console.error(`%o

%s

%s
`,e,t,a)}function uA(e){uh(e)}function Kc(e,t){try{Si=t.source?x(t.source):null,Nh=null;var a=t.value;if(v.actQueue!==null)v.thrownErrors.push(a);else{var l=e.onUncaughtError;l(a,{componentStack:t.stack})}}catch(n){setTimeout(function(){throw n})}}function DA(e,t,a){try{Si=a.source?x(a.source):null,Nh=x(t);var l=e.onCaughtError;l(a.value,{componentStack:a.stack,errorBoundary:t.tag===1?t.stateNode:null})}catch(n){setTimeout(function(){throw n})}}function I1(e,t,a){return a=wn(a),a.tag=Qh,a.payload={element:null},a.callback=function(){te(t.source,Kc,e,t)},a}function E1(e){return e=wn(e),e.tag=Qh,e}function m1(e,t,a,l){var n=a.type.getDerivedStateFromError;if(typeof n==="function"){var r=l.value;e.payload=function(){return n(r)},e.callback=function(){nB(a),te(l.source,DA,t,a,l)}}var d=a.stateNode;d!==null&&typeof d.componentDidCatch==="function"&&(e.callback=function(){nB(a),te(l.source,DA,t,a,l),typeof n!=="function"&&(fr===null?fr=new Set([this]):fr.add(this)),kT(this,l),typeof n==="function"||(a.lanes&2)===0&&console.error("%s: Error boundaries should implement getDerivedStateFromError(). In that method, return a state update to display an error message or fallback UI.",x(a)||"Unknown")})}function _C(e,t,a,l,n){if(a.flags|=32768,Qo&&xd(e,n),l!==null&&typeof l==="object"&&typeof l.then==="function"){if(t=a.alternate,t!==null&&qr(t,a,n,!0),Me&&(go=!0),a=fa.current,a!==null){switch(a.tag){case 31:case 13:case 19:return Ea===null?i$():a.alternate===null&&Rt===Ln&&(Rt=au),a.flags&=-257,a.flags|=65536,a.lanes=n,l===O$?a.flags|=16384:(t=a.updateQueue,t===null?a.updateQueue=new Set([l]):t.add(l),rp(e,l,n)),!1;case 22:return a.flags|=65536,l===O$?a.flags|=16384:(t=a.updateQueue,t===null?(t={transitions:null,markerInstances:null,retryQueue:new Set([l])},a.updateQueue=t):(a=t.retryQueue,a===null?t.retryQueue=new Set([l]):a.add(l)),rp(e,l,n)),!1}throw Error("Unexpected Suspense handler tag ("+a.tag+"). This is a bug in React.")}return rp(e,l,n),i$(),!1}if(Me)return go=!0,t=fa.current,t!==null?(t.tag===19&&console.error("SuspenseList should never catch while hydrating. This is a bug in React."),(t.flags&65536)===0&&(t.flags|=256),t.flags|=65536,t.lanes=n,l!==Bh&&bd($l(Error("There was an error while hydrating but React was able to recover by instead client rendering from the nearest Suspense boundary.",{cause:l}),a))):(l!==Bh&&bd($l(Error("There was an error while hydrating but React was able to recover by instead client rendering the entire root.",{cause:l}),a)),e=e.current.alternate,e.flags|=65536,n&=-n,e.lanes|=n,l=$l(l,a),n=I1(e.stateNode,l,n),Jc(e,n),Rt!==pr&&(Rt=i0)),!1;var r=$l(Error("There was an error during concurrent rendering but React was able to recover by instead synchronously rendering the entire root.",{cause:l}),a);if(ys===null?ys=[r]:ys.push(r),Rt!==pr&&(Rt=i0),t===null)return!0;l=$l(l,a),a=t;do{switch(a.tag){case 3:return a.flags|=65536,e=n&-n,a.lanes|=e,e=I1(a.stateNode,l,e),Jc(a,e),!1;case 1:if(t=a.type,r=a.stateNode,(a.flags&128)===0&&(typeof t.getDerivedStateFromError==="function"||r!==null&&typeof r.componentDidCatch==="function"&&(fr===null||!fr.has(r))))return a.flags|=65536,n&=-n,a.lanes|=n,n=E1(n),m1(n,e,a,l),Jc(a,n),!1;break;case 22:if(a.memoizedState!==null)return a.flags|=65536,!1}a=a.return}while(a!==null);return!1}function ea(e,t,a,l){t.child=e===null?dL(t,null,a,l):o0(t,e.child,a,l)}function pA(e,t,a,l,n){a=a.render;var r=v0(a);if(r!==a&&(a=r,e!==null&&(Ut=!0)),r=t.ref,"ref"in l){var d={};for(var s in l)s!=="ref"&&(d[s]=l[s])}else d=l;if(Nr(t),l=_D(e,t,a,d,r,n),s=kD(),e!==null&&!Ut)return WD(e,t,n),dn(e,t,n);return Me&&s&&Bc(t),t.flags|=1,ea(e,t,l,n),t.child}function hA(e,t,a,l,n){if(e===null){var r=a.type;if(typeof r==="function"&&!yD(r)&&r.defaultProps===void 0&&a.compare===null)return a=v0(r),t.tag=15,t.type=a,F1(t,r),bA(e,t,a,l,n);return e=SD(a.type,null,l,t,t.mode,n),e.ref=t.ref,e.return=t,t.child=e}if(r=e.child,!J1(e,n)){var d=r.memoizedProps;if(a=a.compare,a=a!==null?a:hd,a(d,l)&&e.ref===t.ref)return dn(e,t,n)}return t.flags|=1,e=ln(r,l),e.ref=t.ref,e.return=t,t.child=e}function bA(e,t,a,l,n){if(e!==null){var r=e.memoizedProps;if(hd(r,l)&&e.ref===t.ref&&t.type===e.type)if(Ut=!1,t.pendingProps=l=r,J1(e,n))(e.flags&131072)!==0&&(Ut=!0);else return t.lanes=e.lanes,dn(e,t,n)}return C1(e,t,a,l,n)}function fA(e,t,a,l){var n=l.children,r=e!==null?e.memoizedState:null;if(e===null&&t.stateNode===null&&(t.stateNode={_visibility:as,_pendingMarkers:null,_retryCache:null,_transitions:null}),l.mode==="hidden"){if((t.flags&128)!==0){if(r=r!==null?r.baseLanes|a:a,e!==null){l=t.child=e.child;for(n=0;l!==null;)n=n|l.lanes|l.childLanes,l=l.sibling;l=n&~r}else l=0,t.child=null;return BA(e,t,r,a,l)}if((a&536870912)!==0)t.memoizedState={baseLanes:0,cachePool:null},e!==null&&Fc(t,r!==null?r.cachePool:null),r!==null?JB(t,r):OD(t),xB(t);else return l=t.lanes=536870912,BA(e,t,r!==null?r.baseLanes|a:a,a,l)}else r!==null?(Fc(t,r.cachePool),JB(t,r),zn(t),t.memoizedState=null):(e!==null&&Fc(t,null),OD(t),zn(t));return ea(e,t,n,a),t.child}function Fd(e,t){return e!==null&&e.tag===22||t.stateNode!==null||(t.stateNode={_visibility:as,_pendingMarkers:null,_retryCache:null,_transitions:null}),t.sibling}function BA(e,t,a,l,n){var r=YD();return r=r===null?null:{parent:Vt._currentValue,pool:r},t.memoizedState={baseLanes:a,cachePool:r},e!==null&&Fc(t,null),OD(t),xB(t),e!==null&&qr(e,t,l,!0),t.childLanes=n,null}function jc(e,t){var a=t.hidden;return a!==void 0&&console.error(`<Activity> doesn't accept a hidden prop. Use mode="hidden" instead.
- <Activity %s>
+ <Activity %s>`,a===!0?"hidden":a===!1?"hidden={false}":"hidden={...}",a?'mode="hidden"':'mode="visible"'),t=Vc({mode:t.mode,children:t.children},e.mode),t.ref=e.ref,e.child=t,t.return=e,t}function AA(e,t,a){return o0(t,e.child,null,a),e=jc(t,t.pendingProps),e.flags|=2,pl(t),t.memoizedState=null,e}function ZC(e,t,a){var l=t.pendingProps,n=(t.flags&128)!==0;if(t.flags&=-129,e===null){if(Me){if(l.mode==="hidden")return e=jc(t,l),t.lanes=536870912,e.memoizedState={baseLanes:0,cachePool:null},Fd(null,e);if(KD(t),(e=Ht)?(a=cP(e,Ml),a=a!==null&&a.data===p0?a:null,a!==null&&(l={dehydrated:a,treeContext:cB(),retryLane:536870912,hydrationErrors:null},t.memoizedState=l,l=dB(a),l.return=t,t.child=l,sa=t,Ht=null)):a=null,a===null)throw Ac(t,e),Nn(t);return t.lanes=536870912,null}return jc(t,l)}var r=e.memoizedState;if(r!==null){var d=r.dehydrated;if(KD(t),n)if(t.flags&256)t.flags&=-257,t=AA(e,t,a);else if(t.memoizedState!==null)t.child=e.child,t.flags|=128,t=null;else throw Error("Client rendering an Activity suspended it again. This is a bug in React.");else if(uB(),(a&536870912)!==0&&r$(t),Ut||qr(e,t,a,!1),n=(a&e.childLanes)!==0,Ut||n){if(Dr.current===null){if(l=ft,l!==null&&(d=at(l,a),d!==0&&d!==r.retryLane))throw r.retryLane=d,Pa(e,d),Xt(l,e,d),vh;i$()}t=AA(e,t,a)}else e=r.treeContext,Ht=fl(d.nextSibling),sa=t,Me=!0,rr=null,go=!1,Al=null,Ml=!1,e!==null&&$B(t,e),t=jc(t,l),t.flags|=134221824;return t}return r=e.child,l={mode:l.mode,children:l.children},(a&536870912)!==0&&(a&e.lanes)!==0&&r$(t),e=ln(r,l),e.ref=t.ref,t.child=e,e.return=t,e}function z0(e,t){var a=t.ref;if(a===null)e!==null&&e.ref!==null&&(t.flags|=4194816);else{if(typeof a!=="function"&&typeof a!=="object")throw Error("Expected ref to be a function, an object returned by React.createRef(), or undefined/null.");if(e===null||e.ref!==a)t.flags|=4194816}}function C1(e,t,a,l,n){if(a.prototype&&typeof a.prototype.render==="function"){var r=ue(a)||"Unknown";RL[r]||(console.error("The <%s /> component appears to have a render method, but doesn't extend React.Component. This is likely to cause errors. Change %s to extend React.Component instead.",r,r),RL[r]=!0)}if(t.mode&Ia&&ao.recordLegacyContextWarning(t,null),e===null&&(F1(t,t.type),a.contextTypes&&(r=ue(a)||"Unknown",SL[r]||(SL[r]=!0,console.error("%s uses the legacy contextTypes API which was removed in React 19. Use React.createContext() with React.useContext() instead. (https://react.dev/link/legacy-context)",r)))),Nr(t),a=_D(e,t,a,l,void 0,n),l=kD(),e!==null&&!Ut)return WD(e,t,n),dn(e,t,n);return Me&&l&&Bc(t),t.flags|=1,ea(e,t,a,n),t.child}function HA(e,t,a,l,n,r){if(Nr(t),Pn=-1,Ls=e!==null&&e.type!==t.type,t.updateQueue=null,a=ZD(t,l,a,n),gB(e,t),l=kD(),e!==null&&!Ut)return WD(e,t,r),dn(e,t,r);return Me&&l&&Bc(t),t.flags|=1,ea(e,t,a,r),t.child}function PA(e,t,a,l,n){switch(A(t)){case!1:var r=t.stateNode,d=new t.type(t.memoizedProps,r.context).state;r.updater.enqueueSetState(r,d,null);break;case!0:t.flags|=128,t.flags|=65536,r=Error("Simulated error coming from DevTools");var s=n&-n;if(t.lanes|=s,d=ft,d===null)throw Error("Expected a work-in-progress root. This is a bug in React. Please file an issue.");s=E1(s),m1(s,d,t,$l(r,t)),Jc(t,s)}if(Nr(t),t.stateNode===null){if(d=nr,r=a.contextType,"contextType"in a&&r!==null&&(r===void 0||r.$$typeof!==Zl)&&!FL.has(a)&&(FL.add(a),s=r===void 0?" However, it is set to undefined. This can be caused by a typo or by mixing up named and default imports. This can also happen due to a circular dependency, so try moving the createContext() call to a separate file.":typeof r!=="object"?" However, it is set to a "+typeof r+".":r.$$typeof===qp?" Did you accidentally pass the Context.Consumer instead?":" However, it is set to an object with keys {"+Object.keys(r).join(", ")+"}.",console.error("%s defines an invalid contextType. contextType should point to the Context object returned by React.createContext().%s",ue(a)||"Component",s)),typeof r==="object"&&r!==null&&(d=mt(r)),r=new a(l,d),t.mode&Ia){ut(!0);try{r=new a(l,d)}finally{ut(!1)}}if(d=t.memoizedState=r.state!==null&&r.state!==void 0?r.state:null,r.updater=qh,t.stateNode=r,r._reactInternals=t,r._reactInternalInstance=BL,typeof a.getDerivedStateFromProps==="function"&&d===null&&(d=ue(a)||"Component",HL.has(d)||(HL.add(d),console.error("`%s` uses `getDerivedStateFromProps` but its initial state is %s. This is not recommended. Instead, define the initial state by assigning an object to `this.state` in the constructor of `%s`. This ensures that `getDerivedStateFromProps` arguments have a consistent shape.",d,r.state===null?"null":"undefined",d))),typeof a.getDerivedStateFromProps==="function"||typeof r.getSnapshotBeforeUpdate==="function"){var p=s=d=null;if(typeof r.componentWillMount==="function"&&r.componentWillMount.__suppressDeprecationWarning!==!0?d="componentWillMount":typeof r.UNSAFE_componentWillMount==="function"&&(d="UNSAFE_componentWillMount"),typeof r.componentWillReceiveProps==="function"&&r.componentWillReceiveProps.__suppressDeprecationWarning!==!0?s="componentWillReceiveProps":typeof r.UNSAFE_componentWillReceiveProps==="function"&&(s="UNSAFE_componentWillReceiveProps"),typeof r.componentWillUpdate==="function"&&r.componentWillUpdate.__suppressDeprecationWarning!==!0?p="componentWillUpdate":typeof r.UNSAFE_componentWillUpdate==="function"&&(p="UNSAFE_componentWillUpdate"),d!==null||s!==null||p!==null){r=ue(a)||"Component";var h=typeof a.getDerivedStateFromProps==="function"?"getDerivedStateFromProps()":"getSnapshotBeforeUpdate()";LL.has(r)||(LL.add(r),console.error(`Unsafe legacy lifecycles will not be called for components using new component APIs.

%s uses %s but also contains the following legacy lifecycles:%s%s%s

The above lifecycles should be removed. Learn more about this warning here:
https://react.dev/link/unsafe-component-lifecycles`,r,h,d!==null?`
  `+d:"",s!==null?`
  `+s:"",p!==null?`
  `+p:""))}}r=t.stateNode,d=ue(a)||"Component",r.render||(a.prototype&&typeof a.prototype.render==="function"?console.error("No `render` method found on the %s instance: did you accidentally return an object from the constructor?",d):console.error("No `render` method found on the %s instance: you may have forgotten to define `render`.",d)),!r.getInitialState||r.getInitialState.isReactClassApproved||r.state||console.error("getInitialState was defined on %s, a plain JavaScript class. This is only supported for classes created using React.createClass. Did you mean to define a state property instead?",d),r.getDefaultProps&&!r.getDefaultProps.isReactClassApproved&&console.error("getDefaultProps was defined on %s, a plain JavaScript class. This is only supported for classes created using React.createClass. Use a static property to define defaultProps instead.",d),r.contextType&&console.error("contextType was defined as an instance property on %s. Use a static property to define contextType instead.",d),a.childContextTypes&&!CL.has(a)&&(CL.add(a),console.error("%s uses the legacy childContextTypes API which was removed in React 19. Use React.createContext() instead. (https://react.dev/link/legacy-context)",d)),a.contextTypes&&!mL.has(a)&&(mL.add(a),console.error("%s uses the legacy contextTypes API which was removed in React 19. Use React.createContext() with static contextType instead. (https://react.dev/link/legacy-context)",d)),typeof r.componentShouldUpdate==="function"&&console.error("%s has a method called componentShouldUpdate(). Did you mean shouldComponentUpdate()? The name is phrased as a question because the function is expected to return a value.",d),a.prototype&&a.prototype.isPureReactComponent&&typeof r.shouldComponentUpdate<"u"&&console.error("%s has a method called shouldComponentUpdate(). shouldComponentUpdate should not be used when extending React.PureComponent. Please extend React.Component if shouldComponentUpdate is used.",ue(a)||"A pure component"),typeof r.componentDidUnmount==="function"&&console.error("%s has a method called componentDidUnmount(). But there is no such lifecycle method. Did you mean componentWillUnmount()?",d),typeof r.componentDidReceiveProps==="function"&&console.error("%s has a method called componentDidReceiveProps(). But there is no such lifecycle method. If you meant to update the state in response to changing props, use componentWillReceiveProps(). If you meant to fetch data or run side-effects or mutations after React has updated the UI, use componentDidUpdate().",d),typeof r.componentWillRecieveProps==="function"&&console.error("%s has a method called componentWillRecieveProps(). Did you mean componentWillReceiveProps()?",d),typeof r.UNSAFE_componentWillRecieveProps==="function"&&console.error("%s has a method called UNSAFE_componentWillRecieveProps(). Did you mean UNSAFE_componentWillReceiveProps()?",d),s=r.props!==l,r.props!==void 0&&s&&console.error("When calling super() in `%s`, make sure to pass up the same props that your component's constructor was passed.",d),r.defaultProps&&console.error("Setting defaultProps as an instance property on %s is not supported and will be ignored. Instead, define defaultProps as a static property on %s.",d,d),typeof r.getSnapshotBeforeUpdate!=="function"||typeof r.componentDidUpdate==="function"||PL.has(a)||(PL.add(a),console.error("%s: getSnapshotBeforeUpdate() should be used with componentDidUpdate(). This component defines getSnapshotBeforeUpdate() only.",ue(a))),typeof r.getDerivedStateFromProps==="function"&&console.error("%s: getDerivedStateFromProps() is defined as an instance method and will be ignored. Instead, declare it as a static method.",d),typeof r.getDerivedStateFromError==="function"&&console.error("%s: getDerivedStateFromError() is defined as an instance method and will be ignored. Instead, declare it as a static method.",d),typeof a.getSnapshotBeforeUpdate==="function"&&console.error("%s: getSnapshotBeforeUpdate() is defined as a static method and will be ignored. Instead, declare it as an instance method.",d),(s=r.state)&&(typeof s!=="object"||ta(s))&&console.error("%s.state: must be set to an object or null",d),typeof r.getChildContext==="function"&&typeof a.childContextTypes!=="object"&&console.error("%s.getChildContext(): childContextTypes must be defined in order to use getChildContext().",d),r=t.stateNode,r.props=l,r.state=t.memoizedState,r.refs={},wD(t),d=a.contextType,r.context=typeof d==="object"&&d!==null?mt(d):nr,r.state===l&&(d=ue(a)||"Component",IL.has(d)||(IL.add(d),console.error("%s: It is not recommended to assign props directly to state because updates to props won't be reflected in state. In most cases, it is better to use props directly.",d))),t.mode&Ia&&ao.recordLegacyContextWarning(t,r),ao.recordUnsafeLifecycleWarnings(t,r),r.state=t.memoizedState,d=a.getDerivedStateFromProps,typeof d==="function"&&(L1(t,a,d,l),r.state=t.memoizedState),typeof a.getDerivedStateFromProps==="function"||typeof r.getSnapshotBeforeUpdate==="function"||typeof r.UNSAFE_componentWillMount!=="function"&&typeof r.componentWillMount!=="function"||(d=r.state,typeof r.componentWillMount==="function"&&r.componentWillMount(),typeof r.UNSAFE_componentWillMount==="function"&&r.UNSAFE_componentWillMount(),d!==r.state&&(console.error("%s.componentWillMount(): Assigning directly to this.state is deprecated (except inside a component's constructor). Use setState instead.",x(t)||"Component"),qh.enqueueReplaceState(r,r.state,null)),Ld(t,l,r,n),Pd(),r.state=t.memoizedState),typeof r.componentDidMount==="function"&&(t.flags|=4194308),(t.mode&Wl)!==Ee&&(t.flags|=268435456),r=!0}else if(e===null){r=t.stateNode;var P=t.memoizedProps;s=Ur(a,P),r.props=s;var F=r.context;p=a.contextType,d=nr,typeof p==="object"&&p!==null&&(d=mt(p)),h=a.getDerivedStateFromProps,p=typeof h==="function"||typeof r.getSnapshotBeforeUpdate==="function",P=t.pendingProps!==P,p||typeof r.UNSAFE_componentWillReceiveProps!=="function"&&typeof r.componentWillReceiveProps!=="function"||(P||F!==d)&&sA(t,r,l,d),ur=!1;var C=t.memoizedState;r.state=C,Ld(t,l,r,n),Pd(),F=t.memoizedState,P||C!==F||ur?(typeof h==="function"&&(L1(t,a,h,l),F=t.memoizedState),(s=ur||dA(t,a,s,l,C,F,d))?(p||typeof r.UNSAFE_componentWillMount!=="function"&&typeof r.componentWillMount!=="function"||(typeof r.componentWillMount==="function"&&r.componentWillMount(),typeof r.UNSAFE_componentWillMount==="function"&&r.UNSAFE_componentWillMount()),typeof r.componentDidMount==="function"&&(t.flags|=4194308),(t.mode&Wl)!==Ee&&(t.flags|=268435456)):(typeof r.componentDidMount==="function"&&(t.flags|=4194308),(t.mode&Wl)!==Ee&&(t.flags|=268435456),t.memoizedProps=l,t.memoizedState=F),r.props=l,r.state=F,r.context=d,r=s):(typeof r.componentDidMount==="function"&&(t.flags|=4194308),(t.mode&Wl)!==Ee&&(t.flags|=268435456),r=!1)}else{r=t.stateNode,UD(e,t),d=t.memoizedProps,p=Ur(a,d),r.props=p,h=t.pendingProps,C=r.context,F=a.contextType,s=nr,typeof F==="object"&&F!==null&&(s=mt(F)),P=a.getDerivedStateFromProps,(F=typeof P==="function"||typeof r.getSnapshotBeforeUpdate==="function")||typeof r.UNSAFE_componentWillReceiveProps!=="function"&&typeof r.componentWillReceiveProps!=="function"||(d!==h||C!==s)&&sA(t,r,l,s),ur=!1,C=t.memoizedState,r.state=C,Ld(t,l,r,n),Pd();var Q=t.memoizedState;d!==h||C!==Q||ur||e!==null&&e.dependencies!==null&&Ic(e.dependencies)?(typeof P==="function"&&(L1(t,a,P,l),Q=t.memoizedState),(p=ur||dA(t,a,p,l,C,Q,s)||e!==null&&e.dependencies!==null&&Ic(e.dependencies))?(F||typeof r.UNSAFE_componentWillUpdate!=="function"&&typeof r.componentWillUpdate!=="function"||(typeof r.componentWillUpdate==="function"&&r.componentWillUpdate(l,Q,s),typeof r.UNSAFE_componentWillUpdate==="function"&&r.UNSAFE_componentWillUpdate(l,Q,s)),typeof r.componentDidUpdate==="function"&&(t.flags|=4),typeof r.getSnapshotBeforeUpdate==="function"&&(t.flags|=1024)):(typeof r.componentDidUpdate!=="function"||d===e.memoizedProps&&C===e.memoizedState||(t.flags|=4),typeof r.getSnapshotBeforeUpdate!=="function"||d===e.memoizedProps&&C===e.memoizedState||(t.flags|=1024),t.memoizedProps=l,t.memoizedState=Q),r.props=l,r.state=Q,r.context=s,r=p):(typeof r.componentDidUpdate!=="function"||d===e.memoizedProps&&C===e.memoizedState||(t.flags|=4),typeof r.getSnapshotBeforeUpdate!=="function"||d===e.memoizedProps&&C===e.memoizedState||(t.flags|=1024),r=!1)}if(s=r,z0(e,t),d=(t.flags&128)!==0,s||d){if(s=t.stateNode,gn(t),d&&typeof a.getDerivedStateFromError!=="function")a=null,va=-1;else if(a=j2(s),t.mode&Ia){ut(!0);try{j2(s)}finally{ut(!1)}}t.flags|=1,e!==null&&d?(t.child=o0(t,e.child,null,n),t.child=o0(t,null,a,n)):ea(e,t,a,n),t.memoizedState=s.state,e=t.child}else e=dn(e,t,n);return n=t.stateNode,r&&n.props!==l&&(Qi||console.error("It looks like %s is reassigning its own `this.props` while rendering. This is not supported and can lead to confusing bugs.",x(t)||"a component"),Qi=!0),e}function LA(e,t,a,l){return Mr(),t.flags|=256,ea(e,t,a,l),t.child}function F1(e,t){t&&t.childContextTypes&&console.error(`childContextTypes cannot be defined on a function component.
  %s.childContextTypes = ...`,t.displayName||t.name||"Component"),typeof t.getDerivedStateFromProps==="function"&&(e=ue(t)||"Unknown",QL[e]||(console.error("%s: Function components do not support getDerivedStateFromProps.",e),QL[e]=!0)),typeof t.contextType==="object"&&t.contextType!==null&&(t=ue(t)||"Unknown",yL[t]||(console.error("%s: Function components do not support contextType.",t),yL[t]=!0))}function T1(e){return{baseLanes:e,cachePool:AB()}}function R1(e,t,a){return e=e!==null?e.childLanes&~a:0,t&&(e|=ka),e}function IA(e,t,a){var l=t.pendingProps;b(t)&&(t.flags|=128);var n=!1,r=(t.flags&128)!==0,d;if((d=r)||(d=e!==null&&e.memoizedState===null?!1:(Ba.current&As)!==0),d&&(n=!0,t.flags&=-129),d=(t.flags&32)!==0,t.flags&=-33,e===null){if(Me){if(n?On(t):zn(t),(e=Ht)?(a=cP(e,Ml),a=a!==null&&a.data!==p0?a:null,a!==null&&(d={dehydrated:a,treeContext:cB(),retryLane:536870912,hydrationErrors:null},t.memoizedState=d,d=dB(a),d.return=t,t.child=d,sa=t,Ht=null)):a=null,a===null)throw Ac(t,e),Nn(t);return Ep(a)?t.lanes=32:t.lanes=536870912,null}if(r=l.children,l=l.fallback,n)return zn(t),n=t.mode,r=Vc({mode:"hidden",children:r},n),l=gr(l,n,a,null),r.return=t,l.return=t,r.sibling=l,t.child=r,l=t.child,l.memoizedState=T1(a),l.childLanes=R1(e,d,a),t.memoizedState=Gh,Fd(null,l);return On(t),y1(t,r)}var s=e.memoizedState;if(s!==null){var p=s.dehydrated;if(p!==null)return kC(e,t,r,d,l,p,s,a)}if(n)return zn(t),n=l.fallback,r=t.mode,s=e.child,p=s.sibling,l=ln(s,{mode:"hidden",children:l.children}),l.subtreeFlags=s.subtreeFlags&1206910976,p!==null?n=ln(p,n):(n=gr(n,r,a,null),n.flags|=2),n.return=t,l.return=t,l.sibling=n,t.child=l,Fd(null,l),l=t.child,n=e.child.memoizedState,n===null?n=T1(a):(r=n.cachePool,r!==null?(s=Vt._currentValue,r=r.parent!==s?{parent:s,pool:s}:r):r=AB(),n={baseLanes:n.baseLanes|a,cachePool:r}),l.memoizedState=n,l.childLanes=R1(e,d,a),t.memoizedState=Gh,Fd(e.child,l);return s!==null&&(a&62914560)===a&&(a&e.lanes)!==0&&r$(t),On(t),a=e.child,e=a.sibling,a=ln(a,{mode:"visible",children:l.children}),a.return=t,a.sibling=null,e!==null&&(d=t.deletions,d===null?(t.deletions=[e],t.flags|=16):d.push(e)),t.child=a,t.memoizedState=null,a}function y1(e,t){return t=Vc({mode:"visible",children:t},e.mode),t.return=e,e.child=t}function Vc(e,t){return e=I(22,e,null,t),e.lanes=0,e}function _c(e,t,a){return o0(t,e.child,null,a),e=y1(t,t.pendingProps.children),e.flags|=2,t.memoizedState=null,e}function kC(e,t,a,l,n,r,d,s){if(a){if(t.flags&256)return On(t),t.flags&=-257,_c(e,t,s);if(t.memoizedState!==null)return zn(t),t.child=e.child,t.flags|=128,null;zn(t);var p=n.fallback,h=t.mode,P=Vc({mode:"visible",children:n.children},h);return p=gr(p,h,s,null),p.flags|=2,P.return=t,p.return=t,P.sibling=p,t.child=P,o0(t,e.child,null,s),p=t.child,p.memoizedState=T1(s),p.childLanes=R1(e,l,s),t.memoizedState=Gh,Fd(null,p)}if(On(t),uB(),(s&536870912)!==0&&r$(t),Ep(r)){if(l=r.nextSibling&&r.nextSibling.dataset,l){p=l.dgst;var F=l.msg;h=l.stck,P=l.cstck}return r=F,d=p,n=h,l=P,p=d,h=r,P=n,n=l,p!==ZT&&(l=h?Error(h):Error("The server could not finish this Suspense boundary, likely due to an error during server rendering. Switched to client rendering."),l.stack=P||"",l.digest=p,p=n===void 0?null:n,h={value:l,source:null,stack:p},typeof p==="string"&&fh.set(l,h),bd(h)),_c(e,t,s)}if(Ut||qr(e,t,s,!1),l=(s&e.childLanes)!==0,Ut||l){if(Dr.current!==null)return _c(e,t,s);if(l=ft,l!==null&&(p=at(l,s),p!==0&&p!==d.retryLane))throw d.retryLane=p,Pa(e,p),Xt(l,e,p),vh;return Ip(r)||i$(),_c(e,t,s)}if(Ip(r))return t.flags|=192,t.child=e.child,null;return e=d.treeContext,Ht=fl(r.nextSibling),sa=t,Me=!0,rr=null,go=!1,Al=null,Ml=!1,e!==null&&$B(t,e),t=y1(t,n.children),t.flags|=134221824,t}function EA(e,t,a){e.lanes|=t;var l=e.alternate;l!==null&&(l.lanes|=t),Lc(e.return,t,a)}function mA(e){for(var t=null;e!==null;){var a=e.alternate;a!==null&&xc(a)===null&&(t=e),e=e.sibling}return t}function Zc(e,t,a,l,n,r){var d=e.memoizedState;d===null?e.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:l,tail:a,tailMode:n,treeForkCount:r}:(d.isBackwards=t,d.rendering=null,d.renderingStartTime=0,d.last=l,d.tail=a,d.tailMode=n,d.treeForkCount=r)}function S1(e){var t=e.child;for(e.child=null;t!==null;){var a=t.sibling;t.sibling=e.child,e.child=t,t=a}}function Q1(e,t,a){var l=t.pendingProps,n=l.revealOrder,r=l.tail,d=l.children,s=Ba.current;if(t.flags&128)return Id(t,s),null;if((l=(s&As)!==0)?(s=s&Ti|As,t.flags|=128):s&=Ti,Id(t,s),s=n==null?"null":n,n!=null&&n!=="forwards"&&n!=="backwards"&&n!=="unstable_legacy-backwards"&&n!=="together"&&n!=="independent"&&!JL[s])if(JL[s]=!0,typeof n==="string")switch(n.toLowerCase()){case"together":case"forwards":case"backwards":case"independent":console.error('"%s" is not a valid value for revealOrder on <SuspenseList />. Use lowercase "%s" instead.',n,n.toLowerCase());break;case"forward":case"backward":console.error('"%s" is not a valid value for revealOrder on <SuspenseList />. React uses the -s suffix in the spelling. Use "%ss" instead.',n,n.toLowerCase());break;default:console.error('"%s" is not a supported revealOrder on <SuspenseList />. Did you mean "independent", "together", "forwards" or "backwards"?',n)}else console.error('%s is not a supported value for revealOrder on <SuspenseList />. Did you mean "independent", "together", "forwards" or "backwards"?',n);s=r==null?"null":r,Yh[s]||r==null||(r!=="visible"&&r!=="collapsed"&&r!=="hidden"?(Yh[s]=!0,console.error('"%s" is not a supported value for tail on <SuspenseList />. Did you mean "visible", "collapsed" or "hidden"?',r)):n!=null&&n!=="forwards"&&n!=="backwards"&&n!=="unstable_legacy-backwards"&&(Yh[s]=!0,console.error('<SuspenseList tail="%s" /> is only valid if revealOrder is "forwards" (default) or "backwards". Did you mean to specify revealOrder="forwards"?',r)));e:if((n==null||n==="forwards"||n==="backwards"||n==="unstable_legacy-backwards")&&d!==void 0&&d!==null&&d!==!1)if(ta(d)){for(s=0;s<d.length;s++)if(!yB(d[s],s))break e}else if(s=Ce(d),typeof s==="function"){if(s=s.call(d))for(var p=s.next(),h=0;!p.done;p=s.next()){if(!yB(p.value,h))break e;h++}}else console.error('A single row was passed to a <SuspenseList revealOrder="%s" />. This is not useful since it needs multiple rows. Did you mean to pass multiple children or an array?',n);if(n==="backwards"&&e!==null?(S1(e),ea(e,t,d,a),S1(e)):ea(e,t,d,a),Me?(qn(),d=ls):d=0,!l&&e!==null&&(e.flags&128)!==0)e:for(e=t.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&EA(e,a,t);else if(e.tag===19)EA(e,a,t);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break e;for(;e.sibling===null;){if(e.return===null||e.return===t)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}switch(n){case"backwards":a=mA(t.child),a===null?(n=t.child,t.child=null):(n=a.sibling,a.sibling=null,S1(t)),Zc(t,!0,n,null,r,d);break;case"unstable_legacy-backwards":a=null,n=t.child;for(t.child=null;n!==null;){if(e=n.alternate,e!==null&&xc(e)===null){t.child=n;break}e=n.sibling,n.sibling=a,a=n,n=e}Zc(t,!0,a,null,r,d);break;case"together":Zc(t,!1,null,null,void 0,d);break;case"independent":t.memoizedState=null;break;default:a=mA(t.child),a===null?(n=t.child,t.child=null):(n=a.sibling,a.sibling=null),Zc(t,!1,n,a,r,d)}return t.child}function CA(e,t,a){var{type:l,pendingProps:n}=t,r=n.value;return"value"in n||gL||(gL=!0,console.error("The `value` prop is required for the `<Context.Provider>`. Did you misspell it or forget to pass it?")),vn(t,l,r),ea(e,t,n.children,a),t.child}function dn(e,t,a){if(e!==null&&(t.dependencies=e.dependencies),va=-1,hr|=t.lanes,(a&t.childLanes)===0)if(e!==null){if(qr(e,t,a,!1),(a&t.childLanes)===0)return null}else return null;if(e!==null&&t.child!==e.child)throw Error("Resuming work not yet implemented.");if(t.child!==null){e=t.child,a=ln(e,e.pendingProps),t.child=a;for(a.return=t;e.sibling!==null;)e=e.sibling,a=a.sibling=ln(e,e.pendingProps),a.return=t;a.sibling=null}return t.child}function J1(e,t){if((e.lanes&t)!==0)return!0;return e=e.dependencies,e!==null&&Ic(e)?!0:!1}function WC(e,t,a){switch(t.tag){case 3:Ze(t,t.stateNode.containerInfo),vn(t,Vt,e.memoizedState.cache),Mr();break;case 27:case 5:Lt(t);break;case 4:Ze(t,t.stateNode.containerInfo);break;case 10:vn(t,t.type,t.memoizedProps.value);break;case 12:(a&t.childLanes)!==0&&(t.flags|=4),t.flags|=2048;var l=t.stateNode;l.effectDuration=-0,l.passiveEffectDuration=-0;break;case 31:if(t.memoizedState!==null)return t.flags|=128,KD(t),null;break;case 13:if(l=t.memoizedState,l!==null){if(l.dehydrated!==null)return On(t),t.flags|=128,null;l=qr(e,t,a,!1);var n=t.child.childLanes;if(l||(a&n)!==0)return IA(e,t,a);return On(t),e=dn(e,t,a),e!==null?e.sibling:null}On(t);break;case 19:if(t.flags&128)return Q1(e,t,a);if(n=(e.flags&128)!==0,l=(a&t.childLanes)!==0,l||(qr(e,t,a,!1),l=(a&t.childLanes)!==0),n){if(l)return Q1(e,t,a);t.flags|=128}if(n=t.memoizedState,n!==null&&(n.rendering=null,n.tail=null,n.lastEffect=null),Id(t,Ba.current),l)break;else return null;case 22:return t.lanes=0,fA(e,t,a,t.pendingProps);case 24:vn(t,Vt,e.memoizedState.cache)}return dn(e,t,a)}function x1(e,t,a){if(t._debugNeedsRemount&&e!==null){a=SD(v0(t.elementType),t.key,t.pendingProps,t._debugOwner||null,t.mode,t.lanes),a._debugStack=t._debugStack,a._debugTask=t._debugTask;var l=t.return;if(l===null)throw Error("Cannot swap the root fiber.");if(e.alternate=null,t.alternate=null,a.index=t.index,a.sibling=t.sibling,a.return=t.return,a.ref=t.ref,a._debugInfo=t._debugInfo,t===l.child)l.child=a;else{var n=l.child;if(n===null)throw Error("Expected parent to have a child.");for(;n.sibling!==t;)if(n=n.sibling,n===null)throw Error("Expected to find the previous sibling.");n.sibling=a}return t=l.deletions,t===null?(l.deletions=[e],l.flags|=16):t.push(e),a.flags|=134217730,a}if(e!==null)if(e.memoizedProps!==t.pendingProps||t.type!==e.type)Ut=!0;else{if(!J1(e,a)&&(t.flags&128)===0)return Ut=!1,WC(e,t,a);Ut=(e.flags&131072)!==0?!0:!1}else{if(Ut=!1,l=Me)qn(),l=(t.flags&1048576)!==0;l&&(l=t.index,qn(),sB(t,ls,l))}switch(t.lanes=0,t.tag){case 16:e:if(l=t.pendingProps,e=Yn(t.elementType),e=v0(e),t.type=e,typeof e==="function")yD(e)?(l=Ur(e,l),t.tag=1,t=PA(null,t,e,l,a)):(t.tag=0,F1(t,e),t=C1(null,t,e,l,a));else{if(e!==void 0&&e!==null){if(n=e.$$typeof,n===B$){t.tag=11,t=pA(null,t,e,l,a);break e}else if(n===A$){t.tag=14,t=hA(null,t,e,l,a);break e}else if(n===Zl){t.tag=10,t.type=e,t=CA(null,t,a);break e}}throw t="",e!==null&&typeof e==="object"&&e.$$typeof===za&&(t=" Did you wrap a component in React.lazy() more than once?"),a=ue(e)||e,Error("Element type is invalid. Received a promise that resolves to: "+a+". Lazy element type must resolve to a class or function."+t)}return t;case 0:return C1(e,t,t.type,t.pendingProps,a);case 1:return l=t.type,n=Ur(l,t.pendingProps),PA(e,t,l,n,a);case 3:e:{if(Ze(t,t.stateNode.containerInfo),e===null)throw Error("Should have a current fiber. This is a bug in React.");l=t.pendingProps;var r=t.memoizedState;n=r.element,UD(e,t),Ld(t,l,null,a);var d=t.memoizedState;if(l=d.cache,vn(t,Vt,l),l!==r.cache&&MD(t,[Vt],a,!0),Pd(),l=d.element,r.isDehydrated)if(r={element:l,isDehydrated:!1,cache:d.cache},t.updateQueue.baseState=r,t.memoizedState=r,t.flags&256){t=LA(e,t,l,a);break e}else if(l!==n){n=$l(Error("This root received an early update, before anything was able hydrate. Switched the entire root to client rendering."),t),bd(n),t=LA(e,t,l,a);break e}else{switch(e=t.stateNode.containerInfo,e.nodeType){case 9:e=e.body;break;default:e=e.nodeName==="HTML"?e.ownerDocument.body:e}Ht=fl(e.firstChild),sa=t,Me=!0,rr=null,go=!1,Al=null,Ml=!0,a=dL(t,null,l,a);for(t.child=a;a;)a.flags=a.flags&-3|134221824,a=a.sibling}else{if(Mr(),l===n){t=dn(e,t,a);break e}ea(e,t,l,a)}t=t.child}return t;case 26:return z0(e,t),e===null?(a=fP(t.type,null,t.pendingProps,null))?t.memoizedState=a:Me||(t.stateNode=VH(t.type,t.pendingProps,ot(Wn.current),t)):t.memoizedState=fP(t.type,e.memoizedProps,t.pendingProps,e.memoizedState),null;case 27:return Lt(t),e===null&&Me&&(l=ot(Wn.current),n=At(),l=t.stateNode=pP(t.type,t.pendingProps,l,n,!1),go||(n=OH(l,t.type,t.pendingProps,n),n!==null&&(Xr(t,0).serverProps=n)),sa=t,Ml=!0,n=Ht,Zn(t.type)?(pb=n,Ht=fl(l.firstChild)):Ht=n),ea(e,t,t.pendingProps.children,a),z0(e,t),e===null&&(t.flags|=4194304),t.child;case 5:return e===null&&Me&&(r=At(),l=PD(t.type,r.ancestorInfo),n=Ht,(d=!n)||(d=dF(n,t.type,t.pendingProps,Ml),d!==null?(t.stateNode=d,go||(r=OH(d,t.type,t.pendingProps,r),r!==null&&(Xr(t,0).serverProps=r)),sa=t,Ht=fl(d.firstChild),Ml=!1,r=!0):r=!1,d=!r),d&&(l&&Ac(t,n),Nn(t))),Lt(t),n=t.type,r=t.pendingProps,d=e!==null?e.memoizedProps:null,l=r.children,Ap(n,r)?l=null:d!==null&&Ap(n,d)&&(t.flags|=32),t.memoizedState!==null&&(n=_D(e,t,UC,null,null,a),Oi._currentValue=n),z0(e,t),ea(e,t,l,a),t.child;case 6:return e===null&&Me&&(a=t.pendingProps,e=At(),l=e.ancestorInfo.current,a=l!=null?ic(a,l.tag,e.ancestorInfo.implicitRootScope):!0,e=Ht,(l=!e)||(l=sF(e,t.pendingProps,Ml),l!==null?(t.stateNode=l,sa=t,Ht=null,l=!0):l=!1,l=!l),l&&(a&&Ac(t,e),Nn(t))),null;case 13:return IA(e,t,a);case 4:return Ze(t,t.stateNode.containerInfo),l=t.pendingProps,e===null?t.child=o0(t,null,l,a):ea(e,t,l,a),t.child;case 11:return pA(e,t,t.type,t.pendingProps,a);case 7:return l=t.pendingProps,z0(e,t),ea(e,t,l,a),t.child;case 8:return ea(e,t,t.pendingProps.children,a),t.child;case 12:return t.flags|=4,t.flags|=2048,l=t.stateNode,l.effectDuration=-0,l.passiveEffectDuration=-0,ea(e,t,t.pendingProps.children,a),t.child;case 10:return CA(e,t,a);case 9:return n=t.type._context,l=t.pendingProps.children,typeof l!=="function"&&console.error("A context consumer was rendered with multiple children, or a child that isn't a function. A context consumer expects a single child that is a function. If you did pass a function, make sure there is no trailing or leading whitespace around it."),Nr(t),n=mt(n),l=Fh(l,n,void 0),t.flags|=1,ea(e,t,l,a),t.child;case 14:return hA(e,t,t.type,t.pendingProps,a);case 15:return bA(e,t,t.type,t.pendingProps,a);case 19:return Q1(e,t,a);case 31:return ZC(e,t,a);case 22:return fA(e,t,a,t.pendingProps);case 24:return Nr(t),l=mt(Vt),e===null?(n=YD(),n===null&&(n=ft,r=qD(),n.pooledCache=r,vr(r),r!==null&&(n.pooledCacheLanes|=a),n=r),t.memoizedState={parent:l,cache:n},wD(t),vn(t,Vt,n)):((e.lanes&a)!==0&&(UD(e,t),Ld(t,null,null,a),Pd()),n=e.memoizedState,r=t.memoizedState,n.parent!==l?(n={parent:l,cache:l},t.memoizedState=n,t.lanes===0&&(t.memoizedState=t.updateQueue.baseState=n),vn(t,Vt,l)):(l=r.cache,vn(t,Vt,l),l!==n.cache&&MD(t,[Vt],a,!0))),ea(e,t,t.pendingProps.children,a),t.child;case 30:return t.stateNode===null&&(t.stateNode={autoName:null,paired:null,clones:null,ref:null}),l=t.pendingProps,l.name!=null&&l.name!=="auto"?t.flags|=e===null?18882560:18874368:Me&&Bc(t),l.className!==void 0&&(n=typeof l.className==="string"?JSON.stringify(l.className):"{...}",xL[n]||(xL[n]=!0,console.error(`<ViewTransition> doesn't accept a "className" prop. It has been renamed to "default".
-   <ViewTransition className=%s>
+   <ViewTransition default=%s>`,n,n))),e!==null&&e.memoizedProps.name!==l.name?t.flags|=4194816:z0(e,t),ea(e,t,l.children,a),t.child;case 29:throw t.pendingProps}throw Error("Unknown unit of work tag ("+t.tag+"). This error is likely caused by a bug in React. Please file an issue.")}function sn(e){e.flags|=4}function g1(e,t,a,l,n){var r;if(r=(e.mode&M2)!==Ee)r=a===null?PP(t,l):PP(t,l)&&(l.src!==a.src||l.srcSet!==a.srcSet);if(r){if(e.flags|=16777216,(n&335544128)===n)if(e.stateNode.complete)e.flags|=8192;else if(hH())e.flags|=8192;else throw l0=O$,Rh}else e.flags&=-16777217}function FA(e,t){if(t.type!=="stylesheet"||(t.state.loading&Yl)!==f0)e.flags&=-16777217;else if(e.flags|=16777216,!LP(t))if(hH())e.flags|=8192;else throw l0=O$,Rh}function kc(e,t){t!==null&&(e.flags|=4),e.flags&16384&&(t=e.tag!==22?gt():536870912,e.lanes|=t,c0|=t)}function Td(e,t){if(!Me)switch(e.tailMode){case"visible":break;case"collapsed":for(var a=e.tail,l=null;a!==null;)a.alternate!==null&&(l=a),a=a.sibling;l===null?t||e.tail===null?e.tail=null:e.tail.sibling=null:l.sibling=null;break;default:t=e.tail;for(a=null;t!==null;)t.alternate!==null&&(a=t),t=t.sibling;a===null?e.tail=null:a.sibling=null}}function ht(e){var t=e.alternate!==null&&e.alternate.child===e.child,a=0,l=0;if(t)if((e.mode&Xe)!==Ee){for(var{selfBaseDuration:n,child:r}=e;r!==null;)a|=r.lanes|r.childLanes,l|=r.subtreeFlags&1206910976,l|=r.flags&1206910976,n+=r.treeBaseDuration,r=r.sibling;e.treeBaseDuration=n}else for(n=e.child;n!==null;)a|=n.lanes|n.childLanes,l|=n.subtreeFlags&1206910976,l|=n.flags&1206910976,n.return=e,n=n.sibling;else if((e.mode&Xe)!==Ee){n=e.actualDuration,r=e.selfBaseDuration;for(var d=e.child;d!==null;)a|=d.lanes|d.childLanes,l|=d.subtreeFlags,l|=d.flags,n+=d.actualDuration,r+=d.treeBaseDuration,d=d.sibling;e.actualDuration=n,e.treeBaseDuration=r}else for(n=e.child;n!==null;)a|=n.lanes|n.childLanes,l|=n.subtreeFlags,l|=n.flags,n.return=e,n=n.sibling;return e.subtreeFlags|=l,e.childLanes=a,t}function e4(e,t,a){var l=t.pendingProps;switch(xD(t),t.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return ht(t),null;case 1:return ht(t),null;case 3:if(a=t.stateNode,l=null,e!==null&&(l=e.memoizedState.cache),t.memoizedState.cache!==l&&(t.flags|=2048),nn(Vt,t),Oe(t),a.pendingContext&&(a.context=a.pendingContext,a.pendingContext=null),e===null||e.child===null)Y0(t)?(XD(),sn(t)):e===null||e.memoizedState.isDehydrated&&(t.flags&256)===0||(t.flags|=1024,gD());return ht(t),null;case 26:var{type:n,memoizedState:r}=t;return e===null?(sn(t),r!==null?(ht(t),FA(t,r)):(ht(t),g1(t,n,null,l,a))):r?r!==e.memoizedState?(sn(t),ht(t),FA(t,r)):(ht(t),t.flags&=-16777217):(e=e.memoizedProps,e!==l&&sn(t),ht(t),g1(t,n,e,l,a)),null;case 27:if(Jt(t),a=ot(Wn.current),n=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==l&&sn(t);else{if(!l){if(t.stateNode===null)throw Error("We must have new props for new mounts. This error is likely caused by a bug in React. Please file an issue.");return ht(t),t.subtreeFlags&=-33554433,null}e=At(),Y0(t)?DB(t,e):(e=pP(n,l,a,e,!0),t.stateNode=e,sn(t))}return ht(t),t.subtreeFlags&=-33554433,null;case 5:if(Jt(t),n=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==l&&sn(t);else{if(!l){if(t.stateNode===null)throw Error("We must have new props for new mounts. This error is likely caused by a bug in React. Please file an issue.");return ht(t),t.subtreeFlags&=-33554433,null}var d=At();if(Y0(t))DB(t,d);else{switch(r=ot(Wn.current),PD(n,d.ancestorInfo),d=d.context,r=Md(r),d){case wi:r=r.createElementNS($i,n);break;case Iu:r=r.createElementNS(F$,n);break;default:switch(n){case"svg":r=r.createElementNS($i,n);break;case"math":r=r.createElementNS(F$,n);break;case"script":r=r.createElement("div"),oI||S4(l)||(console.error("Encountered a script tag while rendering React component. Scripts inside React components are never executed when rendering on the client. Consider using template tag instead (https://developer.mozilla.org/en-US/docs/Web/HTML/Element/template)."),oI=!0),r.innerHTML="<script></script>",r=r.removeChild(r.firstChild);break;case"select":r=typeof l.is==="string"?r.createElement("select",{is:l.is}):r.createElement("select"),l.multiple?r.multiple=!0:l.size&&(r.size=l.size);break;default:r=typeof l.is==="string"?r.createElement(n,{is:l.is}):r.createElement(n),n.indexOf("-")===-1&&(n!==n.toLowerCase()&&console.error("<%s /> is using incorrect casing. Use PascalCase for React components, or lowercase for HTML elements.",n),Object.prototype.toString.call(r)!=="[object HTMLUnknownElement]"||Ql.call(nI,n)||(nI[n]=!0,console.error("The tag <%s> is unrecognized in this browser. If you meant to render a React component, start its name with an uppercase letter.",n)))}}r[ba]=t,r[Ma]=l;e:for(d=t.child;d!==null;){if(d.tag===5||d.tag===6)r.appendChild(d.stateNode);else if(d.tag!==4&&d.tag!==27&&d.child!==null){d.child.return=d,d=d.child;continue}if(d===t)break e;for(;d.sibling===null;){if(d.return===null||d.return===t)break e;d=d.return}d.sibling.return=d.return,d=d.sibling}t.stateNode=r;e:switch(ha(r,n,l),n){case"button":case"input":case"select":case"textarea":l=!!l.autoFocus;break e;case"img":l=!0;break e;default:l=!1}l&&sn(t)}}return ht(t),t.subtreeFlags&=-33554433,g1(t,t.type,e===null?null:e.memoizedProps,t.pendingProps,a),null;case 6:if(e&&t.stateNode!=null)e.memoizedProps!==l&&sn(t);else{if(typeof l!=="string"&&t.stateNode===null)throw Error("We must have new props for new mounts. This error is likely caused by a bug in React. Please file an issue.");if(e=ot(Wn.current),a=At(),Y0(t)){if(e=t.stateNode,a=t.memoizedProps,n=!go,l=null,r=sa,r!==null)switch(r.tag){case 3:n&&(n=uP(e,a,l),n!==null&&(Xr(t,0).serverProps=n));break;case 27:case 5:l=r.memoizedProps,n&&(n=uP(e,a,l),n!==null&&(Xr(t,0).serverProps=n))}e[ba]=t,e=e.nodeValue===a||l!==null&&l.suppressHydrationWarning===!0||vH(e.nodeValue,a)?!0:!1,e||Nn(t,!0)}else n=a.ancestorInfo.current,n!=null&&ic(l,n.tag,a.ancestorInfo.implicitRootScope),e=Md(e).createTextNode(l),e[ba]=t,t.stateNode=e}return ht(t),null;case 31:if(a=t.memoizedState,e===null||e.memoizedState!==null){if(l=Y0(t),a!==null){if(e===null){if(!l)throw Error("A dehydrated suspense component was completed without a hydrated node. This is probably a bug in React.");if(e=t.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error("Expected to have a hydrated activity instance. This error is likely caused by a bug in React. Please file an issue.");e[ba]=t,ht(t),(t.mode&Xe)!==Ee&&a!==null&&(e=t.child,e!==null&&(t.treeBaseDuration-=e.treeBaseDuration))}else XD(),Mr(),(t.flags&128)===0&&(a=t.memoizedState=null),t.flags|=4,ht(t),(t.mode&Xe)!==Ee&&a!==null&&(e=t.child,e!==null&&(t.treeBaseDuration-=e.treeBaseDuration));e=!1}else a=gD(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=a),e=!0;if(!e){if(t.flags&256)return pl(t),t;return pl(t),null}if((t.flags&128)!==0)throw Error("Client rendering an Activity suspended it again. This is a bug in React.")}return ht(t),null;case 13:if(l=t.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(n=l,r=Y0(t),n!==null&&n.dehydrated!==null){if(e===null){if(!r)throw Error("A dehydrated suspense component was completed without a hydrated node. This is probably a bug in React.");if(r=t.memoizedState,r=r!==null?r.dehydrated:null,!r)throw Error("Expected to have a hydrated suspense instance. This error is likely caused by a bug in React. Please file an issue.");r[ba]=t,ht(t),(t.mode&Xe)!==Ee&&n!==null&&(n=t.child,n!==null&&(t.treeBaseDuration-=n.treeBaseDuration))}else XD(),Mr(),(t.flags&128)===0&&(n=t.memoizedState=null),t.flags|=4,ht(t),(t.mode&Xe)!==Ee&&n!==null&&(n=t.child,n!==null&&(t.treeBaseDuration-=n.treeBaseDuration));n=!1}else n=gD(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=n),n=!0;if(!n){if(t.flags&256)return pl(t),t;return pl(t),null}}if(pl(t),(t.flags&128)!==0)return t.lanes=a,(t.mode&Xe)!==Ee&&Ad(t),t;return a=l!==null,e=e!==null&&e.memoizedState!==null,a&&(l=t.child,n=null,l.alternate!==null&&l.alternate.memoizedState!==null&&l.alternate.memoizedState.cachePool!==null&&(n=l.alternate.memoizedState.cachePool.pool),r=null,l.memoizedState!==null&&l.memoizedState.cachePool!==null&&(r=l.memoizedState.cachePool.pool),r!==n&&(l.flags|=2048)),a!==e&&a&&(t.child.flags|=8192),kc(t,t.updateQueue),ht(t),(t.mode&Xe)!==Ee&&a&&(e=t.child,e!==null&&(t.treeBaseDuration-=e.treeBaseDuration)),null;case 4:return Oe(t),e===null&&up(t.stateNode.containerInfo),t.flags|=67108864,ht(t),null;case 10:return nn(t.type,t),ht(t),null;case 19:if(jD(t),l=t.memoizedState,l===null)return ht(t),null;if(n=(t.flags&128)!==0,r=l.rendering,r===null)if(n)Td(l,!1);else{if(Rt!==Ln||e!==null&&(e.flags&128)!==0)for(e=t.child;e!==null;){if(r=xc(e),r!==null){t.flags|=128,Td(l,!1),e=r.updateQueue,t.updateQueue=e,kc(t,e),t.subtreeFlags=0,e=a;for(a=t.child;a!==null;)iB(a,e),a=a.sibling;return Id(t,Ba.current&Ti|As),Me&&on(t,l.treeForkCount),t.child}e=e.sibling}l.tail!==null&&Gt()>du&&(t.flags|=128,n=!0,Td(l,!1),t.lanes=4194304)}else{if(!n)if(e=xc(r),e!==null){if(t.flags|=128,n=!0,e=e.updateQueue,t.updateQueue=e,kc(t,e),Td(l,!0),l.tail===null&&l.tailMode!=="collapsed"&&l.tailMode!=="visible"&&!r.alternate&&!Me)return ht(t),null}else 2*Gt()-l.renderingStartTime>du&&a!==536870912&&(t.flags|=128,n=!0,Td(l,!1),t.lanes=4194304);l.isBackwards?(r.sibling=t.child,t.child=r):(e=l.last,e!==null?e.sibling=r:t.child=r,l.last=r)}if(l.tail!==null){e=l.tail;e:{for(a=e;a!==null;){if(a.alternate!==null){a=!1;break e}a=a.sibling}a=!0}return l.rendering=e,l.tail=e.sibling,l.renderingStartTime=Gt(),e.sibling=null,r=Ba.current,r=n?r&Ti|As:r&Ti,l.tailMode==="visible"||l.tailMode==="collapsed"||!a||Me?Id(t,r):(a=r,ce(fa,t,t),ce(Ba,a,t),Ea===null&&(Ea=t)),Me&&on(t,l.treeForkCount),e}return ht(t),null;case 22:case 23:return pl(t),zD(t),l=t.memoizedState!==null,e!==null?e.memoizedState!==null!==l&&(t.flags|=8192):l&&(t.flags|=8192),l?(a&536870912)!==0&&(t.flags&128)===0&&(ht(t),t.subtreeFlags&6&&(t.flags|=8192)):ht(t),a=t.updateQueue,a!==null&&kc(t,a.retryQueue),a=null,e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(a=e.memoizedState.cachePool.pool),l=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(l=t.memoizedState.cachePool.pool),l!==a&&(t.flags|=2048),e!==null&&se(e0,t),null;case 24:return a=null,e!==null&&(a=e.memoizedState.cache),t.memoizedState.cache!==a&&(t.flags|=2048),nn(Vt,t),ht(t),null;case 25:return null;case 30:return t.flags|=33554432,ht(t),null}throw Error("Unknown unit of work tag ("+t.tag+"). This error is likely caused by a bug in React. Please file an issue.")}function t4(e,t){switch(xD(t),t.tag){case 1:return e=t.flags,e&65536?(t.flags=e&-65537|128,(t.mode&Xe)!==Ee&&Ad(t),t):null;case 3:return nn(Vt,t),Oe(t),e=t.flags,(e&65536)!==0&&(e&128)===0?(t.flags=e&-65537|128,t):null;case 26:case 27:case 5:return Jt(t),null;case 31:if(t.memoizedState!==null){if(pl(t),t.alternate===null)throw Error("Threw in newly mounted dehydrated component. This is likely a bug in React. Please file an issue.");Mr()}return e=t.flags,e&65536?(t.flags=e&-65537|128,(t.mode&Xe)!==Ee&&Ad(t),t):null;case 13:if(pl(t),e=t.memoizedState,e!==null&&e.dehydrated!==null){if(t.alternate===null)throw Error("Threw in newly mounted dehydrated component. This is likely a bug in React. Please file an issue.");Mr()}return e=t.flags,e&65536?(t.flags=e&-65537|128,(t.mode&Xe)!==Ee&&Ad(t),t):null;case 19:return jD(t),e=t.flags,e&65536?(t.flags=e&-65537|128,e=t.memoizedState,e!==null&&(e.rendering=null,e.tail=null),t.flags|=4,t):null;case 4:return Oe(t),null;case 10:return nn(t.type,t),null;case 22:case 23:return pl(t),zD(t),e!==null&&se(e0,t),e=t.flags,e&65536?(t.flags=e&-65537|128,(t.mode&Xe)!==Ee&&Ad(t),t):null;case 24:return nn(Vt,t),null;case 25:return null;default:return null}}function TA(e,t){switch(xD(t),t.tag){case 3:nn(Vt,t),Oe(t);break;case 26:case 27:case 5:Jt(t);break;case 4:Oe(t);break;case 31:t.memoizedState!==null&&pl(t);break;case 13:pl(t);break;case 19:jD(t);break;case 10:nn(t.type,t);break;case 22:case 23:pl(t),zD(t),e!==null&&se(e0,t);break;case 24:nn(Vt,t)}}function Eo(e){return(e.mode&Xe)!==Ee}function RA(e,t){Eo(e)?(Io(),Rd(t,e),Lo()):Rd(t,e)}function X1(e,t,a){Eo(e)?(Io(),K0(a,e,t),Lo()):K0(a,e,t)}function Rd(e,t){try{var a=t.updateQueue,l=a!==null?a.lastEffect:null;if(l!==null){var n=l.next;a=n;do{if((a.tag&e)===e&&(l=void 0,(e&Ya)!==Hs&&(Ni=!0),l=te(t,WT,a),(e&Ya)!==Hs&&(Ni=!1),l!==void 0&&typeof l!=="function")){var r=void 0;r=(a.tag&Hl)!==0?"useLayoutEffect":(a.tag&Ya)!==0?"useInsertionEffect":"useEffect";var d=void 0;d=l===null?" You returned null. If your effect does not require clean up, return undefined (or nothing).":typeof l.then==="function"?`

It looks like you wrote `+r+`(async () => ...) or returned a Promise. Instead, write the async function inside your effect and call it immediately:

`+r+`(() => {
  async function fetchData() {
    // You can await here
    const response = await MyAPI.getData(someId);
    // ...
  }
  fetchData();
}, [someId]); // Or [] if effect doesn't need props or state

Learn more about data fetching with Hooks: https://react.dev/link/hooks-data-fetching`:" You returned: "+l,te(t,function(s,p){console.error("%s must not return anything besides a function, which is used for clean-up.%s",s,p)},r,d)}a=a.next}while(a!==n)}}catch(s){rt(t,t.return,s)}}function K0(e,t,a){try{var l=t.updateQueue,n=l!==null?l.lastEffect:null;if(n!==null){var r=n.next;l=r;do{if((l.tag&e)===e){var d=l.inst,s=d.destroy;s!==void 0&&(d.destroy=void 0,(e&Ya)!==Hs&&(Ni=!0),n=t,te(n,eR,n,a,s),(e&Ya)!==Hs&&(Ni=!1))}l=l.next}while(l!==r)}}catch(p){rt(t,t.return,p)}}function yA(e,t){Eo(e)?(Io(),Rd(t,e),Lo()):Rd(t,e)}function M1(e,t,a){Eo(e)?(Io(),K0(a,e,t),Lo()):K0(a,e,t)}function SA(e){var t=e.updateQueue;if(t!==null){var a=e.stateNode;e.type.defaultProps||"ref"in e.memoizedProps||Qi||(a.props!==e.memoizedProps&&console.error("Expected %s props to match memoized props before processing the update queue. This might either be because of a bug in React, or because a component reassigns its own `this.props`. Please file an issue.",x(e)||"instance"),a.state!==e.memoizedState&&console.error("Expected %s state to match memoized state before processing the update queue. This might either be because of a bug in React, or because a component reassigns its own `this.state`. Please file an issue.",x(e)||"instance"));try{te(e,QB,t,a)}catch(l){rt(e,e.return,l)}}}function a4(e,t,a){return e.getSnapshotBeforeUpdate(t,a)}function l4(e,t){var a=t.memoizedProps,l=t.memoizedState;t=e.stateNode,e.type.defaultProps||"ref"in e.memoizedProps||Qi||(t.props!==e.memoizedProps&&console.error("Expected %s props to match memoized props before getSnapshotBeforeUpdate. This might either be because of a bug in React, or because a component reassigns its own `this.props`. Please file an issue.",x(e)||"instance"),t.state!==e.memoizedState&&console.error("Expected %s state to match memoized state before getSnapshotBeforeUpdate. This might either be because of a bug in React, or because a component reassigns its own `this.state`. Please file an issue.",x(e)||"instance"));try{var n=Ur(e.type,a),r=te(e,a4,t,n,l);a=XL,r!==void 0||a.has(e.type)||(a.add(e.type),te(e,function(){console.error("%s.getSnapshotBeforeUpdate(): A snapshot value (or null) must be returned. You have returned undefined.",x(e))})),t.__reactInternalSnapshotBeforeUpdate=r}catch(d){rt(e,e.return,d)}}function QA(e,t,a){a.props=Ur(e.type,e.memoizedProps),a.state=e.memoizedState,Eo(e)?(Io(),te(e,eL,e,t,a),Lo()):te(e,eL,e,t,a)}function o4(e){var t=e.ref;if(t!==null){switch(e.tag){case 26:case 27:case 5:var a=e.stateNode;break;case 30:a=e.stateNode;var l=tn(e.memoizedProps,a);if(a.ref===null||a.ref.name!==l)a.ref=lP(l);a=a.ref;break;case 7:e.stateNode===null&&(a=new bl(e),le(e,rF,a),e.stateNode=a),a=e.stateNode;break;default:a=e.stateNode}if(typeof t==="function")if(Eo(e))try{Io(),e.refCleanup=t(a)}finally{Lo()}else e.refCleanup=t(a);else typeof t==="string"?console.error("String refs are no longer supported."):t.hasOwnProperty("current")||console.error("Unexpected ref object provided for %s. Use either a ref-setter function or React.createRef().",x(e)),t.current=a}}function mo(e,t){try{te(e,o4,e)}catch(a){rt(e,t,a)}}function pa(e,t){var a=e.ref,l=e.refCleanup;if(a!==null)if(typeof l==="function")try{if(Eo(e))try{Io(),te(e,l)}finally{Lo(e)}else te(e,l)}catch(n){rt(e,t,n)}finally{e.refCleanup=null,e=e.alternate,e!=null&&(e.refCleanup=null)}else if(typeof a==="function")try{if(Eo(e))try{Io(),te(e,a,null)}finally{Lo(e)}else te(e,a,null)}catch(n){rt(e,t,n)}else a.current=null}function JA(e,t,a,l){var n=e.memoizedProps,r=n.id,d=n.onCommit;n=n.onRender,t=t===null?"mount":"update",Y$&&(t="nested-update"),typeof n==="function"&&n(r,t,e.actualDuration,e.treeBaseDuration,e.actualStartTime,a),typeof d==="function"&&d(r,t,l,a)}function n4(e,t,a,l){var n=e.memoizedProps;e=n.id,n=n.onPostCommit,t=t===null?"mount":"update",Y$&&(t="nested-update"),typeof n==="function"&&n(e,t,l,a)}function Wc(e,t){if((e.tag===5||e.tag===27||e.tag===6)&&e.alternate===null&&t!==null)for(var a=0;a<t.length;a++)sP(e.stateNode,t[a])}function xA(e){for(var t=e.return;t!==null;){if(N1(t)&&sP(e.stateNode,t.stateNode),q1(t))break;t=t.return}}function yd(e){for(var t=e.return;t!==null;){if(N1(t)&&iF(e.stateNode,t.stateNode),q1(t))break;t=t.return}}function q1(e){return e.tag===5||e.tag===3||e.tag===27}function N1(e){return e&&e.tag===7&&e.stateNode!==null}function v1(e){var{type:t,memoizedProps:a,stateNode:l}=e;try{te(e,x4,l,t,a,e)}catch(n){rt(e,e.return,n)}}function Y1(e,t,a){try{te(e,X4,e.stateNode,e.type,a,t,e)}catch(l){rt(e,e.return,l)}}function gA(e){return e.tag===5||e.tag===3||e.tag===26||e.tag===27&&Zn(e.type)||e.tag===4}function G1(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||gA(e.return))return null;e=e.return}e.sibling.return=e.return;for(e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.tag===27&&Zn(e.type))continue e;if(e.flags&2)continue e;if(e.child===null||e.tag===4)continue e;else e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function w1(e,t,a,l){var n=e.tag;if(n===5||n===6)n=e.stateNode,t?(ZH(a),(a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a).insertBefore(n,t)):(ZH(a),t=a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a,t.appendChild(n),n=a._reactRootContainer,n!==null&&n!==void 0||t.onclick!==null||(t.onclick=po)),Wc(e,l),lt=!0;else if(n!==4&&(n===27&&(Wc(e,l),l=null,Zn(e.type)&&(a=e.stateNode,t=null)),e=e.child,e!==null))for(w1(e,t,a,l),e=e.sibling;e!==null;)w1(e,t,a,l),e=e.sibling}function e$(e,t,a,l){var n=e.tag;if(n===5||n===6)n=e.stateNode,t?a.insertBefore(n,t):a.appendChild(n),Wc(e,l),lt=!0;else if(n!==4&&(n===27&&(Wc(e,l),l=null,Zn(e.type)&&(a=e.stateNode)),e=e.child,e!==null))for(e$(e,t,a,l),e=e.sibling;e!==null;)e$(e,t,a,l),e=e.sibling}function r4(e){for(var t,a=e.return;a!==null;){if(gA(a)){t=a;break}a=a.return}a=null;for(var l=e.return;l!==null;){if(N1(l)){var n=l.stateNode;a===null?a=[n]:a.push(n)}if(q1(l))break;l=l.return}if(t==null)throw Error("Expected to find a host parent. This error is likely caused by a bug in React. Please file an issue.");switch(t.tag){case 27:t=t.stateNode,l=G1(e),e$(e,l,t,a);break;case 5:l=t.stateNode,t.flags&32&&(_H(l),t.flags&=-33),t=G1(e),e$(e,t,l,a);break;case 3:case 4:t=t.stateNode.containerInfo,l=G1(e),w1(e,l,t,a);break;default:throw Error("Invalid host parent fiber. This error is likely caused by a bug in React. Please file an issue.")}}function XA(e){var{stateNode:t,memoizedProps:a}=e;try{te(e,bF,e.type,a,t,e)}catch(l){rt(e,e.return,l)}}function MA(e){if(e.tag===30||(e.subtreeFlags&33554432)!==0)k$=!0}function qA(){var e=No;return No=null,e}function j0(e,t,a,l,n){return Va=0,(t=NA(e.child,t,a,l,n))&&e._debugTask!=null&&ja===null&&(ja=e._debugTask),t}function NA(e,t,a,l,n){for(var r=!1;e!==null;){if(e.tag===5){var d=e.stateNode;if(l!==null){var s=Hp(d);l.push(s),s.view&&(r=!0)}else r||Hp(d).view&&(r=!0);k$=!0,eP(d,Va===0?t:t+"_"+Va,a),Va++}else if(e.tag!==22||e.memoizedState===null)e.tag===30&&n||NA(e.child,t,a,l,n)&&(r=!0);e=e.sibling}return r}function Co(e,t){for(;e!==null;){if(e.tag===5)tP(e.stateNode,e.memoizedProps);else if(e.tag!==22||e.memoizedState===null)e.tag===30&&t||Co(e.child,t);e=e.sibling}}function t$(e){if((e.subtreeFlags&18874368)!==0)for(e=e.child;e!==null;){if(e.tag!==22||e.memoizedState===null){if(t$(e),e.tag===30&&(e.flags&18874368)!==0&&e.stateNode.paired){var t=e.memoizedProps;if(t.name==null||t.name==="auto")throw Error("Found a pair with an auto name. This is a bug in React.");var a=t.name;t=an(t.default,t.share),t!=="none"&&(j0(e,a,t,null,!1)||Co(e.child,!1))}}e=e.sibling}}function U1(e,t){if(e.tag===30){var a=e.stateNode,l=e.memoizedProps,n=tn(l,a),r=an(l.default,a.paired?l.share:l.enter);r!=="none"?j0(e,n,r,null,!1)?(t$(e),a.paired||t||Z0(e,l.onEnter)):Co(e.child,!1):t$(e)}else if((e.subtreeFlags&33554432)!==0)for(e=e.child;e!==null;)U1(e,t),e=e.sibling;else t$(e)}function O1(e){if(Pl!==null&&Pl.size!==0){var t=Pl;if((e.subtreeFlags&18874368)!==0)for(e=e.child;e!==null;){if(e.tag!==22||e.memoizedState===null){if(e.tag===30&&(e.flags&18874368)!==0){var a=e.memoizedProps,l=a.name;if(l!=null&&l!=="auto"){var n=t.get(l);if(n!==void 0){var r=an(a.default,a.share);if(r!=="none"&&(j0(e,l,r,null,!1)?(r=e.stateNode,n.paired=r,r.paired=n,Z0(e,a.onShare)):Co(e.child,!1)),t.delete(l),t.size===0)break}}}O1(e)}e=e.sibling}}}function z1(e){if(e.tag===30){var t=e.memoizedProps,a=tn(t,e.stateNode),l=Pl!==null?Pl.get(a):void 0,n=an(t.default,l!==void 0?t.share:t.exit);n!=="none"&&(j0(e,a,n,null,!1)?l!==void 0?(n=e.stateNode,l.paired=n,n.paired=l,Pl.delete(a),Z0(e,t.onShare)):Z0(e,t.onExit):Co(e.child,!1)),Pl!==null&&O1(e)}else if((e.subtreeFlags&33554432)!==0)for(e=e.child;e!==null;)z1(e),e=e.sibling;else Pl!==null&&O1(e)}function vA(e){for(e=e.child;e!==null;){if(e.tag===30){var t=e.memoizedProps,a=tn(t,e.stateNode);t=an(t.default,t.update),e.flags&=-5,t!=="none"&&j0(e,a,t,e.memoizedState=[],!1)}else(e.subtreeFlags&33554432)!==0&&vA(e);e=e.sibling}}function K1(e){if((e.subtreeFlags&18874368)!==0)for(e=e.child;e!==null;){if(e.tag!==22||e.memoizedState===null){if(e.tag===30&&(e.flags&18874368)!==0){var t=e.stateNode;t.paired!==null&&(t.paired=null,Co(e.child,!1))}K1(e)}e=e.sibling}}function a$(e){if(e.tag===30)e.stateNode.paired=null,Co(e.child,!1),K1(e);else if((e.subtreeFlags&33554432)!==0)for(e=e.child;e!==null;)a$(e),e=e.sibling;else K1(e)}function YA(e){for(e=e.child;e!==null;)e.tag===30?Co(e.child,!1):(e.subtreeFlags&33554432)!==0&&YA(e),e=e.sibling}function j1(e,t,a,l,n,r,d){for(var s=!1;t!==null;){if(t.tag===5){var p=t.stateNode;if(r!==null&&Va<r.length){var h=r[Va],P=Hp(p);if(h.view||P.view)s=!0;var F;if(F=(e.flags&4)===0)if(P.clip)F=!0;else{F=h.rect;var C=P.rect;F=F.y!==C.y||F.x!==C.x||F.height!==C.height||F.width!==C.width}F&&(e.flags|=4),P.abs?P=!h.abs:(h=h.rect,P=P.rect,P=h.height!==P.height||h.width!==P.width),P&&(e.flags|=32)}else e.flags|=32;(e.flags&4)!==0&&eP(p,Va===0?a:a+"_"+Va,n),s&&(e.flags&4)!==0||(No===null&&(No=[]),No.push(p,Va===0?l:l+"_"+Va,t.memoizedProps)),Va++}else if(t.tag!==22||t.memoizedState===null)t.tag===30&&d?e.flags|=t.flags&32:j1(e,t.child,a,l,n,r,d)&&(s=!0);t=t.sibling}return s}function GA(e,t){for(e=e.child;e!==null;){if(e.tag===30){var a=e.memoizedProps,l=e.stateNode,n=tn(a,l),r=an(a.default,a.update);if(t){l=l.clones;var d=l===null?null:l.map(K4)}else d=e.memoizedState,e.memoizedState=null;l=e;var s=e.child,p=n;Va=0,r=j1(l,s,p,n,r,d,!1),(e.flags&4)!==0&&r&&(t||Z0(e,a.onUpdate))}else(e.subtreeFlags&33554432)!==0&&GA(e,t);e=e.sibling}}function wA(e){var t=e.memoizedProps.name;if(t!=null&&t!=="auto"){var a=W$.get(t);if(a!==void 0){if(a!==e&&a!==e.alternate&&!ML[t]){ML[t]=!0;var l=JSON.stringify(t);te(e,function(){console.error("There are two <ViewTransition name=%s> components with the same name mounted at the same time. This is not supported and will cause View Transitions to error. Try to use a more unique name e.g. by using a namespace prefix and adding the id of an item to the name.",l)}),te(a,function(){console.error("The existing <ViewTransition name=%s> duplicate has this stack trace.",l)})}}else W$.set(t,e)}}function UA(e){var t=e.memoizedProps.name;if(t!=null&&t!=="auto"){var a=W$.get(t);a===void 0||a!==e&&a!==e.alternate||W$.delete(t)}}function OA(e,t){return t.tag===31?(t=t.memoizedState,e.memoizedState!==null&&t===null):t.tag===13?(e=e.memoizedState,t=t.memoizedState,e!==null&&e.dehydrated!==null&&(t===null||t.dehydrated===null)):t.tag===3?e.memoizedState.isDehydrated&&(t.flags&256)===0:!1}function i4(e,t,a){if(e=e.containerInfo,sb=zi,e=Vf(e),mD(e)){if("selectionStart"in e)var l={start:e.selectionStart,end:e.selectionEnd};else e:{l=(l=e.ownerDocument)&&l.defaultView||window;var n=l.getSelection&&l.getSelection();if(n&&n.rangeCount!==0){l=n.anchorNode;var r=n.anchorOffset,d=n.focusNode;n=n.focusOffset;try{l.nodeType,d.nodeType}catch(ae){l=null;break e}var s=0,p=-1,h=-1,P=0,F=0,C=e,Q=null;t:for(;;){for(var G;;){if(C!==l||r!==0&&C.nodeType!==3||(p=s+r),C!==d||n!==0&&C.nodeType!==3||(h=s+n),C.nodeType===3&&(s+=C.nodeValue.length),(G=C.firstChild)===null)break;Q=C,C=G}for(;;){if(C===e)break t;if(Q===l&&++P===r&&(p=s),Q===d&&++F===n&&(h=s),(G=C.nextSibling)!==null)break;C=Q,Q=C.parentNode}C=G}l=p===-1||h===-1?null:{start:p,end:h}}else l=null}l=l||{start:0,end:0}}else l=null;cb={focusedElem:e,selectionRange:l},zi=!1,a=(a&335544064)===a,ua=t;for(t=a?9270:1024;ua!==null;){if(e=ua,a&&(l=e.deletions,l!==null))for(r=0;r<l.length;r++)a&&z1(l[r]);if(e.alternate===null&&(e.flags&2)!==0)a&&MA(e),l$(a);else{if(e.tag===22){if(l=e.alternate,e.memoizedState!==null){l!==null&&l.memoizedState===null&&a&&z1(l),l$(a);continue}else if(l!==null&&l.memoizedState!==null){a&&MA(e),l$(a);continue}}l=e.child,(e.subtreeFlags&t)!==0&&l!==null?(l.return=e,ua=l):(a&&vA(e),l$(a))}}Pl=null}function l$(e){for(;ua!==null;){var t=ua,a=t,l=e,n=a.alternate,r=a.flags;switch(a.tag){case 0:case 11:case 15:break;case 1:(r&1024)!==0&&n!==null&&l4(a,n);break;case 3:if((r&1024)!==0){if(l=a.stateNode.containerInfo,a=l.nodeType,a===9)Lp(l);else if(a===1)switch(l.nodeName){case"HEAD":case"HTML":case"BODY":Lp(l);break;default:l.textContent=""}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;case 30:l&&n!==null&&(l=n,n=a,a=tn(l.memoizedProps,l.stateNode),n=n.memoizedProps,n=an(n.default,n.update),n!=="none"&&j0(l,a,n,l.memoizedState=[],!0));break;default:if((r&1024)!==0)throw Error("This unit of work tag should not have side-effects. This error is likely caused by a bug in React. Please file an issue.")}if(l=t.sibling,l!==null){l.return=t.return,ua=l;break}ua=t.return}}function zA(e,t,a){var l=ul(),n=Bo(),r=Ho(),d=Po(),s=a.flags;switch(a.tag){case 0:case 11:case 15:_l(e,a),s&4&&RA(a,Hl|Nl);break;case 1:if(_l(e,a),s&4)if(e=a.stateNode,t===null)a.type.defaultProps||"ref"in a.memoizedProps||Qi||(e.props!==a.memoizedProps&&console.error("Expected %s props to match memoized props before componentDidMount. This might either be because of a bug in React, or because a component reassigns its own `this.props`. Please file an issue.",x(a)||"instance"),e.state!==a.memoizedState&&console.error("Expected %s state to match memoized state before componentDidMount. This might either be because of a bug in React, or because a component reassigns its own `this.state`. Please file an issue.",x(a)||"instance")),Eo(a)?(Io(),te(a,Th,a,e),Lo()):te(a,Th,a,e);else{var p=Ur(a.type,t.memoizedProps);t=t.memoizedState,a.type.defaultProps||"ref"in a.memoizedProps||Qi||(e.props!==a.memoizedProps&&console.error("Expected %s props to match memoized props before componentDidUpdate. This might either be because of a bug in React, or because a component reassigns its own `this.props`. Please file an issue.",x(a)||"instance"),e.state!==a.memoizedState&&console.error("Expected %s state to match memoized state before componentDidUpdate. This might either be because of a bug in React, or because a component reassigns its own `this.state`. Please file an issue.",x(a)||"instance")),Eo(a)?(Io(),te(a,Z2,a,e,p,t,e.__reactInternalSnapshotBeforeUpdate),Lo()):te(a,Z2,a,e,p,t,e.__reactInternalSnapshotBeforeUpdate)}s&64&&SA(a),s&512&&mo(a,a.return);break;case 3:if(t=rn(),_l(e,a),s&64&&(s=a.updateQueue,s!==null)){if(p=null,a.child!==null)switch(a.child.tag){case 27:case 5:p=a.child.stateNode;break;case 1:p=a.child.stateNode}try{te(a,QB,s,p)}catch(P){rt(a,a.return,P)}}e.effectDuration+=mc(t);break;case 27:t===null&&s&4&&XA(a);case 26:case 5:if(_l(e,a),t===null){if(s&4)v1(a);else if(s&64){e=a.type,t=a.memoizedProps,p=a.stateNode;try{te(a,g4,p,e,t,a)}catch(P){rt(a,a.return,P)}}}s&512&&mo(a,a.return);break;case 12:if(s&4){s=rn(),_l(e,a),e=a.stateNode,e.effectDuration+=Bd(s);try{te(a,JA,a,t,fn,e.effectDuration)}catch(P){rt(a,a.return,P)}}else _l(e,a);break;case 31:_l(e,a),s&4&&_A(e,a);break;case 13:_l(e,a),s&4&&ZA(e,a),s&64&&(e=a.memoizedState,e!==null&&(e=e.dehydrated,e!==null&&(s=H4.bind(null,a),cF(e,s))));break;case 22:if(s=a.memoizedState!==null||$a,!s){var h=t!==null&&t.memoizedState!==null||st;t=$a,p=st,$a=s,(st=h)&&!p?(s=eu,(a.subtreeFlags&8772)!==0&&(s|=wh),Rl(e,a,s),(a.mode&Xe)!==Ee&&0<=Ae&&0<=Le&&0.05<Le-Ae&&uc(a,Ae,Le)):_l(e,a),$a=t,st=p}break;case 30:s&18874368&&wA(a),_l(e,a),s&512&&mo(a,a.return);break;case 7:s&512&&mo(a,a.return);default:_l(e,a)}(a.mode&Xe)!==Ee&&0<=Ae&&0<=Le&&((Mt||0.05<Tt)&&bo(a,Ae,Le,Tt,Ct),a.alternate===null&&a.return!==null&&a.return.alternate!==null&&0.05<Le-Ae&&(OA(a.return.alternate,a.return)||ho(a,Ae,Le,"Mount"))),Dl(l),Ao(n),Ct=r,Mt=d}function V1(e,t){for(e=e.child;e!==null;)KA(e,t),e=e.sibling}function KA(e,t){switch(e.tag){case 5:case 26:try{var a=e.stateNode;t?te(e,Y4,a):te(e,U4,e.stateNode,e.memoizedProps)}catch(r){rt(e,e.return,r)}_1(e,t);break;case 6:try{var l=e.stateNode;t?te(e,G4,l):te(e,O4,l,e.memoizedProps),lt=!0}catch(r){rt(e,e.return,r)}break;case 18:try{var n=e.stateNode;t?te(e,v4,n):te(e,w4,e.stateNode)}catch(r){rt(e,e.return,r)}break;case 22:case 23:e.memoizedState===null&&V1(e,t);break;default:V1(e,t)}}function _1(e,t){if(e.subtreeFlags&67108864)for(e=e.child;e!==null;){e:{var a=e,l=t;switch(a.tag){case 4:KA(a,l);break e;case 22:a.memoizedState===null&&_1(a,l);break e;default:_1(a,l)}}e=e.sibling}}function jA(e){var t=e.alternate;t!==null&&(e.alternate=null,jA(t)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(t=e.stateNode,t!==null&&J0(t)),e.stateNode=null,e._debugOwner=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}function Vl(e,t,a){for(a=a.child;a!==null;)VA(e,t,a),a=a.sibling}function VA(e,t,a){if(La&&typeof La.onCommitFiberUnmount==="function")try{La.onCommitFiberUnmount(si,a)}catch(h){So||(So=!0,console.error("React instrumentation encountered an error: %o",h))}var l=ul(),n=Bo(),r=Ho(),d=Po();switch(a.tag){case 26:st||pa(a,t),Vl(e,t,a),a.memoizedState?a.memoizedState.count--:a.stateNode&&!st&&(e=a.stateNode,e.parentNode.removeChild(e));break;case 27:st||pa(a,t),yd(a);var s=Zt,p=_a;Zn(a.type)&&(Zt=a.stateNode,_a=!1),Vl(e,t,a),te(a,hP,a.stateNode,a.type,a.memoizedProps),Zt=s,_a=p;break;case 5:st||pa(a,t),yd(a);case 6:if(a.tag===6&&yd(a),s=Zt,p=_a,Zt=null,Vl(e,t,a),Zt=s,_a=p,Zt!==null)if(_a)try{te(a,N4,Zt,a.stateNode),lt=!0}catch(h){rt(a,t,h)}else try{te(a,q4,Zt,a.stateNode),lt=!0}catch(h){rt(a,t,h)}break;case 18:Zt!==null&&(_a?(e=Zt,kH(e.nodeType===9?e.body:e.nodeName==="HTML"?e.ownerDocument.body:e,a.stateNode),oi(e)):kH(Zt,a.stateNode));break;case 4:s=Zt,p=_a,Zt=a.stateNode.containerInfo,_a=!0,Vl(e,t,a),Zt=s,_a=p;break;case 0:case 11:case 14:case 15:K0(Ya,a,t),st||X1(a,t,Hl),Vl(e,t,a);break;case 1:st||(pa(a,t),s=a.stateNode,typeof s.componentWillUnmount==="function"&&QA(a,t,s)),Vl(e,t,a);break;case 21:Vl(e,t,a);break;case 22:st=(s=st)||a.memoizedState!==null,Vl(e,t,a),st=s;break;case 30:a.flags&18874368&&UA(a),pa(a,t),Vl(e,t,a);break;case 7:st||pa(a,t),Vl(e,t,a);break;default:Vl(e,t,a)}(a.mode&Xe)!==Ee&&0<=Ae&&0<=Le&&(Mt||0.05<Tt)&&bo(a,Ae,Le,Tt,Ct),Dl(l),Ao(n),Ct=r,Mt=d}function _A(e,t){if(t.memoizedState===null&&(e=t.alternate,e!==null&&(e=e.memoizedState,e!==null))){e=e.dehydrated;try{te(t,uF,e)}catch(a){rt(t,t.return,a)}}}function ZA(e,t){if(t.memoizedState===null&&(e=t.alternate,e!==null&&(e=e.memoizedState,e!==null&&(e=e.dehydrated,e!==null))))try{te(t,DF,e)}catch(a){rt(t,t.return,a)}}function d4(e){switch(e.tag){case 31:case 13:case 19:var t=e.stateNode;return t===null&&(t=e.stateNode=new qL),t;case 22:return e=e.stateNode,t=e._retryCache,t===null&&(t=e._retryCache=new qL),t;default:throw Error("Unexpected Suspense handler tag ("+e.tag+"). This is a bug in React.")}}function o$(e,t){var a=d4(e);t.forEach(function(l){if(!a.has(l)){if(a.add(l),Qo)if(Ji!==null&&xi!==null)xd(xi,Ji);else throw Error("Expected finished root and lanes to be set. This is a bug in React.");var n=P4.bind(null,e,l);l.then(n,n)}})}function Ja(e,t,a){var l=t.deletions;if(l!==null)for(var n=0;n<l.length;n++){var r=e,d=t,s=l[n],p=ul(),h=d;e:for(;h!==null;){switch(h.tag){case 27:if(Zn(h.type)){Zt=h.stateNode,_a=!1;break e}break;case 5:Zt=h.stateNode,_a=!1;break e;case 3:case 4:Zt=h.stateNode.containerInfo,_a=!0;break e}h=h.return}if(Zt===null)throw Error("Expected to find a host parent. This error is likely caused by a bug in React. Please file an issue.");VA(r,d,s),Zt=null,_a=!1,(s.mode&Xe)!==Ee&&0<=Ae&&0<=Le&&0.05<Le-Ae&&ho(s,Ae,Le,"Unmount"),Dl(p),r=s,d=r.alternate,d!==null&&(d.return=null),r.return=null}if(t.subtreeFlags&13886)for(t=t.child;t!==null;)kA(t,e,a),t=t.sibling}function kA(e,t,a){var l=ul(),n=Bo(),r=Ho(),d=Po(),{alternate:s,flags:p}=e;switch(e.tag){case 0:case 11:case 14:case 15:if(p&4&&(s=e.updateQueue,s=s!==null?s.events:null,s!==null))for(var h=0;h<s.length;h++){var P=s[h];P.ref.impl=P.nextImpl}Ja(t,e,a),xa(e),p&4&&(K0(Ya|Nl,e,e.return),Rd(Ya|Nl,e),X1(e,e.return,Hl|Nl));break;case 1:Ja(t,e,a),xa(e),p&512&&(st||s===null||pa(s,s.return)),p&64&&$a&&(t=e.updateQueue,t!==null&&(a=t.callbacks,a!==null&&(p=t.shared.hiddenCallbacks,t.shared.hiddenCallbacks=p===null?a:p.concat(a))));break;case 26:if(h=oo,Ja(t,e,a),xa(e),p&512&&(st||s===null||pa(s,s.return)),p&4)if(p=s!==null?s.memoizedState:null,a=e.memoizedState,s===null)if(a===null)if(e.stateNode===null)if($a)e.stateNode=VH(e.type,e.memoizedProps,t.containerInfo,e);else{e:{t=e.type,a=e.memoizedProps,p=h.ownerDocument||h;t:switch(t){case"title":if(s=p.getElementsByTagName("title")[0],!s||s[Kd]||s[ba]||s.namespaceURI===$i||s.hasAttribute("itemprop"))s=p.createElement(t),p.head.insertBefore(s,p.querySelector("head > title"));ha(s,t,a),s[ba]=e,ia(s),t=s;break e;case"link":if(h=HP("link","href",p).get(t+(a.href||""))){for(P=0;P<h.length;P++)if(s=h[P],s.getAttribute("href")===(a.href==null||a.href===""?null:a.href)&&s.getAttribute("rel")===(a.rel==null?null:a.rel)&&s.getAttribute("title")===(a.title==null?null:a.title)&&s.getAttribute("crossorigin")===(a.crossOrigin==null?null:a.crossOrigin)){h.splice(P,1);break t}}s=p.createElement(t),ha(s,t,a),p.head.appendChild(s);break;case"meta":if(h=HP("meta","content",p).get(t+(a.content||""))){for(P=0;P<h.length;P++)if(s=h[P],nt(a.content,"content"),s.getAttribute("content")===(a.content==null?null:""+a.content)&&s.getAttribute("name")===(a.name==null?null:a.name)&&s.getAttribute("property")===(a.property==null?null:a.property)&&s.getAttribute("http-equiv")===(a.httpEquiv==null?null:a.httpEquiv)&&s.getAttribute("charset")===(a.charSet==null?null:a.charSet)){h.splice(P,1);break t}}s=p.createElement(t),ha(s,t,a),p.head.appendChild(s);break;default:throw Error('getNodesForType encountered a type it did not expect: "'+t+'". This is a bug in React.')}s[ba]=e,ia(s),t=s}e.stateNode=t}else $a||Rp(h,e.type,e.stateNode);else e.stateNode=AP(h,a,e.memoizedProps);else p!==a?(p===null?(t=s.stateNode,t===null||st||t.parentNode.removeChild(t)):p.count--,a===null?$a||Rp(h,e.type,e.stateNode):AP(h,a,e.memoizedProps)):a===null&&e.stateNode!==null&&Y1(e,e.memoizedProps,s.memoizedProps);break;case 27:Ja(t,e,a),xa(e),p&512&&(st||s===null||pa(s,s.return)),s!==null&&p&4&&Y1(e,e.memoizedProps,s.memoizedProps);break;case 5:if(h=vo,vo=!1,Ja(t,e,a),vo=h,xa(e),p&512&&(st||s===null||pa(s,s.return)),e.flags&32){t=e.stateNode;try{te(e,_H,t),lt=!0}catch(G){rt(e,e.return,G)}}p&4&&e.stateNode!=null&&(t=e.memoizedProps,Y1(e,t,s!==null?s.memoizedProps:t)),p&1024&&(Uh=!0,e.type!=="form"&&console.error("Unexpected host component type. Expected a form. This is a bug in React."));break;case 6:if(Ja(t,e,a),xa(e),p&4){if(e.stateNode===null)throw Error("This should have a text node initialized. This error is likely caused by a bug in React. Please file an issue.");t=e.memoizedProps,a=s!==null?s.memoizedProps:t,p=e.stateNode;try{te(e,M4,p,a,t),lt=!0}catch(G){rt(e,e.return,G)}}break;case 3:if(h=rn(),lt=!1,Eu=null,P=oo,oo=vd(t.containerInfo),Ja(t,e,a),oo=P,xa(e),p&4&&s!==null&&s.memoizedState.isDehydrated)try{te(e,$F,t.containerInfo)}catch(G){rt(e,e.return,G)}Uh&&(Uh=!1,WA(e)),t.effectDuration+=mc(h),lt=!1;break;case 4:p=vo,vo=$a,s=Df(),h=oo,oo=vd(e.stateNode.containerInfo),Ja(t,e,a),xa(e),oo=h,lt&&Es&&(tu=!0),lt=s,vo=p;break;case 12:p=rn(),Ja(t,e,a),xa(e),e.stateNode.effectDuration+=Bd(p);break;case 31:Ja(t,e,a),xa(e),p&4&&(t=e.updateQueue,t!==null&&(e.updateQueue=null,o$(e,t)));break;case 13:Ja(t,e,a),xa(e),e.child.flags&8192&&e.memoizedState!==null!==(s!==null&&s.memoizedState!==null)&&(iu=Gt()),p&4&&(t=e.updateQueue,t!==null&&(e.updateQueue=null,o$(e,t)));break;case 22:h=e.memoizedState!==null,P=s!==null&&s.memoizedState!==null;var F=$a,C=st,Q=vo;$a=F||h,vo=Q||h,st=C||P,Ja(t,e,a),st=C,vo=Q,$a=F,P&&!h&&!F&&!C&&(e.mode&Xe)!==Ee&&0<=Ae&&0<=Le&&0.05<Le-Ae&&uc(e,Ae,Le),xa(e),p&8192&&(t=e.stateNode,t._visibility=h?t._visibility&~as:t._visibility|as,!h||s===null||P||$a||st||(t=eu,a=P||st,s=$a,P=st,$a=h||$a,st=a,jn(e,t),(e.mode&Xe)!==Ee&&0<=Ae&&0<=Le&&0.05<Le-Ae&&ho(e,Ae,Le,"Disconnect"),$a=s,st=P),!h&&vo||V1(e,h)),p&4&&(t=e.updateQueue,t!==null&&(a=t.retryQueue,a!==null&&(t.retryQueue=null,o$(e,a))));break;case 19:Ja(t,e,a),xa(e),p&4&&(t=e.updateQueue,t!==null&&(e.updateQueue=null,o$(e,t)));break;case 30:p&512&&(st||s===null||pa(s,s.return)),p=Df(),h=Es,P=(a&335544064)===a,F=e.memoizedProps,Es=P&&an(F.default,F.update)!=="none",Ja(t,e,a),xa(e),P&&s!==null&&lt&&(e.flags|=4),Es=h,lt=p;break;case 21:break;case 7:p&512&&(st||s===null||pa(s,s.return)),s&&s.stateNode!==null&&(s.stateNode._fragmentFiber=e);default:Ja(t,e,a),xa(e)}(e.mode&Xe)!==Ee&&0<=Ae&&0<=Le&&((Mt||0.05<Tt)&&bo(e,Ae,Le,Tt,Ct),e.alternate===null&&e.return!==null&&e.return.alternate!==null&&0.05<Le-Ae&&(OA(e.return.alternate,e.return)||ho(e,Ae,Le,"Mount"))),Dl(l),Ao(n),Ct=r,Mt=d}function xa(e){var t=e.flags;if(t&2){try{te(e,r4,e)}catch(a){rt(e,e.return,a)}e.flags&=-3}t&4096&&(e.flags&=-4097)}function WA(e){if(e.subtreeFlags&1024)for(e=e.child;e!==null;){var t=e;WA(t),t.tag===5&&t.flags&1024&&(t=t.stateNode,zi=!0,t.reset(),zi=!1),e=e.sibling}}function V0(e,t){if(t.subtreeFlags&9270)for(t=t.child;t!==null;)eH(t,e),t=t.sibling;else GA(t,!1)}function eH(e,t){var a=e.alternate;if(a===null)U1(e,!1);else switch(e.tag){case 3:if(Oh=Yo=!1,qA(),V0(t,e),!Yo&&!tu){if(e=No,e!==null)for(var l=0;l<e.length;l+=3){a=e[l];var n=e[l+1];tP(a,e[l+2]),a=a.ownerDocument.documentElement,a!==null&&a.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group("+n+")"})}e=t.containerInfo,e=e.nodeType===9?e.documentElement:e.ownerDocument.documentElement,e!==null&&e.style.viewTransitionName===""&&(e.style.viewTransitionName="none",e.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group(root)"}),e.animate({width:[0,0],height:[0,0]},{duration:0,fill:"forwards",pseudoElement:"::view-transition"})),Oh=!0}No=null;break;case 5:V0(t,e);break;case 4:l=Yo,Yo=!1,V0(t,e),Yo&&(tu=!0),Yo=l;break;case 22:e.memoizedState===null&&(a.memoizedState!==null?U1(e,!1):V0(t,e));break;case 30:l=Yo,n=qA(),Yo=!1,V0(t,e),Yo&&(e.flags|=4);var r=e.memoizedProps,d=e.stateNode;t=tn(r,d),d=tn(a.memoizedProps,d);var s=an(r.default,r.update);s==="none"?t=!1:(r=a.memoizedState,a.memoizedState=null,a=e.child,Va=0,t=j1(e,a,t,d,s,r,!0),Va!==(r===null?0:r.length)&&(e.flags|=32)),(e.flags&4)!==0&&t?(Z0(e,e.memoizedProps.onUpdate),No=n):n!==null&&(n.push.apply(n,No),No=n),Yo=(e.flags&32)!==0?!0:l;break;default:V0(t,e)}}function _l(e,t){if(t.subtreeFlags&8772)for(t=t.child;t!==null;)zA(e,t.alternate,t),t=t.sibling}function tH(e,t){var a=ul(),l=Bo(),n=Ho(),r=Po();switch(e.tag){case 0:case 11:case 14:case 15:X1(e,e.return,Hl),jn(e,t);break;case 1:pa(e,e.return);var d=e.stateNode;typeof d.componentWillUnmount==="function"&&QA(e,e.return,d),jn(e,t);break;case 27:(t&eu)!==Is&&te(e,hP,e.stateNode,e.type,e.memoizedProps);case 5:pa(e,e.return),e.tag!==5&&e.tag!==27||yd(e),jn(e,t);break;case 6:yd(e);break;case 26:pa(e,e.return),d=e.stateNode,e.memoizedState!==null||d===null||st||d.parentNode.removeChild(d),jn(e,t);break;case 22:e.memoizedState===null&&jn(e,t);break;case 30:e.flags&18874368&&UA(e),pa(e,e.return),jn(e,t);break;case 7:pa(e,e.return);default:jn(e,t)}(e.mode&Xe)!==Ee&&0<=Ae&&0<=Le&&(Mt||0.05<Tt)&&bo(e,Ae,Le,Tt,Ct),Dl(a),Ao(l),Ct=n,Mt=r}function jn(e,t){for(e=e.child;e!==null;)tH(e,t),e=e.sibling}function aH(e,t,a,l){var n=ul(),r=Bo(),d=Ho(),s=Po(),p=a.flags,h=(l&wh)!==Is;switch(a.tag){case 0:case 11:case 15:Rl(e,a,l),RA(a,Hl);break;case 1:if(Rl(e,a,l),t=a.stateNode,typeof t.componentDidMount==="function"&&te(a,Th,a,t),t=a.updateQueue,t!==null){e=a.stateNode;try{te(a,wC,t,e)}catch(F){rt(a,a.return,F)}}h&&p&64&&SA(a),mo(a,a.return);break;case 27:(l&eu)!==Is&&XA(a);case 5:a.tag!==5&&a.tag!==27||xA(a),Rl(e,a,l),h&&t===null&&p&4&&v1(a),mo(a,a.return);break;case 6:xA(a);break;case 26:var P=a.stateNode;a.memoizedState!==null||P===null||$a||Rp(vd(P.ownerDocument),a.type,P),Rl(e,a,l),h&&t===null&&p&4&&v1(a),mo(a,a.return);break;case 12:if(h&&p&4){p=rn(),Rl(e,a,l),h=a.stateNode,h.effectDuration+=Bd(p);try{te(a,JA,a,t,fn,h.effectDuration)}catch(F){rt(a,a.return,F)}}else Rl(e,a,l);break;case 31:Rl(e,a,l),h&&p&4&&_A(e,a);break;case 13:Rl(e,a,l),h&&p&4&&ZA(e,a);break;case 22:a.memoizedState===null&&Rl(e,a,l),mo(a,a.return);break;case 30:Rl(e,a,l),p&18874368&&wA(a),mo(a,a.return);break;case 7:mo(a,a.return);default:Rl(e,a,l)}(a.mode&Xe)!==Ee&&0<=Ae&&0<=Le&&(Mt||0.05<Tt)&&bo(a,Ae,Le,Tt,Ct),Dl(n),Ao(r),Ct=d,Mt=s}function Rl(e,t,a){a=(t.subtreeFlags&8772)!==0?a:a&~wh;for(t=t.child;t!==null;)aH(e,t.alternate,t,a),t=t.sibling}function Z1(e,t){var a=null;e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(a=e.memoizedState.cachePool.pool),e=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(e=t.memoizedState.cachePool.pool),e!==a&&(e!=null&&vr(e),a!=null&&fd(a))}function k1(e,t){e=null,t.alternate!==null&&(e=t.alternate.memoizedState.cache),t=t.memoizedState.cache,t!==e&&(vr(t),e!=null&&fd(e))}function yl(e,t,a,l,n){var r=(a&335544064)===a;if(t.subtreeFlags&(r?10262:10256)||t.actualDuration!==0&&(t.alternate===null||t.alternate.child!==t.child))for(t=t.child;t!==null;)r=t.sibling,lH(e,t,a,l,r!==null?r.actualStartTime:n),t=r;else r&&YA(t)}function lH(e,t,a,l,n){var r=ul(),d=Bo(),s=Ho(),p=Po(),h=lr,P=(a&335544064)===a;P&&t.alternate===null&&t.return!==null&&t.return.alternate!==null&&a$(t);var F=t.flags;switch(t.tag){case 0:case 11:case 15:(t.mode&Xe)!==Ee&&0<t.actualStartTime&&(t.flags&1)!==0&&Dc(t,t.actualStartTime,n,aa,a),yl(e,t,a,l,n),F&2048&&yA(t,ma|Nl);break;case 1:(t.mode&Xe)!==Ee&&0<t.actualStartTime&&((t.flags&128)!==0?FD(t,t.actualStartTime,n,[]):(t.flags&1)!==0&&Dc(t,t.actualStartTime,n,aa,a)),yl(e,t,a,l,n);break;case 3:var C=rn(),Q=aa;aa=t.alternate!==null&&t.alternate.memoizedState.isDehydrated&&(t.flags&256)===0,yl(e,t,a,l,n),aa=Q,P&&Oh&&(a=e.containerInfo,a=a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a,a.style.viewTransitionName==="root"&&(a.style.viewTransitionName=""),a=a.ownerDocument.documentElement,a!==null&&a.style.viewTransitionName==="none"&&(a.style.viewTransitionName="")),F&2048&&(a=null,t.alternate!==null&&(a=t.alternate.memoizedState.cache),l=t.memoizedState.cache,l!==a&&(vr(l),a!=null&&fd(a))),e.passiveEffectDuration+=mc(C);break;case 12:if(F&2048){F=rn(),yl(e,t,a,l,n),e=t.stateNode,e.passiveEffectDuration+=Bd(F);try{te(t,n4,t,t.alternate,fn,e.passiveEffectDuration)}catch(G){rt(t,t.return,G)}}else yl(e,t,a,l,n);break;case 31:F=aa,C=t.alternate!==null?t.alternate.memoizedState:null,P=t.memoizedState,C!==null&&P===null?(P=t.deletions,P!==null&&0<P.length&&P[0].tag===18?(aa=!1,C=C.hydrationErrors,C!==null&&FD(t,t.actualStartTime,n,C)):aa=!0):aa=!1,yl(e,t,a,l,n),aa=F;break;case 13:F=aa,C=t.alternate!==null?t.alternate.memoizedState:null,P=t.memoizedState,C===null||C.dehydrated===null||P!==null&&P.dehydrated!==null?aa=!1:(P=t.deletions,P!==null&&0<P.length&&P[0].tag===18?(aa=!1,C=C.hydrationErrors,C!==null&&FD(t,t.actualStartTime,n,C)):aa=!0),yl(e,t,a,l,n),aa=F;break;case 23:break;case 22:Q=t.stateNode,C=t.alternate,t.memoizedState!==null?(P&&C!==null&&C.memoizedState===null&&a$(C),Q._visibility&Dn?yl(e,t,a,l,n):Sd(e,t,a,l,n)):(P&&C!==null&&C.memoizedState!==null&&a$(t),Q._visibility&Dn?yl(e,t,a,l,n):(Q._visibility|=Dn,_0(e,t,a,l,(t.subtreeFlags&10256)!==0||t.actualDuration!==0&&(t.alternate===null||t.alternate.child!==t.child),n),(t.mode&Xe)===Ee||aa||(e=t.actualStartTime,0<=e&&0.05<n-e&&uc(t,e,n),0<=Ae&&0<=Le&&0.05<Le-Ae&&uc(t,Ae,Le)))),F&2048&&Z1(C,t);break;case 24:yl(e,t,a,l,n),F&2048&&k1(t.alternate,t);break;case 30:P&&(F=t.alternate,F!==null&&(Co(F.child,!0),Co(t.child,!0))),yl(e,t,a,l,n);break;default:yl(e,t,a,l,n)}if((t.mode&Xe)!==Ee){if(e=!aa&&t.alternate===null&&t.return!==null&&t.return.alternate!==null)a=t.actualStartTime,0<=a&&0.05<n-a&&ho(t,a,n,"Mount");0<=Ae&&0<=Le&&((Mt||0.05<Tt)&&bo(t,Ae,Le,Tt,Ct),e&&0.05<Le-Ae&&ho(t,Ae,Le,"Mount"))}Dl(r),Ao(d),Ct=s,Mt=p,lr=h}function _0(e,t,a,l,n,r){n=n&&((t.subtreeFlags&10256)!==0||t.actualDuration!==0&&(t.alternate===null||t.alternate.child!==t.child));for(t=t.child;t!==null;){var d=t.sibling;oH(e,t,a,l,n,d!==null?d.actualStartTime:r),t=d}}function oH(e,t,a,l,n,r){var d=ul(),s=Bo(),p=Ho(),h=Po(),P=lr;n&&(t.mode&Xe)!==Ee&&0<t.actualStartTime&&(t.flags&1)!==0&&Dc(t,t.actualStartTime,r,aa,a);var F=t.flags;switch(t.tag){case 0:case 11:case 15:_0(e,t,a,l,n,r),yA(t,ma);break;case 23:break;case 22:var C=t.stateNode;t.memoizedState!==null?C._visibility&Dn?_0(e,t,a,l,n,r):Sd(e,t,a,l,r):(C._visibility|=Dn,_0(e,t,a,l,n,r)),n&&F&2048&&Z1(t.alternate,t);break;case 24:_0(e,t,a,l,n,r),n&&F&2048&&k1(t.alternate,t);break;default:_0(e,t,a,l,n,r)}(t.mode&Xe)!==Ee&&0<=Ae&&0<=Le&&(Mt||0.05<Tt)&&bo(t,Ae,Le,Tt,Ct),Dl(d),Ao(s),Ct=p,Mt=h,lr=P}function Sd(e,t,a,l,n){if(t.subtreeFlags&10256||t.actualDuration!==0&&(t.alternate===null||t.alternate.child!==t.child))for(var r=t.child;r!==null;){t=r.sibling;var d=e,s=a,p=l,h=t!==null?t.actualStartTime:n,P=lr;(r.mode&Xe)!==Ee&&0<r.actualStartTime&&(r.flags&1)!==0&&Dc(r,r.actualStartTime,h,aa,s);var F=r.flags;switch(r.tag){case 22:Sd(d,r,s,p,h),F&2048&&Z1(r.alternate,r);break;case 24:Sd(d,r,s,p,h),F&2048&&k1(r.alternate,r);break;default:Sd(d,r,s,p,h)}lr=P,r=t}}function Or(e,t,a){if(e.subtreeFlags&r0)for(e=e.child;e!==null;)nH(e,t,a),e=e.sibling}function nH(e,t,a){switch(e.tag){case 26:Or(e,t,a),e.flags&r0&&(e.memoizedState!==null?AF(a,oo,e.memoizedState,e.memoizedProps):(e=e.stateNode,(t&335544128)===t&&EP(a,e)));break;case 5:Or(e,t,a),e.flags&r0&&(e=e.stateNode,(t&335544128)===t&&EP(a,e));break;case 3:case 4:var l=oo;oo=vd(e.stateNode.containerInfo),Or(e,t,a),oo=l;break;case 22:e.memoizedState===null&&(l=e.alternate,l!==null&&l.memoizedState!==null?(l=r0,r0=16777216,Or(e,t,a),r0=l):Or(e,t,a));break;case 30:if((e.flags&r0)!==0&&(l=e.memoizedProps.name,l!=null&&l!=="auto")){var n=e.stateNode;n.paired=null,Pl===null&&(Pl=new Map),Pl.set(l,n)}Or(e,t,a);break;default:Or(e,t,a)}}function rH(e){var t=e.alternate;if(t!==null&&(e=t.child,e!==null)){t.child=null;do t=e.sibling,e.sibling=null,e=t;while(e!==null)}}function Qd(e){var t=e.deletions;if((e.flags&16)!==0){if(t!==null)for(var a=0;a<t.length;a++){var l=t[a],n=ul();ua=l,sH(l,e),(l.mode&Xe)!==Ee&&0<=Ae&&0<=Le&&0.05<Le-Ae&&ho(l,Ae,Le,"Unmount"),Dl(n)}rH(e)}if(e.subtreeFlags&10256)for(e=e.child;e!==null;)iH(e),e=e.sibling}function iH(e){var t=ul(),a=Bo(),l=Ho(),n=Po();switch(e.tag){case 0:case 11:case 15:Qd(e),e.flags&2048&&M1(e,e.return,ma|Nl);break;case 3:var r=rn();Qd(e),e.stateNode.passiveEffectDuration+=mc(r);break;case 12:r=rn(),Qd(e),e.stateNode.passiveEffectDuration+=Bd(r);break;case 22:r=e.stateNode,e.memoizedState!==null&&r._visibility&Dn&&(e.return===null||e.return.tag!==13)?(r._visibility&=~Dn,n$(e),(e.mode&Xe)!==Ee&&0<=Ae&&0<=Le&&0.05<Le-Ae&&ho(e,Ae,Le,"Disconnect")):Qd(e);break;default:Qd(e)}(e.mode&Xe)!==Ee&&0<=Ae&&0<=Le&&(Mt||0.05<Tt)&&bo(e,Ae,Le,Tt,Ct),Dl(t),Ao(a),Mt=n,Ct=l}function n$(e){var t=e.deletions;if((e.flags&16)!==0){if(t!==null)for(var a=0;a<t.length;a++){var l=t[a],n=ul();ua=l,sH(l,e),(l.mode&Xe)!==Ee&&0<=Ae&&0<=Le&&0.05<Le-Ae&&ho(l,Ae,Le,"Unmount"),Dl(n)}rH(e)}for(e=e.child;e!==null;)dH(e),e=e.sibling}function dH(e){var t=ul(),a=Bo(),l=Ho(),n=Po();switch(e.tag){case 0:case 11:case 15:M1(e,e.return,ma),n$(e);break;case 22:var r=e.stateNode;r._visibility&Dn&&(r._visibility&=~Dn,n$(e));break;default:n$(e)}(e.mode&Xe)!==Ee&&0<=Ae&&0<=Le&&(Mt||0.05<Tt)&&bo(e,Ae,Le,Tt,Ct),Dl(t),Ao(a),Mt=n,Ct=l}function sH(e,t){for(;ua!==null;){var a=ua,l=a,n=t,r=ul(),d=Bo(),s=Ho(),p=Po();switch(l.tag){case 0:case 11:case 15:M1(l,n,ma);break;case 23:case 22:l.memoizedState!==null&&l.memoizedState.cachePool!==null&&(n=l.memoizedState.cachePool.pool,n!=null&&vr(n));break;case 24:fd(l.memoizedState.cache)}if((l.mode&Xe)!==Ee&&0<=Ae&&0<=Le&&(Mt||0.05<Tt)&&bo(l,Ae,Le,Tt,Ct),Dl(r),Ao(d),Mt=p,Ct=s,l=a.child,l!==null)l.return=a,ua=l;else e:for(a=e;ua!==null;){if(l=ua,r=l.sibling,d=l.return,jA(l),l===a){ua=null;break e}if(r!==null){r.return=d,ua=r;break e}ua=d}}}function s4(){nR.forEach(function(e){return e()})}function cH(){var e=typeof IS_REACT_ACT_ENVIRONMENT<"u"?IS_REACT_ACT_ENVIRONMENT:void 0;return e||v.actQueue===null||console.error("The current testing environment is not configured to support act(...)"),e}function hl(e){if((ke&la)!==Da&&ye!==0)return ye&-ye;var t=v.T;if(t!==null)return t._updatedFibers||(t._updatedFibers=new Set),t._updatedFibers.add(e),a0!==null&&uo()===Xa&&(a0=null),cp();return e=uo(),e===Xa&&(a0=null),e}function $H(){if(ka===0)if((ye&536870912)===0||Me){var e=L$;L$<<=1,(L$&3932160)===0&&(L$=262144),ka=e}else ka=536870912;return e=fa.current,e!==null&&(e.flags|=32),ka}function Z0(e,t){if(t!=null){var a=e.stateNode,l=a.ref;l===null&&(l=a.ref=lP(tn(e.memoizedProps,a))),Mi===null&&(Mi=[]),Mi.push(t.bind(null,l))}}function Xt(e,t,a){if(Ni&&console.error("useInsertionEffect must not schedule updates."),tb&&(pu=!0),e===ft&&(ct===d0||ct===s0)||e.cancelPendingCommit!==null)W0(e,0),Vn(e,ye,ka,!1);if(J(e,a),(ke&la)!==Da&&e===ft){if(yo)switch(t.tag){case 0:case 11:case 15:e=qe&&x(qe)||"Unknown",_L.has(e)||(_L.add(e),t=x(t)||"Unknown",console.error("Cannot update a component (`%s`) while rendering a different component (`%s`). To locate the bad setState() call inside `%s`, follow the stack trace as described in https://react.dev/link/setstate-in-render",t,e,e));break;case 1:VL||(console.error("Cannot update during an existing state transition (such as within `render`). Render methods should be a pure function of props and state."),VL=!0)}}else Qo&&Qe(e,t,a),I4(t),e===ft&&((ke&la)===Da&&(br|=a),Rt===pr&&Vn(e,ye,ka,!1)),Fo(e)}function uH(e,t,a){if((ke&(la|Ll))!==Da)throw Error("Should not already be working.");if(ye!==0&&qe!==null){var l=qe,n=Gt();switch(w2){case Ts:case d0:var r=ss;It&&((l=l._debugTask)?l.run(console.timeStamp.bind(console,"Suspended",r,n,Ka,void 0,"primary-light")):console.timeStamp("Suspended",r,n,Ka,void 0,"primary-light"));break;case s0:r=ss,It&&((l=l._debugTask)?l.run(console.timeStamp.bind(console,"Action",r,n,Ka,void 0,"primary-light")):console.timeStamp("Action",r,n,Ka,void 0,"primary-light"));break;default:It&&(l=n-ss,3>l||console.timeStamp("Blocked",ss,n,Ka,void 0,5>l?"primary-light":10>l?"primary":100>l?"primary-dark":"error"))}}r=(a=!a&&(t&127)===0&&(t&e.expiredLanes)===0||Be(e,t))?$4(e,t):ep(e,t,!0);var d=a;do{if(r===Ln){gi&&!a&&Vn(e,t,0,!1),t=ct,ss=wt(),w2=t;break}else{if(l=Gt(),n=e.current.alternate,d&&!c4(n)){Ha(t),n=ca,r=l,!It||r<=n||(qt?qt.run(console.timeStamp.bind(console,"Teared Render",n,r,ze,we,"error")):console.timeStamp("Teared Render",n,r,ze,we,"error")),zr(t,l),r=ep(e,t,!1),d=!1;continue}if(r===i0){if(d=t,e.errorRecoveryDisabledLanes&d)var s=0;else s=e.pendingLanes&-536870913,s=s!==0?s:s&536870912?536870912:0;if(s!==0){Ha(t),TD(ca,l,t,qt),zr(t,l),t=s;e:{l=e,r=d,d=ys;var p=l.current.memoizedState.isDehydrated;if(p&&(W0(l,s).flags|=256),s=ep(l,s,!1),s!==i0&&s!==Fs){if(jh&&!p){l.errorRecoveryDisabledLanes|=r,br|=r,r=pr;break e}l=Ga,Ga=d,l!==null&&(Ga===null?Ga=l:Ga.push.apply(Ga,l))}r=s}if(d=!1,r!==i0)continue;else l=Gt()}}if(r===Cs){Ha(t),TD(ca,l,t,qt),zr(t,l),W0(e,0),Vn(e,t,0,!0);break}e:{switch(a=e,r){case Ln:case Cs:throw Error("Root did not complete. This is a bug in React.");case pr:if((t&4194048)!==t&&(t&62914560)!==t)break;case Fs:Ha(t),Wf(ca,l,t,qt),zr(t,l),n=t,(n&127)!==0?N$=l:(n&4194048)!==0&&(v$=l),Vn(a,t,ka,!In);break e;case i0:Ga=null;break;case au:case NL:break;default:throw Error("Unknown root exit status.")}if(v.actQueue!==null)tp(a,n,t,Ga,Ss,ru,ka,br,c0,In,r,null,null,ca,l);else{if((t&62914560)===t&&(d=iu+GL-Gt(),10<d)){if(Vn(a,t,ka,!In),V(a,0,!0)!==0)break e;Wa=t,a.timeoutHandle=ub(DH.bind(null,a,n,Ga,Ss,ru,t,ka,br,c0,In,r,"Throttled",ca,l),d);break e}DH(a,n,Ga,Ss,ru,t,ka,br,c0,In,r,null,ca,l)}}}break}while(1);Fo(e)}function DH(e,t,a,l,n,r,d,s,p,h,P,F,C,Q){e.timeoutHandle=b0;var G=t.subtreeFlags,ae=(r&335544064)===r,pe=null;if(ae||G&8192||(G&16785408)===16785408){if(pe={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:po},Pl=null,nH(t,r,pe),ae&&(G=pe,ae=e.containerInfo,ae=(ae.nodeType===9?ae:ae.ownerDocument).__reactViewTransition,ae!=null&&(G.count++,G.waitingForViewTransition=!0,G=wd.bind(G),ae.finished.then(G,G))),G=(r&62914560)===r?iu-Gt():(r&4194048)===r?YL-Gt():0,G=HF(pe,G),G!==null){Wa=r,e.cancelPendingCommit=G(tp.bind(null,e,t,r,a,l,n,d,s,p,h,P,pe,pe.waitingForViewTransition?"Waiting for the previous Animation":0<pe.count?0<pe.imgCount?"Suspended on CSS and Images":"Suspended on CSS":pe.imgCount===1?"Suspended on an Image":0<pe.imgCount?"Suspended on Images":null,C,Q)),Vn(e,r,d,!h);return}}tp(e,t,r,a,l,n,d,s,p,h,P,pe,F,C,Q)}function c4(e){for(var t=e;;){var a=t.tag;if((a===0||a===11||a===15)&&t.flags&16384&&(a=t.updateQueue,a!==null&&(a=a.stores,a!==null)))for(var l=0;l<a.length;l++){var n=a[l],r=n.getSnapshot;n=n.value;try{if(!Na(r(),n))return!1}catch(d){return!1}}if(a=t.child,t.subtreeFlags&16384&&a!==null)a.return=t,t=a;else{if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function Vn(e,t,a,l){t=Ve(e,t),t&=~nu,t&=~br,e.suspendedLanes|=t,e.pingedLanes&=~t,l&&(e.warmLanes|=t),l=e.expirationTimes;for(var n=t;0<n;){var r=31-ga(n),d=1<<r;l[r]=-1,n&=~d}a!==0&&j(e,a,t)}function k0(){return(ke&(la|Ll))===Da?(gd(0,!1),!1):!0}function W1(){if(qe!==null){if(ct===Za)var e=qe.return;else e=qe,Pc(),e1(e),Fi=null,Bs=0,e=qe;for(;e!==null;)TA(e.alternate,e),e=e.return;qe=null}}function zr(e,t){(e&127)!==0&&(ir=t),(e&4194048)!==0&&(to=t),(e&62914560)!==0&&(Eh=t),(e&2080374784)!==0&&(mh=t)}function W0(e,t){It&&(console.timeStamp("Blocking Track",0.003,0.003,"Blocking",we,"primary-light"),console.timeStamp("Transition Track",0.003,0.003,"Transition",we,"primary-light"),console.timeStamp("Suspense Track",0.003,0.003,"Suspense",we,"primary-light"),console.timeStamp("Idle Track",0.003,0.003,"Idle",we,"primary-light"));var a=ca;if(ca=wt(),ye!==0&&0<a){if(Ha(ye),Rt===au||Rt===pr)Wf(a,ca,t,qt);else{var l=ca,n=qt;if(It&&!(l<=a)){var r=(t&738197653)===t?"tertiary-dark":"primary-dark",d=(t&536870912)===t?"Prewarm":(t&201326741)===t?"Interrupted Hydration":"Interrupted Render";n?n.run(console.timeStamp.bind(console,d,a,l,ze,we,r)):console.timeStamp(d,a,l,ze,we,r)}}zr(ye,ca)}if(a=qt,qt=null,(t&127)!==0){qt=rs,n=0<=Xo&&Xo<ir?ir:Xo,l=0<=Zr&&Zr<ir?ir:Zr,r=0<=l?l:0<=n?n:ca,0<=N$?(Ha(2),eB(N$,r,t,a)):(Wr&127)!==0&&(Ha(2),Mn(ir,r,ja)),a=n;var s=l,p=is,h=0<Ei,P=dr===ns,F=dr===q$;if(n=ca,l=rs,r=Ph,d=Lh,It){if(ze="Blocking",0<a?a>n&&(a=n):a=n,0<s?s>a&&(s=a):s=a,p!==null&&a>s){var C=h?"secondary-light":"warning";l?l.run(console.timeStamp.bind(console,h?"Consecutive":"Event: "+p,s,a,ze,we,C)):console.timeStamp(h?"Consecutive":"Event: "+p,s,a,ze,we,C)}n>a&&(s=P?"error":(t&738197653)===t?"tertiary-light":"primary-light",P=F?"Promise Resolved":P?"Cascading Update":5<n-a?"Update Blocked":"Update",F=[],d!=null&&F.push(["Component name",d]),r!=null&&F.push(["Method name",r]),a={start:a,end:n,detail:{devtools:{properties:F,track:ze,trackGroup:we,color:s}}},l?l.run(performance.measure.bind(performance,P,a)):performance.measure(P,a),performance.clearMeasures(P))}Xo=-1.1,dr=0,Lh=Ph=null,N$=-1.1,Ei=Zr,Zr=-1.1,ir=wt()}return(t&4194048)!==0&&(qt=ds,n=0<=An&&An<to?to:An,a=0<=ql&&ql<to?to:ql,l=0<=sr&&sr<to?to:sr,r=0<=l?l:0<=a?a:ca,0<=v$?(Ha(256),eB(v$,r,t,qt)):(Wr&4194048)!==0&&(Ha(256),Mn(to,r,ja)),F=l,s=kr,p=0<cr,h=Ih===q$,r=ca,l=ds,d=Y2,P=G2,It&&(ze="Transition",0<a?a>r&&(a=r):a=r,0<n?n>a&&(n=a):n=a,0<F?F>n&&(F=n):F=n,n>F&&s!==null&&(C=p?"secondary-light":"warning",l?l.run(console.timeStamp.bind(console,p?"Consecutive":"Event: "+s,F,n,ze,we,C)):console.timeStamp(p?"Consecutive":"Event: "+s,F,n,ze,we,C)),a>n&&(l?l.run(console.timeStamp.bind(console,"Action",n,a,ze,we,"primary-dark")):console.timeStamp("Action",n,a,ze,we,"primary-dark")),r>a&&(n=h?"Promise Resolved":5<r-a?"Update Blocked":"Update",F=[],P!=null&&F.push(["Component name",P]),d!=null&&F.push(["Method name",d]),a={start:a,end:r,detail:{devtools:{properties:F,track:ze,trackGroup:we,color:"primary-light"}}},l?l.run(performance.measure.bind(performance,n,a)):performance.measure(n,a),performance.clearMeasures(n))),ql=An=-1.1,Ih=0,v$=-1.1,cr=sr,sr=-1.1,to=wt()),(t&62914560)!==0&&(Wr&62914560)!==0&&(Ha(4194304),Mn(Eh,ca,ja)),(t&2080374784)!==0&&(Wr&2080374784)!==0&&(Ha(268435456),Mn(mh,ca,ja)),a=e.timeoutHandle,a!==b0&&(e.timeoutHandle=b0,BR(a)),a=e.cancelPendingCommit,a!==null&&(e.cancelPendingCommit=null,a()),Wa=0,W1(),ft=e,qe=a=ln(e.current,null),ye=t,ct=Za,Il=null,In=!1,gi=Be(e,t),jh=!1,Rt=Ln,c0=ka=nu=br=hr=0,Ga=ys=null,ru=!1,Go=Ve(e,t),pc(),e=x2(),1000<e-J2&&(v.recentlyCreatedOwnerStacks=0,J2=e),ao.discardPendingWarnings(),a}function pH(e,t){Fe=null,v.H=_$,v.getCurrentStack=null,yo=!1,Bl=null,t===Ci||t===U$?(t=IB(),ct=Ts):t===Rh?(t=IB(),ct=vL):ct=t===vh?Kh:t!==null&&typeof t==="object"&&typeof t.then==="function"?Rs:lu,Il=t;var a=qe;a===null?(Rt=Cs,Kc(e,$l(t,e.current))):a.mode&Xe&&vD(a)}function hH(){var e=fa.current;return e===null?!0:(ye&4194048)===ye?Ea===null?!0:!1:(ye&62914560)===ye||(ye&536870912)!==0?e===Ea:!1}function bH(){var e=v.H;return v.H=_$,e===null?_$:e}function fH(){var e=v.A;return v.A=oR,e}function r$(e){qt===null&&(qt=e._debugTask==null?null:e._debugTask)}function i$(){Rt=pr,In||(ye&4194048)!==ye&&fa.current!==null||(gi=!0),(hr&134217727)===0&&(br&134217727)===0||ft===null||Vn(ft,ye,ka,!1)}function ep(e,t,a){var l=ke;ke|=la;var n=bH(),r=fH();if(ft!==e||ye!==t){if(Qo){var d=e.memoizedUpdaters;0<d.size&&(xd(e,ye),d.clear()),et(e,t)}Ss=null,W0(e,t)}t=!1,d=Rt;e:do try{if(ct!==Za&&qe!==null){var s=qe,p=Il;switch(ct){case Kh:W1(),d=Fs;break e;case Ts:case d0:case s0:case Rs:fa.current===null&&(t=!0);var h=ct;if(ct=Za,Il=null,ei(e,s,p,h),a&&gi){d=Ln;break e}break;default:h=ct,ct=Za,Il=null,ei(e,s,p,h)}}BH(),d=Rt;break}catch(P){pH(e,P)}while(1);return t&&e.shellSuspendCounter++,Pc(),ke=l,v.H=n,v.A=r,qe===null&&(ft=null,ye=0,pc()),d}function BH(){for(;qe!==null;)AH(qe)}function $4(e,t){var a=ke;ke|=la;var l=bH(),n=fH();if(ft!==e||ye!==t){if(Qo){var r=e.memoizedUpdaters;0<r.size&&(xd(e,ye),r.clear()),et(e,t)}Ss=null,du=Gt()+wL,W0(e,t)}else gi=Be(e,t);e:do try{if(ct!==Za&&qe!==null)t:switch(t=qe,r=Il,ct){case lu:ct=Za,Il=null,ei(e,t,r,lu);break;case d0:case s0:if(PB(r)){ct=Za,Il=null,HH(t);break}t=function(){ct!==d0&&ct!==s0||ft!==e||(ct=ou),Fo(e)},r.then(t,t);break e;case Ts:ct=ou;break e;case vL:ct=zh;break e;case ou:PB(r)?(ct=Za,Il=null,HH(t)):(ct=Za,Il=null,ei(e,t,r,ou));break;case zh:var d=null;switch(qe.tag){case 26:d=qe.memoizedState;case 5:case 27:var s=qe;if(d?LP(d):s.stateNode.complete){ct=Za,Il=null;var p=s.sibling;if(p!==null)qe=p;else{var h=s.return;h!==null?(qe=h,d$(h)):qe=null}break t}break;default:console.error("Unexpected type of fiber triggered a suspensey commit. This is a bug in React.")}ct=Za,Il=null,ei(e,t,r,zh);break;case Rs:ct=Za,Il=null,ei(e,t,r,Rs);break;case Kh:W1(),Rt=Fs;break e;default:throw Error("Unexpected SuspendedReason. This is a bug in React.")}v.actQueue!==null?BH():u4();break}catch(P){pH(e,P)}while(1);if(Pc(),v.H=l,v.A=n,ke=a,qe!==null)return Ln;return ft=null,ye=0,pc(),Rt}function u4(){for(;qe!==null&&!XF();)AH(qe)}function AH(e){var t=e.alternate;(e.mode&Xe)!==Ee?(ND(e),t=te(e,x1,t,e,Go),vD(e)):t=te(e,x1,t,e,Go),e.memoizedProps=e.pendingProps,t===null?d$(e):qe=t}function HH(e){var t=te(e,D4,e);e.memoizedProps=e.pendingProps,t===null?d$(e):qe=t}function D4(e){var t=e.alternate,a=(e.mode&Xe)!==Ee;switch(a&&ND(e),e.tag){case 15:case 0:t=HA(t,e,e.pendingProps,e.type,void 0,ye);break;case 11:t=HA(t,e,e.pendingProps,e.type.render,e.ref,ye);break;case 5:e1(e);var l=e;l===sa&&(Me?(Hc(l),l.tag===5&&l.stateNode!=null&&(Ht=l.stateNode)):(Hc(l),Me=!0));default:TA(t,e),e=qe=iB(e,Go),t=x1(t,e,Go)}return a&&vD(e),t}function ei(e,t,a,l){Pc(),e1(t),Fi=null,Bs=0;var n=t.return;try{if(_C(e,n,t,a,ye)){Rt=Cs,Kc(e,$l(a,e.current)),qe=null;return}}catch(r){if(n!==null)throw qe=n,r;Rt=Cs,Kc(e,$l(a,e.current)),qe=null;return}if(t.flags&32768){if(Me||l===lu)e=!0;else if(gi||(ye&536870912)!==0)e=!1;else if(In=e=!0,l===d0||l===s0||l===Ts||l===Rs)l=fa.current,l!==null&&l.tag===13&&(l.flags|=16384);PH(t,e)}else d$(t)}function d$(e){var t=e;do{if((t.flags&32768)!==0){PH(t,In);return}var a=t.alternate;if(e=t.return,ND(t),a=te(t,e4,a,t,Go),(t.mode&Xe)!==Ee&&bB(t),a!==null){qe=a;return}if(t=t.sibling,t!==null){qe=t;return}qe=t=e}while(t!==null);Rt===Ln&&(Rt=NL)}function PH(e,t){do{var a=t4(e.alternate,e);if(a!==null){a.flags&=32767,qe=a;return}if((e.mode&Xe)!==Ee){bB(e),a=e.actualDuration;for(var l=e.child;l!==null;)a+=l.actualDuration,l=l.sibling;e.actualDuration=a}if(a=e.return,a!==null&&(a.flags|=32768,a.subtreeFlags=0,a.deletions=null),!t&&(e=e.sibling,e!==null)){qe=e;return}qe=e=a}while(e!==null);Rt=Fs,qe=null}function tp(e,t,a,l,n,r,d,s,p,h,P,F,C,Q,G){e.cancelPendingCommit=null;do Jd();while(yt!==wo);if(ao.flushLegacyContextWarning(),ao.flushPendingUnsafeLifecycleWarnings(),(ke&(la|Ll))!==Da)throw Error("Should not already be working.");if(Ha(a),P===i0)TD(Q,G,a,qt);else if(l!==null){if(h=t!==null&&t.alternate!==null&&t.alternate.memoizedState.isDehydrated&&(t.flags&256)!==0,r=qt,It&&!(G<=Q)){P=[];for(var ae=0;ae<l.length;ae++){var pe=l[ae].value;P.push(["Recoverable Error",typeof pe==="object"&&pe!==null&&typeof pe.message==="string"?String(pe.message):String(pe)])}Q={start:Q,end:G,detail:{devtools:{color:"primary-dark",track:ze,trackGroup:we,tooltipText:h?"Hydration Failed":"Recovered after Error",properties:P}}},r?r.run(performance.measure.bind(performance,"Recovered",Q)):performance.measure("Recovered",Q),performance.clearMeasures("Recovered")}}else r=qt,!It||G<=Q||(h=(a&738197653)===a?"tertiary-dark":"primary-dark",P=(a&536870912)===a?"Prepared":(a&201326741)===a?"Hydrated":"Render",r?r.run(console.timeStamp.bind(console,P,Q,G,ze,we,h)):console.timeStamp(P,Q,G,ze,we,h));if(t!==null){if(a===0&&console.error("finishedLanes should not be empty during a commit. This is a bug in React."),t===e.current)throw Error("Cannot commit the same tree as before. This error is likely caused by a bug in React. Please file an issue.");e===ft&&(qe=ft=null,ye=0),$0=t,no=e,Wa=a,Wh=n,KL=l,$u=G,uu=C,El=su,eb=null,p4(e,t,a,d,s,p,F,C,G)}}function p4(e,t,a,l,n,r,d,s,p){var h=t.lanes|t.childLanes;if(kh=h,h|=bh,K(e,a,h,l,n,r),Mi=null,(a&335544064)===a?(qi=NC(e),l=10262):(qi=null,l=10256),t.actualDuration!==0||(t.subtreeFlags&l)!==0||(t.flags&l)!==0?(e.callbackNode=null,e.callbackPriority=0,L4(di,function(){return qs=window.event,El===su&&(El=Vh),np(),null})):(e.callbackNode=null,e.callbackPriority=0),Bn=null,fn=wt(),s!==null&&MC(p,fn,s,qt),k$=!1,s=(t.flags&13878)!==0,(t.subtreeFlags&13878)!==0||s){s=v.T,v.T=null,p=it.p,it.p=Xa,l=ke,ke|=Ll;try{i4(e,t,a)}finally{ke=l,it.p=p,v.T=s}}yt=OL,k$?(Wr|=a,ja=null,Xi=Z4(d,e.containerInfo,qi,ap,lp,B4,op,np,h4,b4,f4.bind(null,a))):(ap(),lp(),op())}function h4(e){if(yt!==wo){var t=no.onRecoverableError;t(e,LH(null))}}function b4(e){eo=wt(),aB(uu===null?$u:fn,eo,Bn,El===Qs,qt),uu=eb=e}function f4(e){if((Wr&e)!==0){var t=ja;Wr&=~e,ja=null,(e&4194048)!==0&&(ye&4194048)===0&&(Wa&4194048)===0&&(Ha(256),Mn(to,Gt(),t)),(e&62914560)!==0&&(ye&62914560)===0&&(Wa&62914560)===0&&(Ha(4194304),Mn(Eh,Gt(),t)),(e&2080374784)!==0&&(ye&2080374784)===0&&(Wa&2080374784)===0&&(Ha(268435456),Mn(mh,Gt(),t))}}function B4(){yt===_h&&(yt=wo,eH($0,no),yt=Zh)}function ap(){if(yt===OL){yt=wo;var e=no,t=$0,a=Wa,l=(t.flags&13878)!==0;if((t.subtreeFlags&13878)!==0||l){l=v.T,v.T=null;var n=it.p;it.p=Xa;var r=ke;ke|=Ll;try{Ji=a,xi=e,Es=tu=!1,Cc(),kA(t,e,a),xi=Ji=null,a=cb;var d=Vf(e.containerInfo),s=a.focusedElem,p=a.selectionRange;if(d!==s&&s&&s.ownerDocument&&jf(s.ownerDocument.documentElement,s)){if(p!==null&&mD(s)){var{start:h,end:P}=p;if(P===void 0&&(P=h),"selectionStart"in s)s.selectionStart=h,s.selectionEnd=Math.min(P,s.value.length);else{var F=s.ownerDocument||document,C=F&&F.defaultView||window;if(C.getSelection){var Q=C.getSelection(),G=s.textContent.length,ae=Math.min(p.start,G),pe=p.end===void 0?ae:Math.min(p.end,G);!Q.extend&&ae>pe&&(d=pe,pe=ae,ae=d);var xe=Kf(s,ae),E=Kf(s,pe);if(xe&&E&&(Q.rangeCount!==1||Q.anchorNode!==xe.node||Q.anchorOffset!==xe.offset||Q.focusNode!==E.node||Q.focusOffset!==E.offset)){var m=F.createRange();m.setStart(xe.node,xe.offset),Q.removeAllRanges(),ae>pe?(Q.addRange(m),Q.extend(E.node,E.offset)):(m.setEnd(E.node,E.offset),Q.addRange(m))}}}}F=[];for(Q=s;Q=Q.parentNode;)Q.nodeType===1&&F.push({element:Q,left:Q.scrollLeft,top:Q.scrollTop});typeof s.focus==="function"&&s.focus();for(s=0;s<F.length;s++){var T=F[s];T.element.scrollLeft=T.left,T.element.scrollTop=T.top}}zi=!!sb,cb=sb=null}finally{ke=r,it.p=n,v.T=l}}e.current=t,yt=zL}}function lp(){if(yt===zL){yt=wo;var e=eb;if(e!==null){fn=wt();var t=eo,a=fn;!It||a<=t||(ja?ja.run(console.timeStamp.bind(console,e,t,a,ze,we,"secondary-light")):console.timeStamp(e,t,a,ze,we,"secondary-light"))}e=no,t=$0,a=Wa;var l=(t.flags&8772)!==0;if((t.subtreeFlags&8772)!==0||l){l=v.T,v.T=null;var n=it.p;it.p=Xa;var r=ke;ke|=Ll;try{Ji=a,xi=e,Cc(),zA(e,t.alternate,t),xi=Ji=null}finally{ke=r,it.p=n,v.T=l}}e=$u,t=uu,eo=wt(),aB(t===null?e:fn,eo,Bn,El===Qs,qt),yt=_h}}function op(){if(yt===Zh||yt===_h){if(yt===Zh){var e=eo;eo=wt();var t=eo,a=El===Qs;!It||t<=e||(ja?ja.run(console.timeStamp.bind(console,a?"Interrupted View Transition":"Starting Animation",e,t,ze,we,a?"error":"secondary-light")):console.timeStamp(a?"Interrupted View Transition":"Starting Animation",e,t,ze,we,a?" error":"secondary-light")),El!==Qs&&(El=UL)}yt=wo,e=Xi,Xi=null,MF(),t=no;var l=$0;a=Wa;var n=KL,r=(a&335544064)===a?10262:10256;(r=l.actualDuration!==0||(l.subtreeFlags&r)!==0||(l.flags&r)!==0)?yt=cu:(yt=wo,$0=no=null,IH(t,t.pendingLanes),u0=0,xs=null);var d=t.pendingLanes;if(d===0&&(fr=null),r||FH(t),d=Fl(a),l=l.stateNode,La&&typeof La.onCommitFiberRoot==="function")try{var s=(l.current.flags&128)===128;switch(d){case Xa:var p=Vp;break;case kl:p=_p;break;case Jo:p=di;break;case E$:p=Zp;break;default:p=di}La.onCommitFiberRoot(si,l,p,s)}catch(C){So||(So=!0,console.error("React instrumentation encountered an error: %o",C))}if(Qo&&t.memoizedUpdaters.clear(),s4(),n!==null){s=v.T,p=it.p,it.p=Xa,v.T=null;try{var h=t.onRecoverableError;for(l=0;l<n.length;l++){var P=n[l],F=LH(P.stack);te(P.source,h,P.value,F)}}finally{v.T=s,it.p=p}}if(h=Mi,P=qi,qi=null,h!==null&&(Mi=null,P===null&&(P=[]),e!==null))for(F=0;F<h.length;F++)n=(0,h[F])(P),n!==void 0&&e.finished.finally(n);(Wa&3)!==0&&Jd(),Fo(t),d=t.pendingLanes,(a&261930)!==0&&(d&42)!==0?(G$=!0,t===Du?Js++:(Js=0,Du=t)):(Js=0,Du=null),r||zr(a,eo),gd(0,!1)}}function LH(e){return e={componentStack:e},Object.defineProperty(e,"digest",{get:function(){console.error('You are accessing "digest" from the errorInfo object passed to onRecoverableError. This property is no longer provided as part of errorInfo but can be accessed as a property of the Error instance itself.')}}),e}function IH(e,t){(e.pooledCacheLanes&=t)===0&&(t=e.pooledCache,t!=null&&(e.pooledCache=null,fd(t)))}function Jd(){return Xi!==null&&(Xi.skipTransition(),jL||(jL=!0,console.warn("A flushSync update cancelled a View Transition because it was called while the View Transition was still preparing. To preserve the synchronous semantics, React had to skip the View Transition. If you can, try to avoid flushSync() in a scenario that's likely to interfere.")),Xi=null,El=Qs),ap(),lp(),op(),np()}function np(){if(yt!==cu)return!1;var e=no,t=kh;kh=0;var a=Fl(Wa),l=Jo===0||Jo>a?Jo:a;a=v.T;var n=it.p;try{it.p=l,v.T=null;var r=Wh;Wh=null,l=no;var d=Wa;if(yt=wo,$0=no=null,Wa=0,(ke&(la|Ll))!==Da)throw Error("Cannot flush passive effects while already rendering.");Ha(d),tb=!0,pu=!1;var s=0;if(Bn=null,s=Gt(),El===UL)Mn(eo,s,ja);else{var p=eo,h=s,P=El===Vh;!It||h<=p||(qt?qt.run(console.timeStamp.bind(console,P?"Waiting for Paint":"Waiting",p,h,ze,we,"secondary-light")):console.timeStamp(P?"Waiting for Paint":"Waiting",p,h,ze,we,"secondary-light"))}p=ke,ke|=Ll;var F=l.current;Cc(),iH(F);var C=l.current;F=$u,Cc(),lH(l,C,d,r,F),FH(l),ke=p;var Q=Gt();if(C=s,F=qt,Bn!==null?tB(C,Q,Bn,!0,F):!It||Q<=C||(F?F.run(console.timeStamp.bind(console,"Remaining Effects",C,Q,ze,we,"secondary-dark")):console.timeStamp("Remaining Effects",C,Q,ze,we,"secondary-dark")),zr(d,Q),gd(0,!1),pu?l===xs?u0++:(u0=0,xs=l):u0=0,pu=tb=!1,La&&typeof La.onPostCommitFiberRoot==="function")try{La.onPostCommitFiberRoot(si,l)}catch(ae){So||(So=!0,console.error("React instrumentation encountered an error: %o",ae))}var G=l.current.stateNode;return G.effectDuration=0,G.passiveEffectDuration=0,!0}finally{it.p=n,v.T=a,IH(e,t)}}function EH(e,t,a){t=$l(a,t),fB(t),t=I1(e.stateNode,t,2),e=Un(e,t,2),e!==null&&(J(e,2),Fo(e))}function rt(e,t,a){if(Ni=!1,e.tag===3)EH(e,e,a);else{for(;t!==null;){if(t.tag===3){EH(t,e,a);return}if(t.tag===1){var l=t.stateNode;if(typeof t.type.getDerivedStateFromError==="function"||typeof l.componentDidCatch==="function"&&(fr===null||!fr.has(l))){e=$l(a,e),fB(e),a=E1(2),l=Un(t,a,2),l!==null&&(m1(a,l,t,e),J(l,2),Fo(l));return}}t=t.return}console.error(`Internal React error: Attempted to capture a commit phase error inside a detached tree. This indicates a bug in React. Potential causes include deleting the same fiber more than once, committing an already-finished tree, or an inconsistent return pointer.

Error message:

%s`,a)}}function rp(e,t,a){var l=e.pingCache;if(l===null){l=e.pingCache=new rR;var n=new Set;l.set(t,n)}else n=l.get(t),n===void 0&&(n=new Set,l.set(t,n));n.has(a)||(jh=!0,n.add(a),l=A4.bind(null,e,t,a),Qo&&xd(e,a),t.then(l,l))}function A4(e,t,a){var l=e.pingCache;l!==null&&l.delete(t),e.pingedLanes|=e.suspendedLanes&a,e.warmLanes&=~a,(a&127)!==0?0>Xo&&(ir=Xo=wt(),rs=M$("Promise Resolved"),dr=q$):(a&4194048)!==0&&0>ql&&(to=ql=wt(),ds=M$("Promise Resolved"),Ih=q$),cH()&&v.actQueue===null&&console.error(`A suspended resource finished loading inside a test, but the event was not wrapped in act(...).

When testing, code that resolves suspended data should be wrapped into act(...):

act(() => {
  /* finish loading suspended data */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act`),ft===e&&(ye&a)===a&&(Rt===pr||Rt===au&&(ye&62914560)===ye&&Gt()-iu<GL?(ke&la)===Da?W0(e,0):nu|=a:nu|=a,c0===ye&&(c0=0)),Fo(e)}function mH(e,t){t===0&&(t=gt()),e=Pa(e,t),e!==null&&(J(e,t),Fo(e))}function H4(e){var t=e.memoizedState,a=0;t!==null&&(a=t.retryLane),mH(e,a)}function P4(e,t){var a=0;switch(e.tag){case 31:case 13:var{stateNode:l,memoizedState:n}=e;n!==null&&(a=n.retryLane);break;case 19:l=e.stateNode;break;case 22:l=e.stateNode._retryCache;break;default:throw Error("Pinged unknown suspense boundary type. This is probably a bug in React.")}l!==null&&l.delete(t),mH(e,a)}function ip(e,t,a){if((t.subtreeFlags&134225920)!==0)for(t=t.child;t!==null;){var l=e,n=t,r=n.type===f$;r=a||r,n.tag!==22?n.flags&134217728?r&&te(n,CH,l,n):ip(l,n,r):n.memoizedState===null&&(r&&n.flags&134225920?te(n,CH,l,n):n.subtreeFlags&134217728&&te(n,ip,l,n,r)),t=t.sibling}}function CH(e,t){ut(!0);try{tH(t,Is),dH(t),aH(e,t.alternate,t,Is),oH(e,t,0,null,!1,0)}finally{ut(!1)}}function FH(e){var t=!0;e.current.mode&(Ia|Wl)||(t=!1),ip(e,e.current,t)}function TH(e){if((ke&la)===Da){var t=e.tag;if(t===3||t===1||t===0||t===11||t===14||t===15){if(t=x(e)||"ReactComponent",hu!==null){if(hu.has(t))return;hu.add(t)}else hu=new Set([t]);te(e,function(){console.error("Can't perform a React state update on a component that hasn't mounted yet. This indicates that you have a side-effect in your render function that asynchronously tries to update the component. Move this work to useEffect instead.")})}}}function xd(e,t){Qo&&e.memoizedUpdaters.forEach(function(a){Qe(e,a,t)})}function L4(e,t){var a=v.actQueue;return a!==null?(a.push(t),sR):jp(e,t)}function I4(e){cH()&&v.actQueue===null&&te(e,function(){console.error(`An update to %s inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act`,x(e))})}function Fo(e){e!==Yi&&e.next===null&&(Yi===null?vi=Yi=e:Yi=Yi.next=e),bu=!0,v.actQueue!==null?lb||(lb=!0,QH()):ab||(ab=!0,QH())}function gd(e,t){if(!ob&&bu){ob=!0;do{var a=!1;for(var l=vi;l!==null;){if(!t)if(e!==0){var n=l.pendingLanes;if(n===0)var r=0;else{var d=l.suspendedLanes,s=l.pingedLanes;r=(1<<31-ga(42|e)+1)-1,r&=n&~(d&~s),r=r&201326741?r&201326741|1:r?r|2:0}r!==0&&(a=!0,SH(l,r))}else r=ye,r=V(l,l===ft?r:0,l.cancelPendingCommit!==null||l.timeoutHandle!==b0),(r&3)===0||Be(l,r)||(a=!0,SH(l,r));l=l.next}}while(a);ob=!1}}function E4(){qs=window.event,dp()}function dp(){bu=lb=ab=!1;var e=0;Br!==0&&Q4()&&(e=Br);for(var t=Gt(),a=null,l=vi;l!==null;){var n=l.next,r=RH(l,t);if(r===0)l.next=null,a===null?vi=n:a.next=n,n===null&&(Yi=a);else if(a=l,e!==0||(r&3)!==0)bu=!0;l=n}yt!==wo&&yt!==cu||gd(e,!1),Br!==0&&(Br=0)}function RH(e,t){for(var{suspendedLanes:a,pingedLanes:l,expirationTimes:n}=e,r=e.pendingLanes&-62914561;0<r;){var d=31-ga(r),s=1<<d,p=n[d];if(p===-1){if((s&a)===0||(s&l)!==0)n[d]=jt(s,t)}else p<=t&&(e.expiredLanes|=s);r&=~s}if(t=ft,a=ye,a=V(e,e===t?a:0,e.cancelPendingCommit!==null||e.timeoutHandle!==b0),l=e.callbackNode,a===0||e===t&&(ct===d0||ct===s0)||e.cancelPendingCommit!==null)return l!==null&&sp(l),e.callbackNode=null,e.callbackPriority=0;if((a&3)===0||Be(e,a)){if(t=a&-a,t!==e.callbackPriority||v.actQueue!==null&&l!==nb)sp(l);else return t;switch(Fl(a)){case Xa:case kl:a=_p;break;case Jo:a=di;break;case E$:a=Zp;break;default:a=di}return l=yH.bind(null,e),v.actQueue!==null?(v.actQueue.push(l),a=nb):a=jp(a,l),e.callbackPriority=t,e.callbackNode=a,t}return l!==null&&sp(l),e.callbackPriority=2,e.callbackNode=null,2}function yH(e,t){if(G$=Y$=!1,qs=window.event,yt!==wo&&yt!==cu)return e.callbackNode=null,e.callbackPriority=0,null;var a=e.callbackNode;if(El===su&&(El=Vh),Jd()&&e.callbackNode!==a)return null;var l=ye;if(l=V(e,e===ft?l:0,e.cancelPendingCommit!==null||e.timeoutHandle!==b0),l===0)return null;return uH(e,l,t),RH(e,Gt()),e.callbackNode!=null&&e.callbackNode===a?yH.bind(null,e):null}function SH(e,t){if(Jd())return null;Y$=G$,G$=!1,uH(e,t,!0)}function sp(e){e!==nb&&e!==null&&gF(e)}function QH(){v.actQueue!==null&&v.actQueue.push(function(){return dp(),null}),AR(function(){(ke&(la|Ll))!==Da?jp(Vp,E4):dp()})}function cp(){if(Br===0){var e=$r;e===0&&(e=P$,P$<<=1,(P$&261888)===0&&(P$=256)),Br=e}return Br}function JH(e){if(e==null||typeof e==="symbol"||typeof e==="boolean")return null;if(typeof e==="function")return e;return nt(e,"action"),Dd(e)}function m4(e,t,a,l,n){if(t==="submit"&&a&&a.stateNode===n){var r=JH((n[Ma]||null).action),d=l.submitter;d&&(t=(t=d[Ma]||null)?JH(t.formAction):d.getAttribute("formAction"),t!==null&&(r=t,d=null));var s=new y$("action","action",null,l,n);e.push({event:s,listeners:[{instance:null,listener:function(){if(l.defaultPrevented){if(Br!==0){var p=new FormData(n,d),h={pending:!0,data:p,method:n.method,action:r};Object.freeze(h),b1(a,h,null,p)}}else typeof r==="function"&&(s.preventDefault(),p=new FormData(n,d),h={pending:!0,data:p,method:n.method,action:r},Object.freeze(h),b1(a,h,r,p))},currentTarget:n}]})}}function s$(e,t,a){e.currentTarget=a;try{t(e)}catch(l){uh(l)}e.currentTarget=null}function xH(e,t){t=(t&4)!==0;for(var a=0;a<e.length;a++){var l=e[a];e:{var n=void 0,r=l.event;if(l=l.listeners,t)for(var d=l.length-1;0<=d;d--){var s=l[d],p=s.instance,h=s.currentTarget;if(s=s.listener,p!==n&&r.isPropagationStopped())break e;p!==null?te(p,s$,r,s,h):s$(r,s,h),n=p}else for(d=0;d<l.length;d++){if(s=l[d],p=s.instance,h=s.currentTarget,s=s.listener,p!==n&&r.isPropagationStopped())break e;p!==null?te(p,s$,r,s,h):s$(r,s,h),n=p}}}}function Ke(e,t){rb.has(e)||console.error('Did not expect a listenToNonDelegatedEvent() call for "%s". This is a bug in React. Please file an issue.',e);var a=t[KP];a===void 0&&(a=t[KP]=new Set);var l=e+"__bubble";a.has(l)||(gH(t,e,2,!1),a.add(l))}function $p(e,t,a){rb.has(e)&&!t&&console.error('Did not expect a listenToNativeEvent() call for "%s" in the bubble phase. This is a bug in React. Please file an issue.',e);var l=0;t&&(l|=4),gH(a,e,l,t)}function up(e){if(!e[fu]){e[fu]=!0,VP.forEach(function(a){a!=="selectionchange"&&(rb.has(a)||$p(a,!1,e),$p(a,!0,e))});var t=e.nodeType===9?e:e.ownerDocument;t===null||t[fu]||(t[fu]=!0,$p("selectionchange",!1,t))}}function gH(e,t,a,l){switch(SP(t)){case Xa:var n=mF;break;case kl:n=CF;break;default:n=Qp}a=n.bind(null,t,a,e),n=void 0,!ah||t!=="touchstart"&&t!=="touchmove"&&t!=="wheel"||(n=!0),l?n!==void 0?e.addEventListener(t,a,{capture:!0,passive:n}):e.addEventListener(t,a,!0):n!==void 0?e.addEventListener(t,a,{passive:n}):e.addEventListener(t,a,!1)}function Dp(e,t,a,l,n){var r=l;if((t&1)===0&&(t&2)===0&&l!==null)e:for(;;){if(l===null)return;var d=l.tag;if(d===3||d===4){var s=l.stateNode.containerInfo;if(s===n)break;if(d===4)for(d=l.return;d!==null;){var p=d.tag;if((p===3||p===4)&&d.stateNode.containerInfo===n)return;d=d.return}for(;s!==null;){if(d=yr(s),d===null)return;if(p=d.tag,p===5||p===6||p===26||p===27){l=r=d;continue e}s=s.parentNode}}l=l.return}Xf(function(){var h=r,P=LD(a),F=[];e:{var C=Q2.get(e);if(C!==void 0){var Q=y$,G=e;switch(e){case"keypress":if(dc(a)===0)break e;case"keydown":case"keyup":Q=LT;break;case"focusin":G="focus",Q=rh;break;case"focusout":G="blur",Q=rh;break;case"beforeblur":case"afterblur":Q=rh;break;case"click":if(a.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":Q=B2;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":Q=cT;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":Q=FT;break;case T2:case R2:case y2:Q=DT;break;case S2:Q=RT;break;case"scroll":case"scrollend":Q=dT;break;case"wheel":Q=ST;break;case"copy":case"cut":case"paste":Q=hT;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":Q=H2;break;case"submit":Q=mT;break;case"toggle":case"beforetoggle":Q=JT}var ae=(t&4)!==0,pe=!ae&&(e==="scroll"||e==="scrollend"),xe=ae?C!==null?C+"Capture":null:C;ae=[];for(var E=h,m;E!==null;){var T=E;if(m=T.stateNode,T=T.tag,T!==5&&T!==26&&T!==27||m===null||xe===null||(T=pd(E,xe),T!=null&&ae.push(Xd(E,T,m))),pe)break;E=E.return}0<ae.length&&(C=new Q(C,G,null,a,P),F.push({event:C,listeners:ae}))}}if((t&7)===0){e:{if(Q=e==="mouseover"||e==="pointerover",C=e==="mouseout"||e==="pointerout",Q&&a!==jd&&(G=a.relatedTarget||a.fromElement)&&(yr(G)||G[er]))break e;if(C||Q){if(G=P.window===P?P:(Q=P.ownerDocument)?Q.defaultView||Q.parentWindow:window,C){if(Q=a.relatedTarget||a.toElement,C=h,Q=Q?yr(Q):null,Q!==null&&(pe=Y(Q),ae=Q.tag,Q!==pe||ae!==5&&ae!==27&&ae!==6))Q=null}else C=null,Q=h;if(C!==Q){if(ae=B2,T="onMouseLeave",xe="onMouseEnter",E="mouse",e==="pointerout"||e==="pointerover")ae=H2,T="onPointerLeave",xe="onPointerEnter",E="pointer";pe=C==null?G:dd(C),m=Q==null?G:dd(Q),G=new ae(T,E+"leave",C,a,P),G.target=pe,G.relatedTarget=m,T=null,yr(P)===h&&(ae=new ae(xe,E+"enter",Q,a,P),ae.target=m,ae.relatedTarget=pe,T=ae),pe=T,ae=C&&Q?fe(C,Q,C4):null,C!==null&&XH(F,G,C,ae,!1),Q!==null&&pe!==null&&XH(F,pe,Q,ae,!0)}}}e:{if(C=h?dd(h):window,Q=C.nodeName&&C.nodeName.toLowerCase(),Q==="select"||Q==="input"&&C.type==="file")var q=wf;else if(Yf(C))if(C2)q=xC;else{q=QC;var O=SC}else Q=C.nodeName,!Q||Q.toLowerCase()!=="input"||C.type!=="checkbox"&&C.type!=="radio"?h&&ud(h.elementType)&&(q=wf):q=JC;if(q&&(q=q(e,h))){Gf(F,q,a,P);break e}O&&O(e,C,h)}switch(O=h?dd(h):window,e){case"focusin":if(Yf(O)||O.contentEditable==="true")bi=O,dh=h,ts=null;break;case"focusout":ts=dh=bi=null;break;case"mousedown":sh=!0;break;case"contextmenu":case"mouseup":case"dragend":sh=!1,_f(F,a,P);break;case"selectionchange":if(MT)break;case"keydown":case"keyup":_f(F,a,P)}var Ie;if(ih)e:{switch(e){case"compositionstart":var he="onCompositionStart";break e;case"compositionend":he="onCompositionEnd";break e;case"compositionupdate":he="onCompositionUpdate";break e}he=void 0}else hi?Nf(e,a)&&(he="onCompositionEnd"):e==="keydown"&&a.keyCode===P2&&(he="onCompositionStart");if(he&&(L2&&a.locale!=="ko"&&(hi||he!=="onCompositionStart"?he==="onCompositionEnd"&&hi&&(Ie=Mf()):(tr=P,lh=("value"in tr)?tr.value:tr.textContent,hi=!0)),O=c$(h,he),0<O.length&&(he=new A2(he,e,null,a,P),F.push({event:he,listeners:O}),Ie?he.data=Ie:(Ie=vf(a),Ie!==null&&(he.data=Ie)))),Ie=gT?FC(e,a):TC(e,a))he=c$(h,"onBeforeInput"),0<he.length&&(O=new fT("onBeforeInput","beforeinput",null,a,P),F.push({event:O,listeners:he}),O.data=Ie);m4(F,e,h,a,P)}xH(F,t)})}function Xd(e,t,a){return{instance:e,listener:t,currentTarget:a}}function c$(e,t){for(var a=t+"Capture",l=[];e!==null;){var n=e,r=n.stateNode;if(n=n.tag,n!==5&&n!==26&&n!==27||r===null||(n=pd(e,a),n!=null&&l.unshift(Xd(e,n,r)),n=pd(e,t),n!=null&&l.push(Xd(e,n,r))),e.tag===3)return l;e=e.return}return[]}function C4(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5&&e.tag!==27);return e?e:null}function XH(e,t,a,l,n){for(var r=t._reactName,d=[];a!==null&&a!==l;){var s=a,p=s.alternate,h=s.stateNode;if(s=s.tag,p!==null&&p===l)break;s!==5&&s!==26&&s!==27||h===null||(p=h,n?(h=pd(a,r),h!=null&&d.unshift(Xd(a,h,p))):n||(h=pd(a,r),h!=null&&d.push(Xd(a,h,p)))),a=a.return}d.length!==0&&e.push({event:t,listeners:d})}function pp(e,t){IC(e,t),e!=="input"&&e!=="textarea"&&e!=="select"||t==null||t.value!==null||b2||(b2=!0,e==="select"&&t.multiple?console.error("`value` prop on `%s` should not be null. Consider using an empty array when `multiple` is set to `true` to clear the component or `undefined` for uncontrolled components.",e):console.error("`value` prop on `%s` should not be null. Consider using an empty string to clear the component or `undefined` for uncontrolled components.",e));var a={registrationNameDependencies:jr,possibleRegistrationNames:kp};ud(e)||typeof t.is==="string"||mC(e,t,a),t.contentEditable&&!t.suppressContentEditableWarning&&t.children!=null&&console.error("A component is `contentEditable` and contains `children` managed by React. It is now your responsibility to guarantee that none of those nodes are unexpectedly modified or duplicated. This is probably not intentional.")}function da(e,t,a,l){t!==a&&(a=_n(a),_n(t)!==a&&(l[e]=t))}function MH(e){return!!(e.getAttribute("vt-share")||e.getAttribute("vt-exit")||e.getAttribute("vt-enter")||e.getAttribute("vt-update"))}function qH(e){if(!MH(e))return!1;var t=e.getAttribute("vt-name");return e=e.style["view-transition-name"],t?t===e:e.startsWith("_T_")}function F4(e,t,a){t.forEach(function(l){l==="style"?e.getAttribute(l)!==""&&(l=e.style,(l.length===1&&l[0]==="view-transition-name"||l.length===2&&l[0]==="view-transition-class"&&l[1]==="view-transition-name")&&qH(e)||(a.style=bp(e))):a[YH(l)]=e.getAttribute(l)})}function To(e,t){t===!1?console.error("Expected `%s` listener to be a function, instead got `false`.\n\nIf you used to conditionally omit it with %s={condition && value}, pass %s={condition ? value : undefined} instead.",e,e,e):console.error("Expected `%s` listener to be a function, instead got a value of `%s` type.",e,typeof t)}function NH(e,t){return e=e.namespaceURI===F$||e.namespaceURI===$i?e.ownerDocument.createElementNS(e.namespaceURI,e.tagName):e.ownerDocument.createElement(e.tagName),e.innerHTML=t,e.innerHTML}function _n(e){return ko(e)&&(console.error("The provided HTML markup uses a value of unsupported type %s. This value must be coerced to a string before using it here.",Zo(e)),$o(e)),(typeof e==="string"?e:""+e).replace(cR,`
`).replace($R,"")}function vH(e,t){return t=_n(t),_n(e)===t?!0:!1}function Dt(e,t,a,l,n,r){switch(a){case"children":if(typeof l==="string")ic(l,t,!1),t==="body"||t==="textarea"&&l===""||$d(e,l);else if(typeof l==="number"||typeof l==="bigint")ic(""+l,t,!1),t!=="body"&&$d(e,""+l);else return;break;case"className":nc(e,"class",l);break;case"tabIndex":nc(e,"tabindex",l);break;case"dir":case"role":case"viewBox":case"width":case"height":nc(e,a,l);break;case"style":Jf(e,l,r);return;case"data":if(t!=="object"){nc(e,"data",l);break}case"src":case"href":if(l===""&&(t!=="a"||a!=="href")){a==="src"?console.error('An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to %s instead of an empty string.',a,a):console.error('An empty string ("") was passed to the %s attribute. To fix this, either do not render the element at all or pass null to %s instead of an empty string.',a,a),e.removeAttribute(a);break}if(l==null||typeof l==="function"||typeof l==="symbol"||typeof l==="boolean"){e.removeAttribute(a);break}nt(l,a),l=Dd(l),e.setAttribute(a,l);break;case"action":case"formAction":if(l!=null&&(t==="form"?a==="formAction"?console.error("You can only pass the formAction prop to <input> or <button>. Use the action prop on <form>."):typeof l==="function"&&(n.encType==null&&n.method==null||Hu||(Hu=!0,console.error("Cannot specify a encType or method for a form that specifies a function as the action. React provides those automatically. They will get overridden.")),n.target==null||Au||(Au=!0,console.error("Cannot specify a target for a form that specifies a function as the action. The function will always be executed in the same window."))):t==="input"||t==="button"?a==="action"?console.error("You can only pass the action prop to <form>. Use the formAction prop on <input> or <button>."):t!=="input"||n.type==="submit"||n.type==="image"||Bu?t!=="button"||n.type==null||n.type==="submit"||Bu?typeof l==="function"&&(n.name==null||WL||(WL=!0,console.error('Cannot specify a "name" prop for a button that specifies a function as a formAction. React needs it to encode which action should be invoked. It will get overridden.')),n.formEncType==null&&n.formMethod==null||Hu||(Hu=!0,console.error("Cannot specify a formEncType or formMethod for a button that specifies a function as a formAction. React provides those automatically. They will get overridden.")),n.formTarget==null||Au||(Au=!0,console.error("Cannot specify a formTarget for a button that specifies a function as a formAction. The function will always be executed in the same window."))):(Bu=!0,console.error('A button can only specify a formAction along with type="submit" or no type.')):(Bu=!0,console.error('An input can only specify a formAction along with type="submit" or type="image".')):a==="action"?console.error("You can only pass the action prop to <form>."):console.error("You can only pass the formAction prop to <input> or <button>.")),typeof l==="function"){e.setAttribute(a,"javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");break}else typeof r==="function"&&(a==="formAction"?(t!=="input"&&Dt(e,t,"name",n.name,n,null),Dt(e,t,"formEncType",n.formEncType,n,null),Dt(e,t,"formMethod",n.formMethod,n,null),Dt(e,t,"formTarget",n.formTarget,n,null)):(Dt(e,t,"encType",n.encType,n,null),Dt(e,t,"method",n.method,n,null),Dt(e,t,"target",n.target,n,null)));if(l==null||typeof l==="symbol"||typeof l==="boolean"){e.removeAttribute(a);break}nt(l,a),l=Dd(l),e.setAttribute(a,l);break;case"onClick":l!=null&&(typeof l!=="function"&&To(a,l),e.onclick=po);return;case"onScroll":l!=null&&(typeof l!=="function"&&To(a,l),Ke("scroll",e));return;case"onScrollEnd":l!=null&&(typeof l!=="function"&&To(a,l),Ke("scrollend",e));return;case"dangerouslySetInnerHTML":if(l!=null){if(typeof l!=="object"||!("__html"in l))throw Error("`props.dangerouslySetInnerHTML` must be in the form `{__html: ...}`. Please visit https://react.dev/link/dangerously-set-inner-html for more information.");if(a=l.__html,a!=null){if(n.children!=null)throw Error("Can only set one of `children` or `props.dangerouslySetInnerHTML`.");(r!=null?r.__html:void 0)!==a&&(e.innerHTML=a)}}break;case"multiple":e.multiple=l&&typeof l!=="function"&&typeof l!=="symbol";break;case"muted":e.muted=l&&typeof l!=="function"&&typeof l!=="symbol";break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":break;case"autoFocus":break;case"xlinkHref":if(l==null||typeof l==="function"||typeof l==="boolean"||typeof l==="symbol"){e.removeAttribute("xlink:href");break}nt(l,a),a=Dd(l),e.setAttributeNS(D0,"xlink:href",a);break;case"contentEditable":case"spellCheck":case"draggable":case"value":case"autoReverse":case"externalResourcesRequired":case"focusable":case"preserveAlpha":l!=null&&typeof l!=="function"&&typeof l!=="symbol"?(nt(l,a),e.setAttribute(a,l)):e.removeAttribute(a);break;case"inert":l!==""||Pu[a]||(Pu[a]=!0,console.error("Received an empty string for a boolean attribute `%s`. This will treat the attribute as if it were false. Either pass `false` to silence this warning, or pass `true` if you used an empty string in earlier versions of React to indicate this attribute is true.",a));case"allowFullScreen":case"async":case"autoPlay":case"controls":case"credentialless":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":l&&typeof l!=="function"&&typeof l!=="symbol"?e.setAttribute(a,""):e.removeAttribute(a);break;case"capture":case"download":l===!0?e.setAttribute(a,""):l!==!1&&l!=null&&typeof l!=="function"&&typeof l!=="symbol"?(nt(l,a),e.setAttribute(a,l)):e.removeAttribute(a);break;case"cols":case"rows":case"size":case"span":l!=null&&typeof l!=="function"&&typeof l!=="symbol"&&!isNaN(l)&&1<=l?(nt(l,a),e.setAttribute(a,l)):e.removeAttribute(a);break;case"rowSpan":case"start":l==null||typeof l==="function"||typeof l==="symbol"||isNaN(l)?e.removeAttribute(a):(nt(l,a),e.setAttribute(a,l));break;case"popover":Ke("beforetoggle",e),Ke("toggle",e),oc(e,"popover",l);break;case"xlinkActuate":en(e,D0,"xlink:actuate",l);break;case"xlinkArcrole":en(e,D0,"xlink:arcrole",l);break;case"xlinkRole":en(e,D0,"xlink:role",l);break;case"xlinkShow":en(e,D0,"xlink:show",l);break;case"xlinkTitle":en(e,D0,"xlink:title",l);break;case"xlinkType":en(e,D0,"xlink:type",l);break;case"xmlBase":en(e,ib,"xml:base",l);break;case"xmlLang":en(e,ib,"xml:lang",l);break;case"xmlSpace":en(e,ib,"xml:space",l);break;case"is":r!=null&&console.error('Cannot update the "is" prop after it has been initialized.'),oc(e,"is",l);break;case"innerText":case"textContent":return;case"popoverTarget":eI||l==null||typeof l!=="object"||(eI=!0,console.error("The `popoverTarget` prop expects the ID of an Element as a string. Received %s instead.",l));default:if(!(2<a.length)||a[0]!=="o"&&a[0]!=="O"||a[1]!=="n"&&a[1]!=="N")a=xf(a),oc(e,a,l);else{jr.hasOwnProperty(a)&&l!=null&&typeof l!=="function"&&To(a,l);return}}lt=!0}function hp(e,t,a,l,n,r){switch(a){case"style":Jf(e,l,r);return;case"dangerouslySetInnerHTML":if(l!=null){if(typeof l!=="object"||!("__html"in l))throw Error("`props.dangerouslySetInnerHTML` must be in the form `{__html: ...}`. Please visit https://react.dev/link/dangerously-set-inner-html for more information.");if(a=l.__html,a!=null){if(n.children!=null)throw Error("Can only set one of `children` or `props.dangerouslySetInnerHTML`.");(r!=null?r.__html:void 0)!==a&&(e.innerHTML=a)}}break;case"children":if(typeof l==="string")$d(e,l);else if(typeof l==="number"||typeof l==="bigint")$d(e,""+l);else return;break;case"onScroll":l!=null&&(typeof l!=="function"&&To(a,l),Ke("scroll",e));return;case"onScrollEnd":l!=null&&(typeof l!=="function"&&To(a,l),Ke("scrollend",e));return;case"onClick":l!=null&&(typeof l!=="function"&&To(a,l),e.onclick=po);return;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"innerHTML":case"ref":return;case"innerText":case"textContent":return;default:if(jr.hasOwnProperty(a))l!=null&&typeof l!=="function"&&To(a,l);else e:{if(a[0]==="o"&&a[1]==="n"&&(n=a.endsWith("Capture"),r=a.slice(2,n?a.length-7:void 0),t=e[Ma]||null,t=t!=null?t[a]:null,typeof t==="function"&&e.removeEventListener(r,t,n),typeof l==="function")){typeof t!=="function"&&t!==null&&(a in e?e[a]=null:e.hasAttribute(a)&&e.removeAttribute(a)),e.addEventListener(r,l,n);break e}lt=!0,a in e?e[a]=l:l===!0?e.setAttribute(a,""):oc(e,a,l)}return}lt=!0}function ha(e,t,a){switch(pp(t,a),t){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"img":Ke("error",e),Ke("load",e);var l=!1,n=!1,r;for(r in a)if(a.hasOwnProperty(r)){var d=a[r];if(d!=null)switch(r){case"src":l=!0;break;case"srcSet":n=!0;break;case"children":case"dangerouslySetInnerHTML":throw Error(t+" is a void element tag and must neither have `children` nor use `dangerouslySetInnerHTML`.");default:Dt(e,t,r,d,a,null)}}n&&Dt(e,t,"srcSet",a.srcSet,a,null),l&&Dt(e,t,"src",a.src,a,null);return;case"input":X0("input",a),Ke("invalid",e);var s=r=d=n=null,p=null,h=null;for(l in a)if(a.hasOwnProperty(l)){var P=a[l];if(P!=null)switch(l){case"name":n=P;break;case"type":d=P;break;case"checked":p=P;break;case"defaultChecked":h=P;break;case"value":r=P;break;case"defaultValue":s=P;break;case"children":case"dangerouslySetInnerHTML":if(P!=null)throw Error(t+" is a void element tag and must neither have `children` nor use `dangerouslySetInnerHTML`.");break;default:Dt(e,t,l,P,a,null)}}ff(e,a),Bf(e,r,s,p,h,d,n,!1);return;case"select":X0("select",a),Ke("invalid",e),l=d=r=null;for(n in a)if(a.hasOwnProperty(n)&&(s=a[n],s!=null))switch(n){case"value":r=s;break;case"defaultValue":d=s;break;case"multiple":l=s;default:Dt(e,t,n,s,a,null)}Pf(e,a),t=r,a=d,e.multiple=!!l,t!=null?M0(e,!!l,t,!1):a!=null&&M0(e,!!l,a,!0);return;case"textarea":X0("textarea",a),Ke("invalid",e),r=n=l=null;for(d in a)if(a.hasOwnProperty(d)&&(s=a[d],s!=null))switch(d){case"value":l=s;break;case"defaultValue":n=s;break;case"children":r=s;break;case"dangerouslySetInnerHTML":if(s!=null)throw Error("`dangerouslySetInnerHTML` does not make sense on <textarea>.");break;default:Dt(e,t,d,s,a,null)}Lf(e,a),Ef(e,l,n,r);return;case"option":Af(e,a);for(p in a)if(a.hasOwnProperty(p)&&(l=a[p],l!=null))switch(p){case"selected":e.selected=l&&typeof l!=="function"&&typeof l!=="symbol";break;default:Dt(e,t,p,l,a,null)}return;case"dialog":Ke("beforetoggle",e),Ke("toggle",e),Ke("cancel",e),Ke("close",e);break;case"iframe":case"object":Ke("load",e);break;case"video":case"audio":for(l=0;l<gs.length;l++)Ke(gs[l],e);break;case"image":Ke("error",e),Ke("load",e);break;case"details":Ke("toggle",e);break;case"embed":case"source":case"link":Ke("error",e),Ke("load",e);case"area":case"base":case"br":case"col":case"hr":case"keygen":case"meta":case"param":case"track":case"wbr":case"menuitem":for(h in a)if(a.hasOwnProperty(h)&&(l=a[h],l!=null))switch(h){case"children":case"dangerouslySetInnerHTML":throw Error(t+" is a void element tag and must neither have `children` nor use `dangerouslySetInnerHTML`.");default:Dt(e,t,h,l,a,null)}return;default:if(ud(t)){for(P in a)a.hasOwnProperty(P)&&(l=a[P],l!==void 0&&hp(e,t,P,l,a,void 0));return}}for(s in a)a.hasOwnProperty(s)&&(l=a[s],l!=null&&Dt(e,t,s,l,a,null))}function T4(e,t,a,l){switch(pp(t,l),t){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"input":var n=null,r=null,d=null,s=null,p=null,h=null,P=null;for(Q in a){var F=a[Q];if(a.hasOwnProperty(Q)&&F!=null)switch(Q){case"checked":break;case"value":break;case"defaultValue":p=F;default:l.hasOwnProperty(Q)||Dt(e,t,Q,null,l,F)}}for(var C in l){var Q=l[C];if(F=a[C],l.hasOwnProperty(C)&&(Q!=null||F!=null))switch(C){case"type":Q!==F&&(lt=!0),r=Q;break;case"name":Q!==F&&(lt=!0),n=Q;break;case"checked":Q!==F&&(lt=!0),h=Q;break;case"defaultChecked":Q!==F&&(lt=!0),P=Q;break;case"value":Q!==F&&(lt=!0),d=Q;break;case"defaultValue":Q!==F&&(lt=!0),s=Q;break;case"children":case"dangerouslySetInnerHTML":if(Q!=null)throw Error(t+" is a void element tag and must neither have `children` nor use `dangerouslySetInnerHTML`.");break;default:Q!==F&&Dt(e,t,C,Q,l,F)}}t=a.type==="checkbox"||a.type==="radio"?a.checked!=null:a.value!=null,l=l.type==="checkbox"||l.type==="radio"?l.checked!=null:l.value!=null,t||!l||kL||(console.error("A component is changing an uncontrolled input to be controlled. This is likely caused by the value changing from undefined to a defined value, which should not happen. Decide between using a controlled or uncontrolled input element for the lifetime of the component. More info: https://react.dev/link/controlled-components"),kL=!0),!t||l||ZL||(console.error("A component is changing a controlled input to be uncontrolled. This is likely caused by the value changing from a defined to undefined, which should not happen. Decide between using a controlled or uncontrolled input element for the lifetime of the component. More info: https://react.dev/link/controlled-components"),ZL=!0),hD(e,d,s,p,h,P,r,n);return;case"select":Q=d=s=C=null;for(r in a)if(p=a[r],a.hasOwnProperty(r)&&p!=null)switch(r){case"value":break;case"multiple":Q=p;default:l.hasOwnProperty(r)||Dt(e,t,r,null,l,p)}for(n in l)if(r=l[n],p=a[n],l.hasOwnProperty(n)&&(r!=null||p!=null))switch(n){case"value":r!==p&&(lt=!0),C=r;break;case"defaultValue":r!==p&&(lt=!0),s=r;break;case"multiple":r!==p&&(lt=!0),d=r;default:r!==p&&Dt(e,t,n,r,l,p)}l=s,t=d,a=Q,C!=null?M0(e,!!t,C,!1):!!a!==!!t&&(l!=null?M0(e,!!t,l,!0):M0(e,!!t,t?[]:"",!1));return;case"textarea":Q=C=null;for(s in a)if(n=a[s],a.hasOwnProperty(s)&&n!=null&&!l.hasOwnProperty(s))switch(s){case"value":break;case"children":break;default:Dt(e,t,s,null,l,n)}for(d in l)if(n=l[d],r=a[d],l.hasOwnProperty(d)&&(n!=null||r!=null))switch(d){case"value":n!==r&&(lt=!0),C=n;break;case"defaultValue":n!==r&&(lt=!0),Q=n;break;case"children":break;case"dangerouslySetInnerHTML":if(n!=null)throw Error("`dangerouslySetInnerHTML` does not make sense on <textarea>.");break;default:n!==r&&Dt(e,t,d,n,l,r)}If(e,C,Q);return;case"option":for(var G in a)if(C=a[G],a.hasOwnProperty(G)&&C!=null&&!l.hasOwnProperty(G))switch(G){case"selected":e.selected=!1;break;default:Dt(e,t,G,null,l,C)}for(p in l)if(C=l[p],Q=a[p],l.hasOwnProperty(p)&&C!==Q&&(C!=null||Q!=null))switch(p){case"selected":C!==Q&&(lt=!0),e.selected=C&&typeof C!=="function"&&typeof C!=="symbol";break;default:Dt(e,t,p,C,l,Q)}return;case"img":case"link":case"area":case"base":case"br":case"col":case"embed":case"hr":case"keygen":case"meta":case"param":case"source":case"track":case"wbr":case"menuitem":for(var ae in a)C=a[ae],a.hasOwnProperty(ae)&&C!=null&&!l.hasOwnProperty(ae)&&Dt(e,t,ae,null,l,C);for(h in l)if(C=l[h],Q=a[h],l.hasOwnProperty(h)&&C!==Q&&(C!=null||Q!=null))switch(h){case"children":case"dangerouslySetInnerHTML":if(C!=null)throw Error(t+" is a void element tag and must neither have `children` nor use `dangerouslySetInnerHTML`.");break;default:Dt(e,t,h,C,l,Q)}return;default:if(ud(t)){for(var pe in a)C=a[pe],a.hasOwnProperty(pe)&&C!==void 0&&!l.hasOwnProperty(pe)&&hp(e,t,pe,void 0,l,C);for(P in l)C=l[P],Q=a[P],!l.hasOwnProperty(P)||C===Q||C===void 0&&Q===void 0||hp(e,t,P,C,l,Q);return}}for(var xe in a)C=a[xe],a.hasOwnProperty(xe)&&C!=null&&!l.hasOwnProperty(xe)&&Dt(e,t,xe,null,l,C);for(F in l)C=l[F],Q=a[F],!l.hasOwnProperty(F)||C===Q||C==null&&Q==null||Dt(e,t,F,C,l,Q)}function YH(e){switch(e){case"class":return"className";case"for":return"htmlFor";default:return e}}function bp(e){for(var t={},a=e.style,l=0;l<a.length;l++){var n=a[l];n==="view-transition-name"&&qH(e)||(t[n]=a.getPropertyValue(n))}return t}function GH(e,t,a){if(t!=null&&typeof t!=="object")console.error("The `style` prop expects a mapping from style properties to values, not a string. For example, style={{marginRight: spacing + 'em'}} when using JSX.");else{var l,n=l="",r;for(r in t)if(t.hasOwnProperty(r)){var d=t[r];d!=null&&typeof d!=="boolean"&&d!==""&&(r.indexOf("--")===0?(Xn(d,r),l+=n+r+":"+(""+d).trim()):typeof d!=="number"||d===0||p2.has(r)?(Xn(d,r),l+=n+r.replace(s2,"-$1").toLowerCase().replace(c2,"-ms-")+":"+(""+d).trim()):l+=n+r.replace(s2,"-$1").toLowerCase().replace(c2,"-ms-")+":"+d+"px",n=";")}l=l||null,t=e.getAttribute("style"),t!==l&&(l=_n(l),t=_n(t),t===l||t[t.length-1]===";"&&MH(e)||(a.style=bp(e)))}}function Sl(e,t,a,l,n,r){if(n.delete(a),e=e.getAttribute(a),e===null)switch(typeof l){case"undefined":case"function":case"symbol":case"boolean":return}else if(l!=null)switch(typeof l){case"function":case"symbol":case"boolean":break;default:if(nt(l,t),e===""+l)return}da(t,e,l,r)}function wH(e,t,a,l,n,r){if(n.delete(a),e=e.getAttribute(a),e===null){switch(typeof l){case"function":case"symbol":return}if(!l)return}else switch(typeof l){case"function":case"symbol":break;default:if(l)return}da(t,e,l,r)}function fp(e,t,a,l,n,r){if(n.delete(a),e=e.getAttribute(a),e===null)switch(typeof l){case"undefined":case"function":case"symbol":return}else if(l!=null)switch(typeof l){case"function":case"symbol":break;default:if(nt(l,a),e===""+l)return}da(t,e,l,r)}function UH(e,t,a,l,n,r){if(n.delete(a),e=e.getAttribute(a),e===null)switch(typeof l){case"undefined":case"function":case"symbol":case"boolean":return;default:if(isNaN(l))return}else if(l!=null)switch(typeof l){case"function":case"symbol":case"boolean":break;default:if(!isNaN(l)&&(nt(l,t),e===""+l))return}da(t,e,l,r)}function Bp(e,t,a,l,n,r){if(n.delete(a),e=e.getAttribute(a),e===null)switch(typeof l){case"undefined":case"function":case"symbol":case"boolean":return}else if(l!=null)switch(typeof l){case"function":case"symbol":case"boolean":break;default:if(nt(l,t),a=Dd(""+l),e===a)return}da(t,e,l,r)}function OH(e,t,a,l){for(var n={},r=new Set,d=e.attributes,s=0;s<d.length;s++)switch(d[s].name.toLowerCase()){case"value":break;case"checked":break;case"selected":break;case"vt-name":case"vt-update":case"vt-enter":case"vt-exit":case"vt-share":case"vt-parent-enter":case"vt-parent-exit":break;default:r.add(d[s].name)}if(ud(t)){for(var p in a)if(a.hasOwnProperty(p)){var h=a[p];if(h!=null){if(jr.hasOwnProperty(p))typeof h!=="function"&&To(p,h);else if(a.suppressHydrationWarning!==!0)switch(p){case"children":typeof h!=="string"&&typeof h!=="number"||da("children",e.textContent,h,n);continue;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":continue;case"dangerouslySetInnerHTML":d=e.innerHTML,h=h?h.__html:void 0,h!=null&&(h=NH(e,h),da(p,d,h,n));continue;case"style":r.delete(p),GH(e,h,n);continue;case"offsetParent":case"offsetTop":case"offsetLeft":case"offsetWidth":case"offsetHeight":case"isContentEditable":case"outerText":case"outerHTML":r.delete(p.toLowerCase()),console.error("Assignment to read-only property will result in a no-op: `%s`",p);continue;case"className":r.delete("class"),d=pf(e,"class",h),da("className",d,h,n);continue;default:l.context===En&&t!=="svg"&&t!=="math"?r.delete(p.toLowerCase()):r.delete(p),d=pf(e,p,h),da(p,d,h,n)}}}}else for(h in a)if(a.hasOwnProperty(h)&&(p=a[h],p!=null)){if(jr.hasOwnProperty(h))typeof p!=="function"&&To(h,p);else if(a.suppressHydrationWarning!==!0)switch(h){case"children":typeof p!=="string"&&typeof p!=="number"||da("children",e.textContent,p,n);continue;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"value":case"checked":case"selected":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":continue;case"dangerouslySetInnerHTML":d=e.innerHTML,p=p?p.__html:void 0,p!=null&&(p=NH(e,p),d!==p&&(n[h]={__html:d}));continue;case"className":Sl(e,h,"class",p,r,n);continue;case"tabIndex":Sl(e,h,"tabindex",p,r,n);continue;case"style":r.delete(h),GH(e,p,n);continue;case"multiple":r.delete(h),da(h,e.multiple,p,n);continue;case"muted":r.delete(h),da(h,e.muted,p,n);continue;case"autoFocus":r.delete("autofocus"),da(h,e.autofocus,p,n);continue;case"data":if(t!=="object"){r.delete(h),d=e.getAttribute("data"),da(h,d,p,n);continue}case"src":case"href":if(!(p!==""||t==="a"&&h==="href"||t==="object"&&h==="data")){h==="src"?console.error('An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to %s instead of an empty string.',h,h):console.error('An empty string ("") was passed to the %s attribute. To fix this, either do not render the element at all or pass null to %s instead of an empty string.',h,h);continue}Bp(e,h,h,p,r,n);continue;case"action":case"formAction":if(d=e.getAttribute(h),typeof p==="function"){r.delete(h.toLowerCase()),h==="formAction"?(r.delete("name"),r.delete("formenctype"),r.delete("formmethod"),r.delete("formtarget")):(r.delete("enctype"),r.delete("method"),r.delete("target"));continue}else if(d===DR){r.delete(h.toLowerCase()),da(h,"function",p,n);continue}Bp(e,h,h.toLowerCase(),p,r,n);continue;case"xlinkHref":Bp(e,h,"xlink:href",p,r,n);continue;case"contentEditable":fp(e,h,"contenteditable",p,r,n);continue;case"spellCheck":fp(e,h,"spellcheck",p,r,n);continue;case"draggable":case"autoReverse":case"externalResourcesRequired":case"focusable":case"preserveAlpha":fp(e,h,h,p,r,n);continue;case"allowFullScreen":case"async":case"autoPlay":case"controls":case"credentialless":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":wH(e,h,h.toLowerCase(),p,r,n);continue;case"capture":case"download":e:{s=e;var P=d=h,F=n;if(r.delete(P),s=s.getAttribute(P),s===null)switch(typeof p){case"undefined":case"function":case"symbol":break e;default:if(p===!1)break e}else if(p!=null)switch(typeof p){case"function":case"symbol":break;case"boolean":if(p===!0&&s==="")break e;break;default:if(nt(p,d),s===""+p)break e}da(d,s,p,F)}continue;case"cols":case"rows":case"size":case"span":e:{if(s=e,P=d=h,F=n,r.delete(P),s=s.getAttribute(P),s===null)switch(typeof p){case"undefined":case"function":case"symbol":case"boolean":break e;default:if(isNaN(p)||1>p)break e}else if(p!=null)switch(typeof p){case"function":case"symbol":case"boolean":break;default:if(!(isNaN(p)||1>p)&&(nt(p,d),s===""+p))break e}da(d,s,p,F)}continue;case"rowSpan":UH(e,h,"rowspan",p,r,n);continue;case"start":UH(e,h,h,p,r,n);continue;case"xHeight":Sl(e,h,"x-height",p,r,n);continue;case"xlinkActuate":Sl(e,h,"xlink:actuate",p,r,n);continue;case"xlinkArcrole":Sl(e,h,"xlink:arcrole",p,r,n);continue;case"xlinkRole":Sl(e,h,"xlink:role",p,r,n);continue;case"xlinkShow":Sl(e,h,"xlink:show",p,r,n);continue;case"xlinkTitle":Sl(e,h,"xlink:title",p,r,n);continue;case"xlinkType":Sl(e,h,"xlink:type",p,r,n);continue;case"xmlBase":Sl(e,h,"xml:base",p,r,n);continue;case"xmlLang":Sl(e,h,"xml:lang",p,r,n);continue;case"xmlSpace":Sl(e,h,"xml:space",p,r,n);continue;case"inert":p!==""||Pu[h]||(Pu[h]=!0,console.error("Received an empty string for a boolean attribute `%s`. This will treat the attribute as if it were false. Either pass `false` to silence this warning, or pass `true` if you used an empty string in earlier versions of React to indicate this attribute is true.",h)),wH(e,h,h,p,r,n);continue;default:if(!(2<h.length)||h[0]!=="o"&&h[0]!=="O"||h[1]!=="n"&&h[1]!=="N"){s=xf(h),d=!1,l.context===En&&t!=="svg"&&t!=="math"?r.delete(s.toLowerCase()):(P=h.toLowerCase(),P=T$.hasOwnProperty(P)?T$[P]||null:null,P!==null&&P!==h&&(d=!0,r.delete(P)),r.delete(s));e:if(P=e,F=s,s=p,DD(F))if(P.hasAttribute(F))P=F.toLowerCase()==="nonce"?P.nonce:P.getAttribute(F),nt(s,F),s=P===""+s?s:P;else{switch(typeof s){case"function":case"symbol":break e;case"boolean":if(P=F.toLowerCase().slice(0,5),P!=="data-"&&P!=="aria-")break e}s=s===void 0?void 0:null}else s=void 0;d||da(h,s,p,n)}}}return 0<r.size&&a.suppressHydrationWarning!==!0&&F4(e,r,n),Object.keys(n).length===0?null:n}function R4(e,t){switch(e.length){case 0:return"";case 1:return e[0];case 2:return e[0]+" "+t+" "+e[1];default:return e.slice(0,-1).join(", ")+", "+t+" "+e[e.length-1]}}function zH(e){switch(e){case"css":case"script":case"font":case"img":case"image":case"input":case"link":return!0;default:return!1}}function y4(){if(typeof performance.getEntriesByType==="function"){for(var e=0,t=0,a=performance.getEntriesByType("resource"),l=0;l<a.length;l++){var n=a[l],{transferSize:r,initiatorType:d,duration:s}=n;if(r&&s&&zH(d)){d=0,s=n.responseEnd;for(l+=1;l<a.length;l++){var p=a[l],h=p.startTime;if(h>s)break;var P=p.transferSize,F=p.initiatorType;P&&zH(F)&&(p=p.responseEnd,d+=P*(p<s?1:(s-h)/(p-h)))}if(--l,t+=8*(r+d)/(n.duration/1000),e++,10<e)break}}if(0<e)return t/e/1e6}return navigator.connection&&(e=navigator.connection.downlink,typeof e==="number")?e:5}function Md(e){return e.nodeType===9?e:e.ownerDocument}function KH(e){switch(e){case $i:return wi;case F$:return Iu;default:return En}}function jH(e,t){if(e===En)switch(t){case"svg":return wi;case"math":return Iu;default:return En}return e===wi&&t==="foreignObject"?En:e}function VH(e,t,a,l){return a=Md(a).createElement(e),a[ba]=l,a[Ma]=t,ha(a,e,t),ia(a),a}function S4(e){if(e=e.type,typeof e!=="string"||e==="")return!1;if(e=e.toLowerCase(),e==="module"||e==="importmap"||e==="speculationrules")return!1;switch(e){case"application/ecmascript":case"application/javascript":case"application/x-ecmascript":case"application/x-javascript":case"text/ecmascript":case"text/javascript":case"text/javascript1.0":case"text/javascript1.1":case"text/javascript1.2":case"text/javascript1.3":case"text/javascript1.4":case"text/javascript1.5":case"text/jscript":case"text/livescript":case"text/x-ecmascript":case"text/x-javascript":return!1}return!0}function Ap(e,t){return e==="textarea"||e==="noscript"||typeof t.children==="string"||typeof t.children==="number"||typeof t.children==="bigint"||typeof t.dangerouslySetInnerHTML==="object"&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}function Q4(){var e=window.event;if(e&&e.type==="popstate"){if(e===$b)return!1;return $b=e,!0}return $b=null,!1}function qd(){var e=window.event;return e&&e!==qs?e.type:null}function Nd(){var e=window.event;return e&&e!==qs?e.timeStamp:-1.1}function J4(e){setTimeout(function(){throw e})}function x4(e,t,a){switch(t){case"button":case"input":case"select":case"textarea":a.autoFocus&&e.focus();break;case"img":a.src?e.src=a.src:a.srcSet&&(e.srcset=a.srcSet)}}function g4(){}function X4(e,t,a,l){T4(e,t,a,l),e[Ma]=l}function _H(e){$d(e,"")}function M4(e,t,a){e.nodeValue=a}function ZH(e){if(!e.__reactWarnedAboutChildrenConflict){var t=e[Ma]||null;if(t!==null){var a=Do(e);a!==null&&(typeof t.children==="string"||typeof t.children==="number"?(e.__reactWarnedAboutChildrenConflict=!0,te(a,function(){console.error('Cannot use a ref on a React element as a container to `createRoot` or `createPortal` if that element also sets "children" text content using React. It should be a leaf with no children. Otherwise it\'s ambiguous which children should be used.')})):t.dangerouslySetInnerHTML!=null&&(e.__reactWarnedAboutChildrenConflict=!0,te(a,function(){console.error('Cannot use a ref on a React element as a container to `createRoot` or `createPortal` if that element also sets "dangerouslySetInnerHTML" using React. It should be a leaf with no children. Otherwise it\'s ambiguous which children should be used.')})))}}}function Zn(e){return e==="head"}function q4(e,t){e.removeChild(t)}function N4(e,t){(e.nodeType===9?e.body:e.nodeName==="HTML"?e.ownerDocument.body:e).removeChild(t)}function kH(e,t){var a=t,l=0;do{var n=a.nextSibling;if(e.removeChild(a),n&&n.nodeType===8)if(a=n.data,a===Ms||a===Lu){if(l===0){e.removeChild(n),oi(t);return}l--}else if(a===Xs||a===Ar||a===h0||a===Gi||a===p0)l++;else if(a===hR)Cp(e.ownerDocument.documentElement);else if(a===fR){a=e.ownerDocument.head,Cp(a);for(var r=a.firstChild;r;){var d=r.nextSibling,s=r.nodeName;r[Kd]||s==="SCRIPT"||s==="STYLE"||s==="LINK"&&r.rel.toLowerCase()==="stylesheet"||a.removeChild(r),r=d}}else a===bR&&Cp(e.ownerDocument.body);a=n}while(a);oi(t)}function WH(e,t){var a=e;e=0;do{var l=a.nextSibling;if(a.nodeType===1?t?(a._stashedDisplay=a.style.display,a.style.display="none"):(a.style.display=a._stashedDisplay||"",a.getAttribute("style")===""&&a.removeAttribute("style")):a.nodeType===3&&(t?(a._stashedText=a.nodeValue,a.nodeValue=""):a.nodeValue=a._stashedText||""),l&&l.nodeType===8)if(a=l.data,a===Ms)if(e===0)break;else e--;else a!==Xs&&a!==Ar&&a!==h0&&a!==Gi||e++;a=l}while(a)}function v4(e){WH(e,!0)}function Y4(e){e=e.style,typeof e.setProperty==="function"?e.setProperty("display","none","important"):e.display="none"}function G4(e){e.nodeValue=""}function w4(e){WH(e,!1)}function U4(e,t){t=t[lI],t=t!==void 0&&t!==null&&t.hasOwnProperty("display")?t.display:null,e.style.display=t==null||typeof t==="boolean"?"":(""+t).trim()}function O4(e,t){e.nodeValue=t}function z4(e){for(var t=e.firstChild;t!=null;){if(t.nodeType===1&&getComputedStyle(t).display==="block"){var a=Do(t)||Do(e);te(a,function(l,n){console.error(`You're about to start a <ViewTransition> around a display: inline element <%s>, which itself has a display: block element <%s> inside it. This might trigger a bug in Safari which causes the View Transition to be skipped with a duplicate name error.
https://bugs.webkit.org/show_bug.cgi?id=290923`,l.toLocaleLowerCase(),n.toLocaleLowerCase())},e.tagName,t.tagName);break}if(t.firstChild!=null)t=t.firstChild;else{if(t===e)break;for(;t.nextSibling==null&&t.parentNode!=null&&t.parentNode!==e;)t=t.parentNode;t=t.nextSibling}}}function eP(e,t,a){if(t=CSS.escape(t)!==t?"r-"+btoa(t).replace(/=/g,""):t,e.style.viewTransitionName=t,a!=null&&(e.style.viewTransitionClass=a),a=getComputedStyle(e),a.display==="inline"){if(t=e.getClientRects(),t.length===1)var l=1;else for(var n=l=0;n<t.length;n++){var r=t[n];0<r.width&&0<r.height&&l++}l===1?(e=e.style,e.display=t.length===1?"inline-block":"block",e.marginTop="-"+a.paddingTop,e.marginBottom="-"+a.paddingBottom):z4(e)}}function tP(e,t){e=e.style,t=t[lI];var a=t!=null?t.hasOwnProperty("viewTransitionName")?t.viewTransitionName:t.hasOwnProperty("view-transition-name")?t["view-transition-name"]:null:null;e.viewTransitionName=a==null||typeof a==="boolean"?"":(""+a).trim(),a=t!=null?t.hasOwnProperty("viewTransitionClass")?t.viewTransitionClass:t.hasOwnProperty("view-transition-class")?t["view-transition-class"]:null:null,e.viewTransitionClass=a==null||typeof a==="boolean"?"":(""+a).trim(),e.display==="inline-block"&&(t==null?e.display=e.margin="":(a=t.display,e.display=a==null||typeof a==="boolean"?"":a,a=t.margin,a!=null?e.margin=a:(a=t.hasOwnProperty("marginTop")?t.marginTop:t["margin-top"],e.marginTop=a==null||typeof a==="boolean"?"":a,t=t.hasOwnProperty("marginBottom")?t.marginBottom:t["margin-bottom"],e.marginBottom=t==null||typeof t==="boolean"?"":t)))}function aP(e,t,a){return a=a.ownerDocument.defaultView,{rect:e,abs:t.position==="absolute"||t.position==="fixed",clip:t.clipPath!=="none"||t.overflow!=="visible"||t.filter!=="none"||t.mask!=="none"||t.mask!=="none"||t.borderRadius!=="0px",view:0<=e.bottom&&0<=e.right&&e.top<=a.innerHeight&&e.left<=a.innerWidth}}function Hp(e){var t=e.getBoundingClientRect(),a=getComputedStyle(e);return aP(t,a,e)}function K4(e){var t=e.getBoundingClientRect();t=new DOMRect(t.x+20000,t.y+20000,t.width,t.height);var a=getComputedStyle(e);return aP(t,a,e)}function j4(e,t){if(typeof e==="object"&&e!==null)switch(e.name){case"TimeoutError":return Error("A ViewTransition timed out because a Navigation stalled. This can happen if a Navigation is blocked on React itself. Such as if it's resolved inside useEffect. This can be solved by moving the resolution to useLayoutEffect.",{cause:e});case"AbortError":return t?null:Error("A ViewTransition was aborted early. This might be because you have other View Transition libraries on the page and only one can run at a time. To avoid this, use only React's built-in <ViewTransition> to coordinate.",{cause:e});case"InvalidStateError":if(e.message==="View transition was skipped because document visibility state is hidden."||e.message==="Skipping view transition because document visibility state has become hidden."||e.message==="Skipping view transition because viewport size changed."||e.message==="Transition was aborted because of invalid state")return null}return e}function V4(e){return e.documentElement.clientHeight}function _4(e){this.addEventListener("load",e),this.addEventListener("error",e)}function Z4(e,t,a,l,n,r,d,s,p,h,P){var F=t.nodeType===9?t:t.ownerDocument;try{var C=F.startViewTransition({update:function(){var G=F.defaultView,ae=G.navigation&&G.navigation.transition,pe=F.fonts.status;l();var xe=[];if(pe==="loaded"&&(V4(F),F.fonts.status==="loading"&&xe.push(F.fonts.ready)),pe=xe.length,e!==null)for(var E=e.suspenseyImages,m=0,T=0;T<E.length;T++){var q=E[T];if(!q.complete){var O=q.getBoundingClientRect();if(0<O.bottom&&0<O.right&&O.top<G.innerHeight&&O.left<G.innerWidth){if(m+=IP(q),m>mu){xe.length=pe;break}q=new Promise(_4.bind(q)),xe.push(q)}}}if(0<xe.length)return h(0<pe?xe.length>pe?"Waiting on Fonts and Images":"Waiting on Fonts":"Waiting on Images"),G=Promise.race([Promise.all(xe),new Promise(function(Ie){return setTimeout(Ie,HR)})]).then(n,n),(ae?Promise.allSettled([ae.finished,G]):G).then(r,r);if(n(),ae)return ae.finished.then(r,r);r()},types:a});F.__reactViewTransition=C;var Q=[];return C.ready.then(function(){for(var G=F.documentElement.getAnimations({subtree:!0}),ae=0;ae<G.length;ae++){var pe=G[ae],xe=pe.effect,E=xe.pseudoElement;if(E!=null&&E.startsWith("::view-transition")){Q.push(pe),pe=xe.getKeyframes();for(var m=E=void 0,T=!0,q=0;q<pe.length;q++){var O=pe[q],Ie=O.width;if(E===void 0)E=Ie;else if(E!==Ie){T=!1;break}if(Ie=O.height,m===void 0)m=Ie;else if(m!==Ie){T=!1;break}delete O.width,delete O.height,O.transform==="none"&&delete O.transform}T&&E!==void 0&&m!==void 0&&(xe.setKeyframes(pe),T=getComputedStyle(xe.target,xe.pseudoElement),T.width!==E||T.height!==m)&&(T=pe[0],T.width=E,T.height=m,T=pe[pe.length-1],T.width=E,T.height=m,xe.setKeyframes(pe))}}d()},function(G){F.__reactViewTransition===C&&(F.__reactViewTransition=null);try{G=j4(G,!1),G!==null&&p(G)}finally{l(),n(),d(),P()}}),C.finished.finally(function(){for(var G=0;G<Q.length;G++)Q[G].cancel();F.__reactViewTransition===C&&(F.__reactViewTransition=null),P(),s()}),C}catch(G){return l(),n(),P(),d(),null}}function Kr(e,t){this._scope=document.documentElement,this._selector="::view-transition-"+e+"("+t+")"}function lP(e){return{name:e,group:new Kr("group",e),imagePair:new Kr("image-pair",e),old:new Kr("old",e),new:new Kr("new",e)}}function bl(e){this._fragmentFiber=e,this._observers=this._eventListeners=null}function k4(e,t,a,l){return He(e).addEventListener(t,a,l),!1}function W4(e,t,a,l){return He(e).removeEventListener(t,a,l),!1}function ti(e){return e!=null&&typeof e!=="boolean"&&(e.once===!0||e.signal instanceof AbortSignal)?{capture:e.capture,passive:e.passive}:e}function oP(e){return e==null?"c=0":typeof e==="boolean"?"c="+(e?"1":"0"):"c="+(e.capture?"1":"0")}function nP(e,t,a,l){if(e.length===0)return-1;l=oP(l);for(var n=0;n<e.length;n++){var r=e[n];if(r.type===t&&r.listener===a&&oP(r.optionsOrUseCapture)===l)return n}return-1}function rP(e,t){if(e.tag===6)return!1;return e=He(e),pF(e,t)}function Pp(e,t){return t.push(e),!1}function eF(e,t){if(e.tag===6)return!1;return e=He(e),e===t||e.contains(t)?(t.blur(),!0):!1}function tF(e,t){if(e.tag===6)return!1;return e=He(e),t.observe(e),!1}function aF(e,t){if(e.tag===6)return!1;return e=He(e),t.unobserve(e),!1}function lF(e,t,a){ro.push({fragmentInstance:e,observer:t,instance:a}),Db||(Db=!0,hF(function(){Db=!1;var l=ro;ro=[];for(var n=0;n<l.length;n++){var r=l[n];r.observer.unobserve(r.instance)}}))}function oF(e,t){if(e.tag===6){e=e.stateNode;var a=e.ownerDocument.createRange();a.selectNodeContents(e),t.push.apply(t,a.getClientRects())}else e=He(e),t.push.apply(t,e.getClientRects());return!1}function nF(e,t,a,l,n){var r=yr(n);if(e&Node.DOCUMENT_POSITION_CONTAINED_BY){if(a=!!r)e:{for(;r!==null;){if(r.tag===7&&(r===t||r.alternate===t)){a=!0;break e}r=r.return}a=!1}return a}if(e&Node.DOCUMENT_POSITION_CONTAINS){if(r===null)return r=n.ownerDocument,n===r||n===r.documentElement||n===r.body;e:{r=t;for(t=ne(t);r!==null;){if(!(r.tag!==5&&r.tag!==3&&r.tag!==27||r!==t&&r.alternate!==t)){r=!0;break e}r=r.return}r=!1}return r}return e&Node.DOCUMENT_POSITION_PRECEDING?((t=!!r)&&!(t=r===a)&&(t=fe(a,r,be),t===null?t=!1:(Z(t,!0,je,r,a),r=ni,ni=null,t=r!==null)),t):e&Node.DOCUMENT_POSITION_FOLLOWING?((t=!!r)&&!(t=r===l)&&(t=fe(l,r,be),t===null?t=!1:(Z(t,!0,z,r,l),r=ni,Xp=ni=null,t=r!==null)),t):!1}function iP(e,t){var a=e.ownerDocument.createRange();a.selectNodeContents(e),e=a.getBoundingClientRect(),window.scrollTo(window.scrollX+e.left,t?window.scrollY+e.top:window.scrollY+e.bottom-window.innerHeight)}function rF(e,t){return e=He(e),dP(e,t),!1}function dP(e,t){e.reactFragments==null&&(e.reactFragments=new Set),e.reactFragments.add(t)}function sP(e,t){var a=t._eventListeners;if(a!==null)for(var l=0;l<a.length;l++){var n=a[l];e.addEventListener(n.type,n.attachedListener,ti(n.optionsOrUseCapture))}e.nodeType!==3&&(a=t._observers,a!==null&&a.forEach(function(r){for(var d=0,s=0;s<ro.length;s++){var p=ro[s];if(p.fragmentInstance!==t||p.observer!==r||p.instance!==e)ro[d++]=p}ro.length=d,r.observe(e)}),dP(e,t))}function iF(e,t){var a=t._eventListeners;if(a!==null)for(var l=0;l<a.length;l++){var n=a[l];e.removeEventListener(n.type,n.attachedListener,ti(n.optionsOrUseCapture))}e.nodeType!==3&&(a=t._observers,a!==null&&a.forEach(function(r){typeof r.rootMargin==="string"?lF(t,r,e):r.unobserve(e)}),e.reactFragments!=null&&e.reactFragments.delete(t))}function Lp(e){var t=e.firstChild;t&&t.nodeType===10&&(t=t.nextSibling);for(;t;){var a=t;switch(t=t.nextSibling,a.nodeName){case"HTML":case"HEAD":case"BODY":Lp(a),J0(a);continue;case"SCRIPT":case"STYLE":continue;case"LINK":if(a.rel.toLowerCase()==="stylesheet")continue}e.removeChild(a)}}function dF(e,t,a,l){for(;e.nodeType===1;){var n=a;if(e.nodeName.toLowerCase()!==t.toLowerCase()){if(!l&&(e.nodeName!=="INPUT"||e.type!=="hidden"))break}else if(!l)if(t==="input"&&e.type==="hidden"){nt(n.name,"name");var r=n.name==null?null:""+n.name;if(n.type==="hidden"&&e.getAttribute("name")===r)return e}else return e;else if(!e[Kd])switch(t){case"meta":if(!e.hasAttribute("itemprop"))break;return e;case"link":if(r=e.getAttribute("rel"),r==="stylesheet"&&e.hasAttribute("data-precedence"))break;else if(r!==n.rel||e.getAttribute("href")!==(n.href==null||n.href===""?null:n.href)||e.getAttribute("crossorigin")!==(n.crossOrigin==null?null:n.crossOrigin)||e.getAttribute("title")!==(n.title==null?null:n.title))break;return e;case"style":if(e.hasAttribute("data-precedence"))break;return e;case"script":if(r=e.getAttribute("src"),(r!==(n.src==null?null:n.src)||e.getAttribute("type")!==(n.type==null?null:n.type)||e.getAttribute("crossorigin")!==(n.crossOrigin==null?null:n.crossOrigin))&&r&&e.hasAttribute("async")&&!e.hasAttribute("itemprop"))break;return e;default:return e}if(e=fl(e.nextSibling),e===null)break}return null}function sF(e,t,a){if(t==="")return null;for(;e.nodeType!==3;){if((e.nodeType!==1||e.nodeName!=="INPUT"||e.type!=="hidden")&&!a)return null;if(e=fl(e.nextSibling),e===null)return null}return e}function cP(e,t){for(;e.nodeType!==8;){if((e.nodeType!==1||e.nodeName!=="INPUT"||e.type!=="hidden")&&!t)return null;if(e=fl(e.nextSibling),e===null)return null}return e}function Ip(e){return e.data===Ar||e.data===h0}function Ep(e){return e.data===Gi||e.data===Ar&&e.ownerDocument.readyState!==aI}function cF(e,t){var a=e.ownerDocument;if(e.data===h0)e._reactRetry=t;else if(e.data!==Ar||a.readyState!==aI)t();else{var l=function(){t(),a.removeEventListener("DOMContentLoaded",l)};a.addEventListener("DOMContentLoaded",l),e._reactRetry=l}}function fl(e){for(;e!=null;e=e.nextSibling){var t=e.nodeType;if(t===1||t===3)break;if(t===8){if(t=e.data,t===Xs||t===Gi||t===Ar||t===h0||t===p0||t===db||t===tI)break;if(t===Ms||t===Lu)return null}}return e}function $P(e){if(e.nodeType===1){for(var t=e.nodeName.toLowerCase(),a={},l=e.attributes,n=0;n<l.length;n++){var r=l[n];a[YH(r.name)]=r.name.toLowerCase()==="style"?bp(e):r.value}return{type:t,props:a}}return e.nodeType===8?e.data===p0?{type:"Activity",props:{}}:{type:"Suspense",props:{}}:e.nodeValue}function uP(e,t,a){return a===null||a[pR]!==!0?(e.nodeValue===t?e=null:(t=_n(t),e=_n(e.nodeValue)===t?null:e.nodeValue),e):null}function mp(e){e=e.nextSibling;for(var t=0;e;){if(e.nodeType===8){var a=e.data;if(a===Ms||a===Lu){if(t===0)return fl(e.nextSibling);t--}else a!==Xs&&a!==Gi&&a!==Ar&&a!==h0&&a!==p0||t++}e=e.nextSibling}return null}function DP(e){e=e.previousSibling;for(var t=0;e;){if(e.nodeType===8){var a=e.data;if(a===Xs||a===Gi||a===Ar||a===h0||a===p0){if(t===0)return e;t--}else a!==Ms&&a!==Lu||t++}e=e.previousSibling}return null}function $F(e){oi(e)}function uF(e){oi(e)}function DF(e){oi(e)}function pF(e,t){function a(){l=!0}if(e.ownerDocument.activeElement===e)return!0;var l=!1;try{e.ownerDocument.addEventListener("focus",a,!0),(e.focus||HTMLElement.prototype.focus).call(e,t)}finally{e.ownerDocument.removeEventListener("focus",a,!0)}return l}function hF(e){iI(function(){iI(function(t){return e(t)})})}function pP(e,t,a,l,n){switch(n&&PD(e,l.ancestorInfo),t=Md(a),e){case"html":if(e=t.documentElement,!e)throw Error("React expected an <html> element (document.documentElement) to exist in the Document but one was not found. React never removes the documentElement for any Document it renders into so the cause is likely in some other script running on this page.");return e;case"head":if(e=t.head,!e)throw Error("React expected a <head> element (document.head) to exist in the Document but one was not found. React never removes the head for any Document it renders into so the cause is likely in some other script running on this page.");return e;case"body":if(e=t.body,!e)throw Error("React expected a <body> element (document.body) to exist in the Document but one was not found. React never removes the body for any Document it renders into so the cause is likely in some other script running on this page.");return e;default:throw Error("resolveSingletonInstance was called with an element type that is not supported. This is a bug in React.")}}function bF(e,t,a,l){if(!a[er]&&Do(a)){var n=a.tagName.toLowerCase();console.error("You are mounting a new %s component when a previous one has not first unmounted. It is an error to render more than one %s component at a time and attributes and children of these components will likely fail in unpredictable ways. Please only render a single instance of <%s> and if you need to mount a new one, ensure any previous ones have unmounted first.",n,n,n)}switch(e){case"html":case"head":case"body":break;default:console.error("acquireSingletonInstance was called with an element type that is not supported. This is a bug in React.")}for(n=a.attributes;n.length;)a.removeAttributeNode(n[0]);ha(a,e,t),a[ba]=l,a[Ma]=t}function hP(e,t,a){for(var l in a){var n=a[l];a.hasOwnProperty(l)&&n!=null&&Dt(e,t,l,null,uR,n)}a.dangerouslySetInnerHTML!=null&&(e.textContent=""),e.onclick===po&&(e.onclick=null),J0(e)}function Cp(e){for(var t=e.attributes;t.length;)e.removeAttributeNode(t[0]);J0(e)}function vd(e){if(typeof e.getRootNode==="function"){var t=e.getRootNode();if(t.nodeType===9||t.nodeType===11)return t}return e.nodeType===9?e:e.ownerDocument}function bP(e,t,a){var l=Ui;if(l&&typeof t==="string"&&t){var n=Tl(t);n='link[rel="'+e+'"][href="'+n+'"]',typeof a==="string"&&(n+='[crossorigin="'+a+'"]'),cI.has(n)||(cI.add(n),e={rel:e,crossOrigin:a,href:t},l.querySelector(n)===null&&(t=l.createElement("link"),ha(t,"link",e),ia(t),l.head.appendChild(t)))}}function fP(e,t,a,l){var n=(n=Wn.current)?vd(n):null;if(!n)throw Error('"resourceRoot" was expected to exist. This is a bug in React.');switch(e){case"meta":case"title":return null;case"style":return typeof a.precedence==="string"&&typeof a.href==="string"?(a=ai(a.href),t=x0(n).hoistableStyles,l=t.get(a),l||(l={type:"style",instance:null,count:0,state:null},t.set(a,l)),l):{type:"void",instance:null,count:0,state:null};case"link":if(a.rel==="stylesheet"&&typeof a.href==="string"&&typeof a.precedence==="string"){e=ai(a.href);var r=x0(n).hoistableStyles,d=r.get(e);if(d||(n=n.ownerDocument||n,d={type:"stylesheet",instance:null,count:0,state:{loading:f0,preload:null}},r.set(e,d),(r=n.querySelector(Yd(e)))?r._p||(d.instance=r,d.state.loading=Ns|Yl):(r=Gl.get(e),r||(r={rel:"preload",as:"style",href:a.href,crossOrigin:a.crossOrigin,integrity:a.integrity,media:a.media,hrefLang:a.hrefLang,referrerPolicy:a.referrerPolicy},Gl.set(e,r)),fF(n,e,r,d.state))),t&&l===null)throw a=`

  - `+$$(t)+`
  + `+$$(a),Error("Expected <link> not to update to be updated to a stylesheet with precedence. Check the `rel`, `href`, and `precedence` props of this component. Alternatively, check whether two different <link> components render in the same slot or share the same key."+a);return d}if(t&&l!==null)throw a=`

  - `+$$(t)+`
  + `+$$(a),Error("Expected stylesheet with precedence to not be updated to a different kind of <link>. Check the `rel`, `href`, and `precedence` props of this component. Alternatively, check whether two different <link> components render in the same slot or share the same key."+a);return null;case"script":return t=a.async,a=a.src,typeof a==="string"&&t&&typeof t!=="function"&&typeof t!=="symbol"?(a=li(a),t=x0(n).hoistableScripts,l=t.get(a),l||(l={type:"script",instance:null,count:0,state:null},t.set(a,l)),l):{type:"void",instance:null,count:0,state:null};default:throw Error('getResource encountered a type it did not expect: "'+e+'". this is a bug in React.')}}function $$(e){var t=0,a="<link";return typeof e.rel==="string"?(t++,a+=' rel="'+e.rel+'"'):Ql.call(e,"rel")&&(t++,a+=' rel="'+(e.rel===null?"null":"invalid type "+typeof e.rel)+'"'),typeof e.href==="string"?(t++,a+=' href="'+e.href+'"'):Ql.call(e,"href")&&(t++,a+=' href="'+(e.href===null?"null":"invalid type "+typeof e.href)+'"'),typeof e.precedence==="string"?(t++,a+=' precedence="'+e.precedence+'"'):Ql.call(e,"precedence")&&(t++,a+=" precedence={"+(e.precedence===null?"null":"invalid type "+typeof e.precedence)+"}"),Object.getOwnPropertyNames(e).length>t&&(a+=" ..."),a+" />"}function ai(e){return'href="'+Tl(e)+'"'}function Yd(e){return'link[rel="stylesheet"]['+e+"]"}function BP(e){return ge({},e,{"data-precedence":e.precedence,precedence:null})}function fF(e,t,a,l){if(t=e.querySelector('link[rel="preload"][as="style"]['+t+"]")){if(t[m$]!==!0){l.loading=Ns;return}}else t=e.createElement("link"),t[m$]=!0,t.onload=t.onerror=uf.bind(null,t),ha(t,"link",a),ia(t),e.head.appendChild(t);l.preload=t,t.addEventListener("load",function(){return l.loading|=Ns}),t.addEventListener("error",function(){return l.loading|=dI})}function li(e){return'[src="'+Tl(e)+'"]'}function Gd(e){return"script[async]"+e}function AP(e,t,a){if(t.count++,t.instance===null)switch(t.type){case"style":var l=e.querySelector('style[data-href~="'+Tl(a.href)+'"]');if(l)return t.instance=l,ia(l),l;var n=ge({},a,{"data-href":a.href,"data-precedence":a.precedence,href:null,precedence:null});return l=(e.ownerDocument||e).createElement("style"),ia(l),ha(l,"style",n),u$(l,a.precedence,e),t.instance=l;case"stylesheet":n=ai(a.href);var r=e.querySelector(Yd(n));if(r)return t.state.loading|=Yl,t.instance=r,ia(r),r;l=BP(a),(n=Gl.get(n))&&Fp(l,n),r=(e.ownerDocument||e).createElement("link"),ia(r);var d=r;return d._p=new Promise(function(s,p){d.onload=s,d.onerror=p}),ha(r,"link",l),t.state.loading|=Yl,u$(r,a.precedence,e),t.instance=r;case"script":if(r=li(a.src),n=e.querySelector(Gd(r)))return t.instance=n,ia(n),n;if(l=a,n=Gl.get(r))l=ge({},a),Tp(l,n);return e=e.ownerDocument||e,n=e.createElement("script"),ia(n),ha(n,"link",l),e.head.appendChild(n),t.instance=n;case"void":return null;default:throw Error('acquireResource encountered a resource type it did not expect: "'+t.type+'". this is a bug in React.')}else t.type==="stylesheet"&&(t.state.loading&Yl)===f0&&(l=t.instance,t.state.loading|=Yl,u$(l,a.precedence,e));return t.instance}function u$(e,t,a){for(var l=a.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),n=l.length?l[l.length-1]:null,r=n,d=0;d<l.length;d++){var s=l[d];if(s.dataset.precedence===t)r=s;else if(r!==n)break}r?r.parentNode.insertBefore(e,r.nextSibling):(t=a.nodeType===9?a.head:a,t.insertBefore(e,t.firstChild))}function Fp(e,t){e.crossOrigin==null&&(e.crossOrigin=t.crossOrigin),e.referrerPolicy==null&&(e.referrerPolicy=t.referrerPolicy),e.title==null&&(e.title=t.title)}function Tp(e,t){e.crossOrigin==null&&(e.crossOrigin=t.crossOrigin),e.referrerPolicy==null&&(e.referrerPolicy=t.referrerPolicy),e.integrity==null&&(e.integrity=t.integrity)}function HP(e,t,a){if(Eu===null){var l=new Map,n=Eu=new Map;n.set(a,l)}else n=Eu,l=n.get(a),l||(l=new Map,n.set(a,l));if(l.has(e))return l;l.set(e,null),a=a.getElementsByTagName(e);for(n=0;n<a.length;n++){var r=a[n];if(!(r[Kd]||r[ba]||e==="link"&&r.getAttribute("rel")==="stylesheet")&&r.namespaceURI!==$i){var d=r.getAttribute(t)||"";d=e+d;var s=l.get(d);s?s.push(r):l.set(d,[r])}}return l}function Rp(e,t,a){e=e.ownerDocument||e,e.head.insertBefore(a,t==="title"?e.querySelector("head > title"):null)}function BF(e,t,a){var l=!a.ancestorInfo.containerTagInScope;if(a.context===wi||t.itemProp!=null)return!l||t.itemProp==null||e!=="meta"&&e!=="title"&&e!=="style"&&e!=="link"&&e!=="script"||console.error("Cannot render a <%s> outside the main document if it has an `itemProp` prop. `itemProp` suggests the tag belongs to an `itemScope` which can appear anywhere in the DOM. If you were intending for React to hoist this <%s> remove the `itemProp` prop. Otherwise, try moving this tag into the <head> or <body> of the Document.",e,e),!1;switch(e){case"meta":case"title":return!0;case"style":if(typeof t.precedence!=="string"||typeof t.href!=="string"||t.href===""){l&&console.error('Cannot render a <style> outside the main document without knowing its precedence and a unique href key. React can hoist and deduplicate <style> tags if you provide a `precedence` prop along with an `href` prop that does not conflict with the `href` values used in any other hoisted <style> or <link rel="stylesheet" ...> tags.  Note that hoisting <style> tags is considered an advanced feature that most will not use directly. Consider moving the <style> tag to the <head> or consider adding a `precedence="default"` and `href="some unique resource identifier"`.');break}return!0;case"link":if(typeof t.rel!=="string"||typeof t.href!=="string"||t.href===""||t.onLoad||t.onError){if(t.rel==="stylesheet"&&typeof t.precedence==="string"){e=t.href;var n=t.onError,r=t.disabled;a=[],t.onLoad&&a.push("`onLoad`"),n&&a.push("`onError`"),r!=null&&a.push("`disabled`"),n=R4(a,"and"),n+=a.length===1?" prop":" props",r=a.length===1?"an "+n:"the "+n,a.length&&console.error('React encountered a <link rel="stylesheet" href="%s" ... /> with a `precedence` prop that also included %s. The presence of loading and error handlers indicates an intent to manage the stylesheet loading state from your from your Component code and React will not hoist or deduplicate this stylesheet. If your intent was to have React hoist and deduplciate this stylesheet using the `precedence` prop remove the %s, otherwise remove the `precedence` prop.',e,r,n)}l&&(typeof t.rel!=="string"||typeof t.href!=="string"||t.href===""?console.error("Cannot render a <link> outside the main document without a `rel` and `href` prop. Try adding a `rel` and/or `href` prop to this <link> or moving the link into the <head> tag"):(t.onError||t.onLoad)&&console.error("Cannot render a <link> with onLoad or onError listeners outside the main document. Try removing onLoad={...} and onError={...} or moving it into the root <head> tag or somewhere in the <body>."));break}switch(t.rel){case"stylesheet":return e=t.precedence,t=t.disabled,typeof e!=="string"&&l&&console.error('Cannot render a <link rel="stylesheet" /> outside the main document without knowing its precedence. Consider adding precedence="default" or moving it into the root <head> tag.'),typeof e==="string"&&t==null;default:return!0}case"script":if(e=t.async&&typeof t.async!=="function"&&typeof t.async!=="symbol",!e||t.onLoad||t.onError||!t.src||typeof t.src!=="string"){l&&(e?t.onLoad||t.onError?console.error("Cannot render a <script> with onLoad or onError listeners outside the main document. Try removing onLoad={...} and onError={...} or moving it into the root <head> tag or somewhere in the <body>."):console.error("Cannot render a <script> outside the main document without `async={true}` and a non-empty `src` prop. Ensure there is a valid `src` and either make the script async or move it into the root <head> tag or somewhere in the <body>."):console.error('Cannot render a sync or defer <script> outside the main document without knowing its order. Try adding async="" or moving it into the root <head> tag.'));break}return!0;case"noscript":case"template":l&&console.error("Cannot render <%s> outside the main document. Try moving it into the root <head> tag.",e)}return!1}function PP(e,t){return e==="img"&&t.src!=null&&t.src!==""&&t.onLoad==null&&t.loading!=="lazy"}function LP(e){return e.type==="stylesheet"&&(e.state.loading&sI)===f0?!1:!0}function IP(e){return(e.width||100)*(e.height||100)*(typeof devicePixelRatio==="number"?devicePixelRatio:1)*0.25}function EP(e,t){typeof t.decode==="function"&&(e.imgCount++,t.complete||(e.imgBytes+=IP(t),e.suspenseyImages.push(t)),e=PF.bind(e),t.decode().then(e,e))}function AF(e,t,a,l){if(a.type==="stylesheet"&&(typeof l.media!=="string"||matchMedia(l.media).matches!==!1)&&(a.state.loading&Yl)===f0){if(a.instance===null){var n=ai(l.href),r=t.querySelector(Yd(n));if(r){t=r._p,t!==null&&typeof t==="object"&&typeof t.then==="function"&&(e.count++,e=wd.bind(e),t.then(e,e)),a.state.loading|=Yl,a.instance=r,ia(r);return}r=t.ownerDocument||t,l=BP(l),(n=Gl.get(n))&&Fp(l,n),r=r.createElement("link"),ia(r);var d=r;d._p=new Promise(function(s,p){d.onload=s,d.onerror=p}),ha(r,"link",l),a.instance=r}e.stylesheets===null&&(e.stylesheets=new Map),e.stylesheets.set(a,t),(t=a.state.preload)&&(a.state.loading&sI)===f0&&(e.count++,a=wd.bind(e),t.addEventListener("load",a),t.addEventListener("error",a))}}function HF(e,t){return e.stylesheets&&e.count===0&&D$(e,e.stylesheets),0<e.count||0<e.imgCount?function(a){var l=setTimeout(function(){if(e.stylesheets&&D$(e,e.stylesheets),e.unsuspend){var r=e.unsuspend;e.unsuspend=null,r()}},PR+t);0<e.imgBytes&&mu===0&&(mu=125*y4()*IR);var n=setTimeout(function(){if(e.waitingForImages=!1,e.count===0&&(e.stylesheets&&D$(e,e.stylesheets),e.unsuspend)){var r=e.unsuspend;e.unsuspend=null,r()}},(e.imgBytes>mu?50:LR)+t);return e.unsuspend=a,function(){e.unsuspend=null,clearTimeout(l),clearTimeout(n)}}:null}function mP(e){if(e.count===0&&(e.imgCount===0||!e.waitingForImages)){if(e.stylesheets)D$(e,e.stylesheets);else if(e.unsuspend){var t=e.unsuspend;e.unsuspend=null,t()}}}function wd(){this.count--,mP(this)}function PF(){this.imgCount--,mP(this)}function D$(e,t){e.stylesheets=null,e.unsuspend!==null&&(e.count++,Cu=new Map,t.forEach(LF,e),Cu=null,wd.call(e))}function LF(e,t){if(!(t.state.loading&Yl)){var a=Cu.get(e);if(a)var l=a.get(hb);else{a=new Map,Cu.set(e,a);for(var n=e.querySelectorAll("link[data-precedence],style[data-precedence]"),r=0;r<n.length;r++){var d=n[r];if(d.nodeName==="LINK"||d.getAttribute("media")!=="not all")a.set(d.dataset.precedence,d),l=d}l&&a.set(hb,l)}n=t.instance,d=n.getAttribute("data-precedence"),r=a.get(d)||l,r===l&&a.set(hb,n),a.set(d,n),this.count++,l=wd.bind(this),n.addEventListener("load",l),n.addEventListener("error",l),r?r.parentNode.insertBefore(n,r.nextSibling):(e=e.nodeType===9?e.head:e,e.insertBefore(n,e.firstChild)),t.state.loading|=Yl}}function IF(e,t,a,l,n,r,d,s,p){this.tag=1,this.containerInfo=e,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=b0,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=f(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=f(0),this.hiddenUpdates=f(null),this.identifierPrefix=l,this.onUncaughtError=n,this.onCaughtError=r,this.onRecoverableError=d,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=p,this.transitionTypes=null,this.incompleteTransitions=new Map,this.passiveEffectDuration=this.effectDuration=-0,this.memoizedUpdaters=new Set,e=this.pendingUpdatersLaneMap=[];for(t=0;31>t;t++)e.push(new Set);this._debugRootType=a?"hydrateRoot()":"createRoot()"}function CP(e,t,a,l,n,r,d,s,p,h,P,F){return e=new IF(e,t,a,d,p,h,P,F,s),t=KT,r===!0&&(t|=Ia|Wl),t|=Xe,r=I(3,null,null,t),e.current=r,r.stateNode=e,t=qD(),vr(t),e.pooledCache=t,vr(t),r.memoizedState={element:l,isDehydrated:a,cache:t},wD(r),e}function FP(e){if(!e)return nr;return e=nr,e}function yp(e,t,a,l,n,r){if(La&&typeof La.onScheduleFiberRoot==="function")try{La.onScheduleFiberRoot(si,l,a)}catch(d){So||(So=!0,console.error("React instrumentation encountered an error: %o",d))}n=FP(n),l.context===null?l.context=n:l.pendingContext=n,yo&&Bl!==null&&!pI&&(pI=!0,console.error(`Render methods should be a pure function of props and state; triggering nested component updates from render is not allowed. If necessary, trigger nested updates in componentDidUpdate.

Check the render method of %s.`,x(Bl)||"Unknown")),l=wn(t),l.payload={element:a},r=r===void 0?null:r,r!==null&&(typeof r!=="function"&&console.error("Expected the last optional `callback` argument to be a function. Instead received: %s.",r),l.callback=r),a=Un(e,l,t),a!==null&&(fo(t,"root.render()",null),Xt(a,e,t),Hd(a,e,t))}function TP(e,t){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var a=e.retryLane;e.retryLane=a!==0&&a<t?a:t}}function Sp(e,t){TP(e,t),(e=e.alternate)&&TP(e,t)}function RP(e){if(e.tag===13||e.tag===31){var t=Pa(e,67108864);t!==null&&Xt(t,e,67108864),Sp(e,67108864)}}function yP(e){if(e.tag===13||e.tag===31){var t=hl(e);t=De(t);var a=Pa(e,t);a!==null&&Xt(a,e,t),Sp(e,t)}}function EF(){return Bl}function mF(e,t,a,l){var n=v.T;v.T=null;var r=it.p;try{it.p=Xa,Qp(e,t,a,l)}finally{it.p=r,v.T=n}}function CF(e,t,a,l){var n=v.T;v.T=null;var r=it.p;try{it.p=kl,Qp(e,t,a,l)}finally{it.p=r,v.T=n}}function Qp(e,t,a,l){if(zi){var n=Jp(l);if(n===null)Dp(e,t,l,Tu,a),QP(e,l);else if(FF(n,e,t,a,l))l.stopPropagation();else if(QP(e,l),t&4&&-1<mR.indexOf(e)){for(;n!==null;){var r=Do(n);if(r!==null)switch(r.tag){case 3:if(r=r.stateNode,r.current.memoizedState.isDehydrated){var d=Ua(r.pendingLanes);if(d!==0){var s=r;s.pendingLanes|=2;for(s.entangledLanes|=2;d;){var p=1<<31-ga(d);s.entanglements[1]|=p,d&=~p}Fo(r),(ke&(la|Ll))===Da&&(du=Gt()+wL,gd(0,!1))}}break;case 31:case 13:s=Pa(r,2),s!==null&&Xt(s,r,2),k0(),Sp(r,2)}if(r=Jp(l),r===null&&Dp(e,t,l,Tu,a),r===n)break;n=r}n!==null&&l.stopPropagation()}else Dp(e,t,l,null,a)}}function Jp(e){return e=LD(e),xp(e)}function xp(e){if(Tu=null,e=yr(e),e!==null){var t=Y(e);if(t===null)e=null;else{var a=t.tag;if(a===13){if(e=ee(t),e!==null)return e;e=null}else if(a===31){if(e=w(t),e!==null)return e;e=null}else if(a===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;e=null}else t!==e&&(e=null)}}return Tu=e,null}function SP(e){switch(e){case"beforetoggle":case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"seeked":case"submit":case"toggle":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"fullscreenerror":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return Xa;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"resize":case"scroll":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return kl;case"message":switch(qF()){case Vp:return Xa;case _p:return kl;case di:case NF:return Jo;case Zp:return E$;default:return Jo}default:return Jo}}function QP(e,t){switch(e){case"focusin":case"focusout":Hr=null;break;case"dragenter":case"dragleave":Pr=null;break;case"mouseover":case"mouseout":Lr=null;break;case"pointerover":case"pointerout":vs.delete(t.pointerId);break;case"gotpointercapture":case"lostpointercapture":Ys.delete(t.pointerId)}}function Ud(e,t,a,l,n,r){if(e===null||e.nativeEvent!==r)return e={blockedOn:t,domEventName:a,eventSystemFlags:l,nativeEvent:r,targetContainers:[n]},t!==null&&(t=Do(t),t!==null&&RP(t)),e;return e.eventSystemFlags|=l,t=e.targetContainers,n!==null&&t.indexOf(n)===-1&&t.push(n),e}function FF(e,t,a,l,n){switch(t){case"focusin":return Hr=Ud(Hr,e,t,a,l,n),!0;case"dragenter":return Pr=Ud(Pr,e,t,a,l,n),!0;case"mouseover":return Lr=Ud(Lr,e,t,a,l,n),!0;case"pointerover":var r=n.pointerId;return vs.set(r,Ud(vs.get(r)||null,e,t,a,l,n)),!0;case"gotpointercapture":return r=n.pointerId,Ys.set(r,Ud(Ys.get(r)||null,e,t,a,l,n)),!0}return!1}function JP(e){var t=yr(e.target);if(t!==null){var a=Y(t);if(a!==null){if(t=a.tag,t===13){if(t=ee(a),t!==null){e.blockedOn=t,lc(e.priority,function(){yP(a)});return}}else if(t===31){if(t=w(a),t!==null){e.blockedOn=t,lc(e.priority,function(){yP(a)});return}}else if(t===3&&a.stateNode.current.memoizedState.isDehydrated){e.blockedOn=a.tag===3?a.stateNode.containerInfo:null;return}}}e.blockedOn=null}function p$(e){if(e.blockedOn!==null)return!1;for(var t=e.targetContainers;0<t.length;){var a=Jp(e.nativeEvent);if(a===null){a=e.nativeEvent;var l=new a.constructor(a.type,a),n=l;jd!==null&&console.error("Expected currently replaying event to be null. This error is likely caused by a bug in React. Please file an issue."),jd=n,a.target.dispatchEvent(l),jd===null&&console.error("Expected currently replaying event to not be null. This error is likely caused by a bug in React. Please file an issue."),jd=null}else return t=Do(a),t!==null&&RP(t),e.blockedOn=a,!1;t.shift()}return!0}function xP(e,t,a){p$(e)&&a.delete(t)}function TF(){bb=!1,Hr!==null&&p$(Hr)&&(Hr=null),Pr!==null&&p$(Pr)&&(Pr=null),Lr!==null&&p$(Lr)&&(Lr=null),vs.forEach(xP),Ys.forEach(xP)}function h$(e,t){e.blockedOn===t&&(e.blockedOn=null,bb||(bb=!0,tt.unstable_scheduleCallback(tt.unstable_NormalPriority,TF)))}function gP(e){Ru!==e&&(Ru=e,tt.unstable_scheduleCallback(tt.unstable_NormalPriority,function(){Ru===e&&(Ru=null);for(var t=0;t<e.length;t+=3){var a=e[t],l=e[t+1],n=e[t+2];if(typeof l!=="function")if(xp(l||a)===null)continue;else break;var r=Do(a);r!==null&&(e.splice(t,3),t-=3,a={pending:!0,data:n,method:a.method,action:l},Object.freeze(a),b1(r,a,l,n))}}))}function oi(e){function t(p){return h$(p,e)}Hr!==null&&h$(Hr,e),Pr!==null&&h$(Pr,e),Lr!==null&&h$(Lr,e),vs.forEach(t),Ys.forEach(t);for(var a=0;a<Ir.length;a++){var l=Ir[a];l.blockedOn===e&&(l.blockedOn=null)}for(;0<Ir.length&&(a=Ir[0],a.blockedOn===null);)JP(a),a.blockedOn===null&&Ir.shift();if(a=(e.ownerDocument||e).$$reactFormReplay,a!=null)for(l=0;l<a.length;l+=3){var n=a[l],r=a[l+1],d=n[Ma]||null;if(typeof r==="function")d||gP(a);else if(d){var s=null;if(r&&r.hasAttribute("formAction")){if(n=r,d=r[Ma]||null)s=d.formAction;else if(xp(n)!==null)continue}else s=d.action;typeof s==="function"?a[l+1]=s:(a.splice(l,3),l-=3),gP(a)}}}function XP(){function e(r){r.canIntercept&&r.info==="react-transition"&&r.intercept({handler:function(){return new Promise(function(d){return n=d})},focusReset:"manual",scroll:"manual"})}function t(){n!==null&&(n(),n=null),l||setTimeout(a,20)}function a(){if(!l&&!navigation.transition){var r=navigation.currentEntry;r&&r.url!=null&&navigation.navigate(r.url,{state:r.getState(),info:"react-transition",history:"replace"})}}if(typeof navigation==="object"){var l=!1,n=null;return navigation.addEventListener("navigate",e),navigation.addEventListener("navigatesuccess",t),navigation.addEventListener("navigateerror",t),setTimeout(a,100),function(){l=!0,navigation.removeEventListener("navigate",e),navigation.removeEventListener("navigatesuccess",t),navigation.removeEventListener("navigateerror",t),n!==null&&(n(),n=null)}}}function gp(e){this._internalRoot=e}function b$(e){this._internalRoot=e}function MP(e){e[er]&&(e._reactRootContainer?console.error("You are calling ReactDOMClient.createRoot() on a container that was previously passed to ReactDOM.render(). This is not supported."):console.error("You are calling ReactDOMClient.createRoot() on a container that has already been passed to createRoot() before. Instead, call root.render() on the existing root instead if you want to update it."))}typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart==="function"&&__REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(Error());var ni=null,Xp=null,ge=Object.assign,RF=Symbol.for("react.element"),Ro=Symbol.for("react.transitional.element"),ri=Symbol.for("react.portal"),ii=Symbol.for("react.fragment"),f$=Symbol.for("react.strict_mode"),Mp=Symbol.for("react.profiler"),qp=Symbol.for("react.consumer"),Zl=Symbol.for("react.context"),B$=Symbol.for("react.forward_ref"),Np=Symbol.for("react.suspense"),vp=Symbol.for("react.suspense_list"),A$=Symbol.for("react.memo"),za=Symbol.for("react.lazy"),Yp=Symbol.for("react.activity"),yF=Symbol.for("react.legacy_hidden"),SF=Symbol.for("react.memo_cache_sentinel"),Gp=Symbol.for("react.view_transition"),QF=Symbol.for("react.recoverable"),qP=Symbol.iterator,JF=Symbol.for("react.client.reference"),ta=Array.isArray,v=ji.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,it=Bb.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,xF=Object.freeze({pending:!1,data:null,method:null,action:null}),wp=[],Up=[],cn=-1,kn=de(null),Od=de(null),Wn=de(null),H$=de(null),zd=0,NP,vP,YP,GP,wP,UP,OP;il.__reactDisabledLog=!0;var Op,zP,zp=!1,Kp=new(typeof WeakMap==="function"?WeakMap:Map),Bl=null,yo=!1,Ql=Object.prototype.hasOwnProperty,jp=tt.unstable_scheduleCallback,gF=tt.unstable_cancelCallback,XF=tt.unstable_shouldYield,MF=tt.unstable_requestPaint,Gt=tt.unstable_now,qF=tt.unstable_getCurrentPriorityLevel,Vp=tt.unstable_ImmediatePriority,_p=tt.unstable_UserBlockingPriority,di=tt.unstable_NormalPriority,NF=tt.unstable_LowPriority,Zp=tt.unstable_IdlePriority,vF=tt.log,YF=tt.unstable_setDisableYieldValue,si=null,La=null,So=!1,Qo=typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u",ga=Math.clz32?Math.clz32:Q0,{log:GF,LN2:wF}=Math,P$=256,L$=262144,I$=4194304,Xa=2,kl=8,Jo=32,E$=268435456,$n=Math.random().toString(36).slice(2),ba="__reactFiber$"+$n,Ma="__reactProps$"+$n,er="__reactContainer$"+$n,KP="__reactEvents$"+$n,UF="__reactListeners$"+$n,OF="__reactHandles$"+$n,jP="__reactResources$"+$n,Kd="__reactMarker$"+$n,m$="__reactLoad$"+$n,VP=new Set,jr={},kp={},zF={button:!0,checkbox:!0,image:!0,hidden:!0,radio:!0,reset:!0,submit:!0},KF=RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),_P={},ZP={},lt=!1,jF=/[\n"\\]/g,kP=!1,WP=!1,e2=!1,t2=!1,a2=!1,l2=!1,o2=["value","defaultValue"],n2=!1,r2=/["'&<>\n\t]|^\s|\s$/,VF="address applet area article aside base basefont bgsound blockquote body br button caption center col colgroup dd details dir div dl dt embed fieldset figcaption figure footer form frame frameset h1 h2 h3 h4 h5 h6 head header hgroup hr html iframe img input isindex li link listing main marquee menu menuitem meta nav noembed noframes noscript object ol p param plaintext pre script section select source style summary table tbody td template textarea tfoot th thead title tr track ul wbr xmp".split(" "),i2="applet caption html table td th marquee object select template foreignObject desc title".split(" "),_F=i2.concat(["button"]),ZF="dd dt li option optgroup p rp rt".split(" "),d2={current:null,formTag:null,aTagInScope:null,buttonTagInScope:null,nobrTagInScope:null,pTagInButtonScope:null,listItemTagAutoclosing:null,dlItemTagAutoclosing:null,containerTagInScope:null,implicitRootScope:!1},C$={},Wp={animation:"animationDelay animationDirection animationDuration animationFillMode animationIterationCount animationName animationPlayState animationTimingFunction".split(" "),background:"backgroundAttachment backgroundClip backgroundColor backgroundImage backgroundOrigin backgroundPositionX backgroundPositionY backgroundRepeat backgroundSize".split(" "),backgroundPosition:["backgroundPositionX","backgroundPositionY"],border:"borderBottomColor borderBottomStyle borderBottomWidth borderImageOutset borderImageRepeat borderImageSlice borderImageSource borderImageWidth borderLeftColor borderLeftStyle borderLeftWidth borderRightColor borderRightStyle borderRightWidth borderTopColor borderTopStyle borderTopWidth".split(" "),borderBlock:"borderBlockEndColor borderBlockEndStyle borderBlockEndWidth borderBlockStartColor borderBlockStartStyle borderBlockStartWidth".split(" "),borderBlockColor:["borderBlockEndColor","borderBlockStartColor"],borderBlockEnd:["borderBlockEndColor","borderBlockEndStyle","borderBlockEndWidth"],borderBlockStart:["borderBlockStartColor","borderBlockStartStyle","borderBlockStartWidth"],borderBlockStyle:["borderBlockEndStyle","borderBlockStartStyle"],borderBlockWidth:["borderBlockEndWidth","borderBlockStartWidth"],borderBottom:["borderBottomColor","borderBottomStyle","borderBottomWidth"],borderColor:["borderBottomColor","borderLeftColor","borderRightColor","borderTopColor"],borderImage:["borderImageOutset","borderImageRepeat","borderImageSlice","borderImageSource","borderImageWidth"],borderInline:"borderInlineEndColor borderInlineEndStyle borderInlineEndWidth borderInlineStartColor borderInlineStartStyle borderInlineStartWidth".split(" "),borderInlineColor:["borderInlineEndColor","borderInlineStartColor"],borderInlineEnd:["borderInlineEndColor","borderInlineEndStyle","borderInlineEndWidth"],borderInlineStart:["borderInlineStartColor","borderInlineStartStyle","borderInlineStartWidth"],borderInlineStyle:["borderInlineEndStyle","borderInlineStartStyle"],borderInlineWidth:["borderInlineEndWidth","borderInlineStartWidth"],borderLeft:["borderLeftColor","borderLeftStyle","borderLeftWidth"],borderRadius:["borderBottomLeftRadius","borderBottomRightRadius","borderTopLeftRadius","borderTopRightRadius"],borderRight:["borderRightColor","borderRightStyle","borderRightWidth"],borderStyle:["borderBottomStyle","borderLeftStyle","borderRightStyle","borderTopStyle"],borderTop:["borderTopColor","borderTopStyle","borderTopWidth"],borderWidth:["borderBottomWidth","borderLeftWidth","borderRightWidth","borderTopWidth"],colorAdjust:["printColorAdjust"],columnRule:["columnRuleColor","columnRuleStyle","columnRuleWidth"],columns:["columnCount","columnWidth"],containIntrinsicSize:["containIntrinsicHeight","containIntrinsicWidth"],container:["containerName","containerType"],flex:["flexBasis","flexGrow","flexShrink"],flexFlow:["flexDirection","flexWrap"],font:"fontFamily fontFeatureSettings fontKerning fontLanguageOverride fontSize fontSizeAdjust fontStretch fontStyle fontVariant fontVariantAlternates fontVariantCaps fontVariantEastAsian fontVariantLigatures fontVariantNumeric fontVariantPosition fontWeight lineHeight".split(" "),fontSynthesis:["fontSynthesisPosition","fontSynthesisSmallCaps","fontSynthesisStyle","fontSynthesisWeight"],fontVariant:"fontVariantAlternates fontVariantCaps fontVariantEastAsian fontVariantLigatures fontVariantNumeric fontVariantPosition".split(" "),gap:["columnGap","rowGap"],grid:"gridAutoColumns gridAutoFlow gridAutoRows gridTemplateAreas gridTemplateColumns gridTemplateRows".split(" "),gridArea:["gridColumnEnd","gridColumnStart","gridRowEnd","gridRowStart"],gridColumn:["gridColumnEnd","gridColumnStart"],gridColumnGap:["columnGap"],gridGap:["columnGap","rowGap"],gridRow:["gridRowEnd","gridRowStart"],gridRowGap:["rowGap"],gridTemplate:["gridTemplateAreas","gridTemplateColumns","gridTemplateRows"],inset:["bottom","left","right","top"],insetBlock:["insetBlockEnd","insetBlockStart"],insetInline:["insetInlineEnd","insetInlineStart"],listStyle:["listStyleImage","listStylePosition","listStyleType"],margin:["marginBottom","marginLeft","marginRight","marginTop"],marginBlock:["marginBlockEnd","marginBlockStart"],marginInline:["marginInlineEnd","marginInlineStart"],marker:["markerEnd","markerMid","markerStart"],mask:"maskClip maskComposite maskImage maskMode maskOrigin maskPositionX maskPositionY maskRepeat maskSize".split(" "),maskPosition:["maskPositionX","maskPositionY"],offset:["offsetAnchor","offsetDistance","offsetPath","offsetPosition","offsetRotate"],outline:["outlineColor","outlineStyle","outlineWidth"],overflow:["overflowX","overflowY"],overscrollBehavior:["overscrollBehaviorX","overscrollBehaviorY"],padding:["paddingBottom","paddingLeft","paddingRight","paddingTop"],paddingBlock:["paddingBlockEnd","paddingBlockStart"],paddingInline:["paddingInlineEnd","paddingInlineStart"],pageBreakAfter:["breakAfter"],pageBreakBefore:["breakBefore"],pageBreakInside:["breakInside"],placeContent:["alignContent","justifyContent"],placeItems:["alignItems","justifyItems"],placeSelf:["alignSelf","justifySelf"],scrollMargin:["scrollMarginBottom","scrollMarginLeft","scrollMarginRight","scrollMarginTop"],scrollMarginBlock:["scrollMarginBlockEnd","scrollMarginBlockStart"],scrollMarginInline:["scrollMarginInlineEnd","scrollMarginInlineStart"],scrollPadding:["scrollPaddingBottom","scrollPaddingLeft","scrollPaddingRight","scrollPaddingTop"],scrollPaddingBlock:["scrollPaddingBlockEnd","scrollPaddingBlockStart"],scrollPaddingInline:["scrollPaddingInlineEnd","scrollPaddingInlineStart"],textDecoration:["textDecorationColor","textDecorationLine","textDecorationStyle","textDecorationThickness"],textEmphasis:["textEmphasisColor","textEmphasisStyle"],textWrap:["textWrapMode","textWrapStyle"],transition:["transitionBehavior","transitionDelay","transitionDuration","transitionProperty","transitionTimingFunction"],verticalAlign:["alignmentBaseline","baselineShift","baselineSource"],whiteSpace:["textWrapMode","whiteSpaceCollapse"],wordWrap:["overflowWrap"]},s2=/([A-Z])/g,c2=/^ms-/,kF=/^(?:webkit|moz|o)[A-Z]/,WF=/^-ms-/,eT=/-(.)/g,$2=/;\s*$/,ci={},eh={},u2=!1,D2=!1,p2=new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" ")),F$="http://www.w3.org/1998/Math/MathML",$i="http://www.w3.org/2000/svg",tT=new Map([["acceptCharset","accept-charset"],["htmlFor","for"],["httpEquiv","http-equiv"],["crossOrigin","crossorigin"],["accentHeight","accent-height"],["alignmentBaseline","alignment-baseline"],["arabicForm","arabic-form"],["baselineShift","baseline-shift"],["capHeight","cap-height"],["clipPath","clip-path"],["clipRule","clip-rule"],["colorInterpolation","color-interpolation"],["colorInterpolationFilters","color-interpolation-filters"],["colorProfile","color-profile"],["colorRendering","color-rendering"],["dominantBaseline","dominant-baseline"],["enableBackground","enable-background"],["fillOpacity","fill-opacity"],["fillRule","fill-rule"],["floodColor","flood-color"],["floodOpacity","flood-opacity"],["fontFamily","font-family"],["fontSize","font-size"],["fontSizeAdjust","font-size-adjust"],["fontStretch","font-stretch"],["fontStyle","font-style"],["fontVariant","font-variant"],["fontWeight","font-weight"],["glyphName","glyph-name"],["glyphOrientationHorizontal","glyph-orientation-horizontal"],["glyphOrientationVertical","glyph-orientation-vertical"],["horizAdvX","horiz-adv-x"],["horizOriginX","horiz-origin-x"],["imageRendering","image-rendering"],["letterSpacing","letter-spacing"],["lightingColor","lighting-color"],["markerEnd","marker-end"],["markerMid","marker-mid"],["markerStart","marker-start"],["maskType","mask-type"],["overlinePosition","overline-position"],["overlineThickness","overline-thickness"],["paintOrder","paint-order"],["panose-1","panose-1"],["pointerEvents","pointer-events"],["renderingIntent","rendering-intent"],["shapeRendering","shape-rendering"],["stopColor","stop-color"],["stopOpacity","stop-opacity"],["strikethroughPosition","strikethrough-position"],["strikethroughThickness","strikethrough-thickness"],["strokeDasharray","stroke-dasharray"],["strokeDashoffset","stroke-dashoffset"],["strokeLinecap","stroke-linecap"],["strokeLinejoin","stroke-linejoin"],["strokeMiterlimit","stroke-miterlimit"],["strokeOpacity","stroke-opacity"],["strokeWidth","stroke-width"],["textAnchor","text-anchor"],["textDecoration","text-decoration"],["textRendering","text-rendering"],["transformOrigin","transform-origin"],["underlinePosition","underline-position"],["underlineThickness","underline-thickness"],["unicodeBidi","unicode-bidi"],["unicodeRange","unicode-range"],["unitsPerEm","units-per-em"],["vAlphabetic","v-alphabetic"],["vHanging","v-hanging"],["vIdeographic","v-ideographic"],["vMathematical","v-mathematical"],["vectorEffect","vector-effect"],["vertAdvY","vert-adv-y"],["vertOriginX","vert-origin-x"],["vertOriginY","vert-origin-y"],["wordSpacing","word-spacing"],["writingMode","writing-mode"],["xmlnsXlink","xmlns:xlink"],["xHeight","x-height"]]),T$={accept:"accept",acceptcharset:"acceptCharset","accept-charset":"acceptCharset",accesskey:"accessKey",action:"action",allowfullscreen:"allowFullScreen",alt:"alt",as:"as",async:"async",autocapitalize:"autoCapitalize",autocomplete:"autoComplete",autocorrect:"autoCorrect",autofocus:"autoFocus",autoplay:"autoPlay",autosave:"autoSave",capture:"capture",cellpadding:"cellPadding",cellspacing:"cellSpacing",challenge:"challenge",charset:"charSet",checked:"checked",children:"children",cite:"cite",class:"className",classid:"classID",classname:"className",cols:"cols",colspan:"colSpan",content:"content",contenteditable:"contentEditable",contextmenu:"contextMenu",controls:"controls",controlslist:"controlsList",coords:"coords",credentialless:"credentialless",crossorigin:"crossOrigin",dangerouslysetinnerhtml:"dangerouslySetInnerHTML",data:"data",datetime:"dateTime",default:"default",defaultchecked:"defaultChecked",defaultvalue:"defaultValue",defer:"defer",dir:"dir",disabled:"disabled",disablepictureinpicture:"disablePictureInPicture",disableremoteplayback:"disableRemotePlayback",download:"download",draggable:"draggable",enctype:"encType",enterkeyhint:"enterKeyHint",fetchpriority:"fetchPriority",for:"htmlFor",form:"form",formmethod:"formMethod",formaction:"formAction",formenctype:"formEncType",formnovalidate:"formNoValidate",formtarget:"formTarget",frameborder:"frameBorder",headers:"headers",height:"height",hidden:"hidden",high:"high",href:"href",hreflang:"hrefLang",htmlfor:"htmlFor",httpequiv:"httpEquiv","http-equiv":"httpEquiv",icon:"icon",id:"id",imagesizes:"imageSizes",imagesrcset:"imageSrcSet",inert:"inert",innerhtml:"innerHTML",inputmode:"inputMode",integrity:"integrity",is:"is",itemid:"itemID",itemprop:"itemProp",itemref:"itemRef",itemscope:"itemScope",itemtype:"itemType",keyparams:"keyParams",keytype:"keyType",kind:"kind",label:"label",lang:"lang",list:"list",loop:"loop",low:"low",manifest:"manifest",marginwidth:"marginWidth",marginheight:"marginHeight",max:"max",maxlength:"maxLength",media:"media",mediagroup:"mediaGroup",method:"method",min:"min",minlength:"minLength",multiple:"multiple",muted:"muted",name:"name",nomodule:"noModule",nonce:"nonce",novalidate:"noValidate",open:"open",optimum:"optimum",pattern:"pattern",placeholder:"placeholder",playsinline:"playsInline",poster:"poster",preload:"preload",profile:"profile",radiogroup:"radioGroup",readonly:"readOnly",referrerpolicy:"referrerPolicy",rel:"rel",required:"required",reversed:"reversed",role:"role",rows:"rows",rowspan:"rowSpan",sandbox:"sandbox",scope:"scope",scoped:"scoped",scrolling:"scrolling",seamless:"seamless",selected:"selected",shape:"shape",size:"size",sizes:"sizes",span:"span",spellcheck:"spellCheck",src:"src",srcdoc:"srcDoc",srclang:"srcLang",srcset:"srcSet",start:"start",step:"step",style:"style",summary:"summary",tabindex:"tabIndex",target:"target",title:"title",type:"type",usemap:"useMap",value:"value",width:"width",wmode:"wmode",wrap:"wrap",about:"about",accentheight:"accentHeight","accent-height":"accentHeight",accumulate:"accumulate",additive:"additive",alignmentbaseline:"alignmentBaseline","alignment-baseline":"alignmentBaseline",allowreorder:"allowReorder",alphabetic:"alphabetic",amplitude:"amplitude",arabicform:"arabicForm","arabic-form":"arabicForm",ascent:"ascent",attributename:"attributeName",attributetype:"attributeType",autoreverse:"autoReverse",azimuth:"azimuth",basefrequency:"baseFrequency",baselineshift:"baselineShift","baseline-shift":"baselineShift",baseprofile:"baseProfile",bbox:"bbox",begin:"begin",bias:"bias",by:"by",calcmode:"calcMode",capheight:"capHeight","cap-height":"capHeight",clip:"clip",clippath:"clipPath","clip-path":"clipPath",clippathunits:"clipPathUnits",cliprule:"clipRule","clip-rule":"clipRule",color:"color",colorinterpolation:"colorInterpolation","color-interpolation":"colorInterpolation",colorinterpolationfilters:"colorInterpolationFilters","color-interpolation-filters":"colorInterpolationFilters",colorprofile:"colorProfile","color-profile":"colorProfile",colorrendering:"colorRendering","color-rendering":"colorRendering",contentscripttype:"contentScriptType",contentstyletype:"contentStyleType",cursor:"cursor",cx:"cx",cy:"cy",d:"d",datatype:"datatype",decelerate:"decelerate",descent:"descent",diffuseconstant:"diffuseConstant",direction:"direction",display:"display",divisor:"divisor",dominantbaseline:"dominantBaseline","dominant-baseline":"dominantBaseline",dur:"dur",dx:"dx",dy:"dy",edgemode:"edgeMode",elevation:"elevation",enablebackground:"enableBackground","enable-background":"enableBackground",end:"end",exponent:"exponent",externalresourcesrequired:"externalResourcesRequired",fill:"fill",fillopacity:"fillOpacity","fill-opacity":"fillOpacity",fillrule:"fillRule","fill-rule":"fillRule",filter:"filter",filterres:"filterRes",filterunits:"filterUnits",floodopacity:"floodOpacity","flood-opacity":"floodOpacity",floodcolor:"floodColor","flood-color":"floodColor",focusable:"focusable",fontfamily:"fontFamily","font-family":"fontFamily",fontsize:"fontSize","font-size":"fontSize",fontsizeadjust:"fontSizeAdjust","font-size-adjust":"fontSizeAdjust",fontstretch:"fontStretch","font-stretch":"fontStretch",fontstyle:"fontStyle","font-style":"fontStyle",fontvariant:"fontVariant","font-variant":"fontVariant",fontweight:"fontWeight","font-weight":"fontWeight",format:"format",from:"from",fx:"fx",fy:"fy",g1:"g1",g2:"g2",glyphname:"glyphName","glyph-name":"glyphName",glyphorientationhorizontal:"glyphOrientationHorizontal","glyph-orientation-horizontal":"glyphOrientationHorizontal",glyphorientationvertical:"glyphOrientationVertical","glyph-orientation-vertical":"glyphOrientationVertical",glyphref:"glyphRef",gradienttransform:"gradientTransform",gradientunits:"gradientUnits",hanging:"hanging",horizadvx:"horizAdvX","horiz-adv-x":"horizAdvX",horizoriginx:"horizOriginX","horiz-origin-x":"horizOriginX",ideographic:"ideographic",imagerendering:"imageRendering","image-rendering":"imageRendering",in2:"in2",in:"in",inlist:"inlist",intercept:"intercept",k1:"k1",k2:"k2",k3:"k3",k4:"k4",k:"k",kernelmatrix:"kernelMatrix",kernelunitlength:"kernelUnitLength",kerning:"kerning",keypoints:"keyPoints",keysplines:"keySplines",keytimes:"keyTimes",lengthadjust:"lengthAdjust",letterspacing:"letterSpacing","letter-spacing":"letterSpacing",lightingcolor:"lightingColor","lighting-color":"lightingColor",limitingconeangle:"limitingConeAngle",local:"local",markerend:"markerEnd","marker-end":"markerEnd",markerheight:"markerHeight",markermid:"markerMid","marker-mid":"markerMid",markerstart:"markerStart","marker-start":"markerStart",markerunits:"markerUnits",markerwidth:"markerWidth",mask:"mask",maskcontentunits:"maskContentUnits",masktype:"maskType",maskunits:"maskUnits",mathematical:"mathematical",mode:"mode",numoctaves:"numOctaves",offset:"offset",opacity:"opacity",operator:"operator",order:"order",orient:"orient",orientation:"orientation",origin:"origin",overflow:"overflow",overlineposition:"overlinePosition","overline-position":"overlinePosition",overlinethickness:"overlineThickness","overline-thickness":"overlineThickness",paintorder:"paintOrder","paint-order":"paintOrder",panose1:"panose1","panose-1":"panose1",pathlength:"pathLength",patterncontentunits:"patternContentUnits",patterntransform:"patternTransform",patternunits:"patternUnits",pointerevents:"pointerEvents","pointer-events":"pointerEvents",points:"points",pointsatx:"pointsAtX",pointsaty:"pointsAtY",pointsatz:"pointsAtZ",popover:"popover",popovertarget:"popoverTarget",popovertargetaction:"popoverTargetAction",prefix:"prefix",preservealpha:"preserveAlpha",preserveaspectratio:"preserveAspectRatio",primitiveunits:"primitiveUnits",property:"property",r:"r",radius:"radius",refx:"refX",refy:"refY",renderingintent:"renderingIntent","rendering-intent":"renderingIntent",repeatcount:"repeatCount",repeatdur:"repeatDur",requiredextensions:"requiredExtensions",requiredfeatures:"requiredFeatures",resource:"resource",restart:"restart",result:"result",results:"results",rotate:"rotate",rx:"rx",ry:"ry",scale:"scale",security:"security",seed:"seed",shaperendering:"shapeRendering","shape-rendering":"shapeRendering",slope:"slope",spacing:"spacing",specularconstant:"specularConstant",specularexponent:"specularExponent",speed:"speed",spreadmethod:"spreadMethod",startoffset:"startOffset",stddeviation:"stdDeviation",stemh:"stemh",stemv:"stemv",stitchtiles:"stitchTiles",stopcolor:"stopColor","stop-color":"stopColor",stopopacity:"stopOpacity","stop-opacity":"stopOpacity",strikethroughposition:"strikethroughPosition","strikethrough-position":"strikethroughPosition",strikethroughthickness:"strikethroughThickness","strikethrough-thickness":"strikethroughThickness",string:"string",stroke:"stroke",strokedasharray:"strokeDasharray","stroke-dasharray":"strokeDasharray",strokedashoffset:"strokeDashoffset","stroke-dashoffset":"strokeDashoffset",strokelinecap:"strokeLinecap","stroke-linecap":"strokeLinecap",strokelinejoin:"strokeLinejoin","stroke-linejoin":"strokeLinejoin",strokemiterlimit:"strokeMiterlimit","stroke-miterlimit":"strokeMiterlimit",strokewidth:"strokeWidth","stroke-width":"strokeWidth",strokeopacity:"strokeOpacity","stroke-opacity":"strokeOpacity",suppresscontenteditablewarning:"suppressContentEditableWarning",suppresshydrationwarning:"suppressHydrationWarning",surfacescale:"surfaceScale",systemlanguage:"systemLanguage",tablevalues:"tableValues",targetx:"targetX",targety:"targetY",textanchor:"textAnchor","text-anchor":"textAnchor",textdecoration:"textDecoration","text-decoration":"textDecoration",textlength:"textLength",textrendering:"textRendering","text-rendering":"textRendering",to:"to",transform:"transform",transformorigin:"transformOrigin","transform-origin":"transformOrigin",typeof:"typeof",u1:"u1",u2:"u2",underlineposition:"underlinePosition","underline-position":"underlinePosition",underlinethickness:"underlineThickness","underline-thickness":"underlineThickness",unicode:"unicode",unicodebidi:"unicodeBidi","unicode-bidi":"unicodeBidi",unicoderange:"unicodeRange","unicode-range":"unicodeRange",unitsperem:"unitsPerEm","units-per-em":"unitsPerEm",unselectable:"unselectable",valphabetic:"vAlphabetic","v-alphabetic":"vAlphabetic",values:"values",vectoreffect:"vectorEffect","vector-effect":"vectorEffect",version:"version",vertadvy:"vertAdvY","vert-adv-y":"vertAdvY",vertoriginx:"vertOriginX","vert-origin-x":"vertOriginX",vertoriginy:"vertOriginY","vert-origin-y":"vertOriginY",vhanging:"vHanging","v-hanging":"vHanging",videographic:"vIdeographic","v-ideographic":"vIdeographic",viewbox:"viewBox",viewtarget:"viewTarget",visibility:"visibility",vmathematical:"vMathematical","v-mathematical":"vMathematical",vocab:"vocab",widths:"widths",wordspacing:"wordSpacing","word-spacing":"wordSpacing",writingmode:"writingMode","writing-mode":"writingMode",x1:"x1",x2:"x2",x:"x",xchannelselector:"xChannelSelector",xheight:"xHeight","x-height":"xHeight",xlinkactuate:"xlinkActuate","xlink:actuate":"xlinkActuate",xlinkarcrole:"xlinkArcrole","xlink:arcrole":"xlinkArcrole",xlinkhref:"xlinkHref","xlink:href":"xlinkHref",xlinkrole:"xlinkRole","xlink:role":"xlinkRole",xlinkshow:"xlinkShow","xlink:show":"xlinkShow",xlinktitle:"xlinkTitle","xlink:title":"xlinkTitle",xlinktype:"xlinkType","xlink:type":"xlinkType",xmlbase:"xmlBase","xml:base":"xmlBase",xmllang:"xmlLang","xml:lang":"xmlLang",xmlns:"xmlns","xml:space":"xmlSpace",xmlnsxlink:"xmlnsXlink","xmlns:xlink":"xmlnsXlink",xmlspace:"xmlSpace",y1:"y1",y2:"y2",y:"y",ychannelselector:"yChannelSelector",z:"z",zoomandpan:"zoomAndPan"},h2={"aria-current":0,"aria-description":0,"aria-details":0,"aria-disabled":0,"aria-hidden":0,"aria-invalid":0,"aria-keyshortcuts":0,"aria-label":0,"aria-roledescription":0,"aria-autocomplete":0,"aria-checked":0,"aria-expanded":0,"aria-haspopup":0,"aria-level":0,"aria-modal":0,"aria-multiline":0,"aria-multiselectable":0,"aria-orientation":0,"aria-placeholder":0,"aria-pressed":0,"aria-readonly":0,"aria-required":0,"aria-selected":0,"aria-sort":0,"aria-valuemax":0,"aria-valuemin":0,"aria-valuenow":0,"aria-valuetext":0,"aria-atomic":0,"aria-busy":0,"aria-live":0,"aria-relevant":0,"aria-dropeffect":0,"aria-grabbed":0,"aria-activedescendant":0,"aria-colcount":0,"aria-colindex":0,"aria-colspan":0,"aria-controls":0,"aria-describedby":0,"aria-errormessage":0,"aria-flowto":0,"aria-labelledby":0,"aria-owns":0,"aria-posinset":0,"aria-rowcount":0,"aria-rowindex":0,"aria-rowspan":0,"aria-setsize":0,"aria-braillelabel":0,"aria-brailleroledescription":0,"aria-colindextext":0,"aria-rowindextext":0},ui={},aT=RegExp("^(aria)-[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),lT=RegExp("^(aria)[A-Z][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),b2=!1,qa={},f2=/^on./,oT=/^on[^A-Z]/,nT=RegExp("^(aria)-[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),rT=RegExp("^(aria)[A-Z][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),iT=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i,jd=null,Di=null,pi=null,th=!1,xo=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),ah=!1;if(xo)try{var Vd={};Object.defineProperty(Vd,"passive",{get:function(){ah=!0}}),window.addEventListener("test",Vd,Vd),window.removeEventListener("test",Vd,Vd)}catch(e){ah=!1}var tr=null,lh=null,R$=null,ar={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},y$=ya(ar),_d=ge({},ar,{view:0,detail:0}),dT=ya(_d),oh,nh,Zd,S$=ge({},_d,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:ID,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){if("movementX"in e)return e.movementX;return e!==Zd&&(Zd&&e.type==="mousemove"?(oh=e.screenX-Zd.screenX,nh=e.screenY-Zd.screenY):nh=oh=0,Zd=e),oh},movementY:function(e){return"movementY"in e?e.movementY:nh}}),B2=ya(S$),sT=ge({},S$,{dataTransfer:0}),cT=ya(sT),$T=ge({},_d,{relatedTarget:0}),rh=ya($T),uT=ge({},ar,{animationName:0,elapsedTime:0,pseudoElement:0}),DT=ya(uT),pT=ge({},ar,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),hT=ya(pT),bT=ge({},ar,{data:0}),A2=ya(bT),fT=A2,BT={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},AT={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},HT={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"},PT=ge({},_d,{key:function(e){if(e.key){var t=BT[e.key]||e.key;if(t!=="Unidentified")return t}return e.type==="keypress"?(e=dc(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?AT[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:ID,charCode:function(e){return e.type==="keypress"?dc(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?dc(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),LT=ya(PT),IT=ge({},S$,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),H2=ya(IT),ET=ge({},ar,{submitter:0}),mT=ya(ET),CT=ge({},_d,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:ID}),FT=ya(CT),TT=ge({},ar,{propertyName:0,elapsedTime:0,pseudoElement:0}),RT=ya(TT),yT=ge({},S$,{deltaX:function(e){return"deltaX"in e?e.deltaX:("wheelDeltaX"in e)?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:("wheelDeltaY"in e)?-e.wheelDeltaY:("wheelDelta"in e)?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),ST=ya(yT),QT=ge({},ar,{newState:0,oldState:0,source:0}),JT=ya(QT),xT=[9,13,27,32],P2=229,ih=xo&&"CompositionEvent"in window,kd=null;xo&&"documentMode"in document&&(kd=document.documentMode);var gT=xo&&"TextEvent"in window&&!kd,L2=xo&&(!ih||kd&&8<kd&&11>=kd),I2=32,E2=String.fromCharCode(I2),m2=!1,hi=!1,XT={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0},Wd=null,es=null,C2=!1;xo&&(C2=RC("input")&&(!document.documentMode||9<document.documentMode));var Na=typeof Object.is==="function"?Object.is:gC,MT=xo&&"documentMode"in document&&11>=document.documentMode,bi=null,dh=null,ts=null,sh=!1,fi={animationend:Jr("Animation","AnimationEnd"),animationiteration:Jr("Animation","AnimationIteration"),animationstart:Jr("Animation","AnimationStart"),transitionrun:Jr("Transition","TransitionRun"),transitionstart:Jr("Transition","TransitionStart"),transitioncancel:Jr("Transition","TransitionCancel"),transitionend:Jr("Transition","TransitionEnd")},ch={},F2={};xo&&(F2=document.createElement("div").style,("AnimationEvent"in window)||(delete fi.animationend.animation,delete fi.animationiteration.animation,delete fi.animationstart.animation),("TransitionEvent"in window)||delete fi.transitionend.transition);var T2=xr("animationend"),R2=xr("animationiteration"),y2=xr("animationstart"),qT=xr("transitionrun"),NT=xr("transitionstart"),vT=xr("transitioncancel"),S2=xr("transitionend"),Q2=new Map,$h="abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");$h.push("scrollEnd");var YT=0,J2=0;if(typeof performance==="object"&&typeof performance.now==="function")var GT=performance,x2=function(){return GT.now()};else{var wT=Date;x2=function(){return wT.now()}}var uh=typeof reportError==="function"?reportError:function(e){if(typeof window==="object"&&typeof window.ErrorEvent==="function"){var t=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof e==="object"&&e!==null&&typeof e.message==="string"?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process==="object"&&typeof process.emit==="function"){process.emit("uncaughtException",e);return}console.error(e)},UT="This object has been omitted by React in the console log to avoid sending too much data from the server. Try logging smaller or more specific objects.",Q$=0,Dh=1,ph=2,hh=3,Jl=100,J$="- ",x$="+ ",g2="  ",It=typeof console<"u"&&typeof console.timeStamp==="function"&&typeof performance<"u"&&typeof performance.measure==="function",Ka="Components ⚛",we="Scheduler ⚛",ze="Blocking",lr=!1,un={color:"primary",properties:null,tooltipText:"",track:Ka},or={start:-0,end:-0,detail:{devtools:un}},OT=["Changed Props",""],X2="This component received deeply equal props. It might benefit from useMemo or the React Compiler in its owner.",zT=["Changed Props",X2],as=1,Dn=2,xl=[],Bi=0,bh=0,nr={};Object.freeze(nr);var pn=null,Ai=null,Ee=0,KT=1,Xe=2,Ia=8,Wl=16,M2=32,q2=!1;try{var N2=Object.preventExtensions({})}catch(e){q2=!0}var fh=new WeakMap,Hi=[],Pi=0,g$=null,ls=0,gl=[],Xl=0,Vr=null,hn=1,bn="",sa=null,Ht=null,Me=!1,go=!1,Al=null,rr=null,Ml=!1,Bh=Error("Hydration Mismatch Exception: This is not a real error, and should not leak into userspace. If you're seeing this, it's likely a bug in React."),Ah=de(null),Hh=de(null),v2={},X$=null,Li=null,Ii=!1,jT=typeof AbortController<"u"?AbortController:function(){var e=[],t=this.signal={aborted:!1,addEventListener:function(a,l){e.push(l)}};this.abort=function(){t.aborted=!0,e.forEach(function(a){return a()})}},VT=tt.unstable_scheduleCallback,_T=tt.unstable_NormalPriority,Vt={$$typeof:Zl,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0,_currentRenderer:null,_currentRenderer2:null},os=null,wt=tt.unstable_now,M$=console.createTask?console.createTask:function(){return null},ns=1,q$=2,ca=-0,fn=-0,eo=-0,Bn=null,va=-1.1,_r=-0,Tt=-0,Ae=-1.1,Le=-1.1,Ct=null,Mt=!1,ir=-0,Xo=-1.1,rs=null,dr=0,Ph=null,Lh=null,Zr=-1.1,is=null,Ei=-1.1,N$=-1.1,to=-0,An=-1.1,ql=-1.1,Ih=0,ds=null,Y2=null,G2=null,sr=-1.1,kr=null,cr=-1.1,v$=-1.1,Eh=-0,mh=-0,Wr=0,ja=null,w2=0,ss=-1.1,Y$=!1,G$=!1,cs=null,Ch=0,$r=0,mi=null,U2=v.S;v.S=function(e,t){if(YL=Gt(),typeof t==="object"&&t!==null&&typeof t.then==="function"){if(0>An&&0>ql){An=wt();var a=Nd(),l=qd();if(a!==cr||l!==kr)cr=-1.1;sr=a,kr=l}YC(e,t)}if(os!==null)for(a=vi;a!==null;)hB(a,os),a=a.next;if(a=e.types,a!==null){for(l=vi;l!==null;)hB(l,a),l=l.next;if($r!==0){l=os,l===null&&(l=os=[]);for(var n=0;n<a.length;n++){var r=a[n];l.indexOf(r)===-1&&l.push(r)}}}U2!==null&&U2(e,t)};var e0=de(null),ao={recordUnsafeLifecycleWarnings:function(){},flushPendingUnsafeLifecycleWarnings:function(){},recordLegacyContextWarning:function(){},flushLegacyContextWarning:function(){},discardPendingWarnings:function(){}},$s=[],us=[],Ds=[],ps=[],hs=[],bs=[],t0=new Set;ao.recordUnsafeLifecycleWarnings=function(e,t){t0.has(e.type)||(typeof t.componentWillMount==="function"&&t.componentWillMount.__suppressDeprecationWarning!==!0&&$s.push(e),e.mode&Ia&&typeof t.UNSAFE_componentWillMount==="function"&&us.push(e),typeof t.componentWillReceiveProps==="function"&&t.componentWillReceiveProps.__suppressDeprecationWarning!==!0&&Ds.push(e),e.mode&Ia&&typeof t.UNSAFE_componentWillReceiveProps==="function"&&ps.push(e),typeof t.componentWillUpdate==="function"&&t.componentWillUpdate.__suppressDeprecationWarning!==!0&&hs.push(e),e.mode&Ia&&typeof t.UNSAFE_componentWillUpdate==="function"&&bs.push(e))},ao.flushPendingUnsafeLifecycleWarnings=function(){var e=new Set;0<$s.length&&($s.forEach(function(s){e.add(x(s)||"Component"),t0.add(s.type)}),$s=[]);var t=new Set;0<us.length&&(us.forEach(function(s){t.add(x(s)||"Component"),t0.add(s.type)}),us=[]);var a=new Set;0<Ds.length&&(Ds.forEach(function(s){a.add(x(s)||"Component"),t0.add(s.type)}),Ds=[]);var l=new Set;0<ps.length&&(ps.forEach(function(s){l.add(x(s)||"Component"),t0.add(s.type)}),ps=[]);var n=new Set;0<hs.length&&(hs.forEach(function(s){n.add(x(s)||"Component"),t0.add(s.type)}),hs=[]);var r=new Set;if(0<bs.length&&(bs.forEach(function(s){r.add(x(s)||"Component"),t0.add(s.type)}),bs=[]),0<t.size){var d=R(t);console.error(`Using UNSAFE_componentWillMount in strict mode is not recommended and may indicate bugs in your code. See https://react.dev/link/unsafe-component-lifecycles for details.

* Move code with side effects to componentDidMount, and set initial state in the constructor.

Please update the following components: %s`,d)}0<l.size&&(d=R(l),console.error(`Using UNSAFE_componentWillReceiveProps in strict mode is not recommended and may indicate bugs in your code. See https://react.dev/link/unsafe-component-lifecycles for details.

* Move data fetching code or side effects to componentDidUpdate.
* If you're updating state whenever props change, refactor your code to use memoization techniques or move it to static getDerivedStateFromProps. Learn more at: https://react.dev/link/derived-state

Please update the following components: %s`,d)),0<r.size&&(d=R(r),console.error(`Using UNSAFE_componentWillUpdate in strict mode is not recommended and may indicate bugs in your code. See https://react.dev/link/unsafe-component-lifecycles for details.

* Move data fetching code or side effects to componentDidUpdate.

Please update the following components: %s`,d)),0<e.size&&(d=R(e),console.warn(`componentWillMount has been renamed, and is not recommended for use. See https://react.dev/link/unsafe-component-lifecycles for details.

* Move code with side effects to componentDidMount, and set initial state in the constructor.
* Rename componentWillMount to UNSAFE_componentWillMount to suppress this warning in non-strict mode. In React 18.x, only the UNSAFE_ name will work. To rename all deprecated lifecycles to their new names, you can run \`npx react-codemod rename-unsafe-lifecycles\` in your project source folder.

Please update the following components: %s`,d)),0<a.size&&(d=R(a),console.warn(`componentWillReceiveProps has been renamed, and is not recommended for use. See https://react.dev/link/unsafe-component-lifecycles for details.

* Move data fetching code or side effects to componentDidUpdate.
* If you're updating state whenever props change, refactor your code to use memoization techniques or move it to static getDerivedStateFromProps. Learn more at: https://react.dev/link/derived-state
* Rename componentWillReceiveProps to UNSAFE_componentWillReceiveProps to suppress this warning in non-strict mode. In React 18.x, only the UNSAFE_ name will work. To rename all deprecated lifecycles to their new names, you can run \`npx react-codemod rename-unsafe-lifecycles\` in your project source folder.

Please update the following components: %s`,d)),0<n.size&&(d=R(n),console.warn(`componentWillUpdate has been renamed, and is not recommended for use. See https://react.dev/link/unsafe-component-lifecycles for details.

* Move data fetching code or side effects to componentDidUpdate.
* Rename componentWillUpdate to UNSAFE_componentWillUpdate to suppress this warning in non-strict mode. In React 18.x, only the UNSAFE_ name will work. To rename all deprecated lifecycles to their new names, you can run \`npx react-codemod rename-unsafe-lifecycles\` in your project source folder.

Please update the following components: %s`,d))};var w$=new Map,O2=new Set;ao.recordLegacyContextWarning=function(e,t){var a=null;for(var l=e;l!==null;)l.mode&Ia&&(a=l),l=l.return;a===null?console.error("Expected to find a StrictMode component in a strict mode tree. This error is likely caused by a bug in React. Please file an issue."):!O2.has(e.type)&&(l=w$.get(a),e.type.contextTypes!=null||e.type.childContextTypes!=null||t!==null&&typeof t.getChildContext==="function")&&(l===void 0&&(l=[],w$.set(a,l)),l.push(e))},ao.flushLegacyContextWarning=function(){w$.forEach(function(e){if(e.length!==0){var t=e[0],a=new Set;e.forEach(function(n){a.add(x(n)||"Component"),O2.add(n.type)});var l=R(a);te(t,function(){console.error(`Legacy context API has been detected within a strict-mode tree.

The old API will be supported in all 16.x releases, but applications using it should migrate to the new version.

Please update the following components: %s

Learn more about this warning here: https://react.dev/link/legacy-context`,l)})}})},ao.discardPendingWarnings=function(){$s=[],us=[],Ds=[],ps=[],hs=[],bs=[],w$=new Map};var ZT="",z2={react_stack_bottom_frame:function(e,t,a){var l=yo;yo=!0;try{return e(t,a)}finally{yo=l}}},Fh=z2.react_stack_bottom_frame.bind(z2),K2={react_stack_bottom_frame:function(e){var t=yo;yo=!0;try{return e.render()}finally{yo=t}}},j2=K2.react_stack_bottom_frame.bind(K2),V2={react_stack_bottom_frame:function(e,t){try{t.componentDidMount()}catch(a){rt(e,e.return,a)}}},Th=V2.react_stack_bottom_frame.bind(V2),_2={react_stack_bottom_frame:function(e,t,a,l,n){try{t.componentDidUpdate(a,l,n)}catch(r){rt(e,e.return,r)}}},Z2=_2.react_stack_bottom_frame.bind(_2),k2={react_stack_bottom_frame:function(e,t){var a=t.stack;e.componentDidCatch(t.value,{componentStack:a!==null?a:""})}},kT=k2.react_stack_bottom_frame.bind(k2),W2={react_stack_bottom_frame:function(e,t,a){try{a.componentWillUnmount()}catch(l){rt(e,t,l)}}},eL=W2.react_stack_bottom_frame.bind(W2),tL={react_stack_bottom_frame:function(e){var t=e.create;return e=e.inst,t=t(),e.destroy=t}},WT=tL.react_stack_bottom_frame.bind(tL),aL={react_stack_bottom_frame:function(e,t,a){try{a()}catch(l){rt(e,t,l)}}},eR=aL.react_stack_bottom_frame.bind(aL),lL={react_stack_bottom_frame:function(e){var t=e._init;return t(e._payload)}},tR=lL.react_stack_bottom_frame.bind(lL),Ci=Error("Suspense Exception: This is not a real error! It's an implementation detail of `use` to interrupt the current render. You must either rethrow it immediately, or move the `use` call outside of the `try/catch` block. Capturing without rethrowing will lead to unexpected behavior.\n\nTo handle async errors, wrap your component in an error boundary, or call the promise's `.catch` method and pass the result to `use`."),Rh=Error("Suspense Exception: This is not a real error, and should not leak into userspace. If you're seeing this, it's likely a bug in React."),U$=Error("Suspense Exception: This is not a real error! It's an implementation detail of `useActionState` to interrupt the current render. You must either rethrow it immediately, or move the `useActionState` call outside of the `try/catch` block. Capturing without rethrowing will lead to unexpected behavior.\n\nTo handle async errors, wrap your component in an error boundary."),O$={then:function(){console.error('Internal React error: A listener was unexpectedly attached to a "noop" thenable. This is a bug in React. Please file an issue.')}},a0=null,z$=null,yh=!1,l0=null,fs=!1,Fi=null,Bs=0,Ue=null,Sh,oL=Sh=!1,nL={},rL={},iL={};S=function(e,t,a){if(a!==null&&typeof a==="object"&&a._store&&(!a._store.validated&&a.key==null||a._store.validated===2)){if(typeof a._store!=="object")throw Error("React Component in warnForMissingKey should have a _store. This error is likely caused by a bug in React. Please file an issue.");a._store.validated=1;var l=x(e),n=l||"null";if(!nL[n]){nL[n]=!0,a=a._owner,e=e._debugOwner;var r="";e&&typeof e.tag==="number"&&(n=x(e))&&(r=`

Check the render method of \``+n+"`."),r||l&&(r=`

Check the top-level render call using <`+l+">.");var d="";a!=null&&e!==a&&(l=null,typeof a.tag==="number"?l=x(a):typeof a.name==="string"&&(l=a.name),l&&(d=" It was passed a child from "+l+".")),te(t,function(){console.error('Each child in a list should have a unique "key" prop.%s%s See https://react.dev/link/warning-keys for more information.',r,d)})}}};var o0=RB(!0),dL=RB(!1),sL=0,cL=1,$L=2,Qh=3,ur=!1,uL=!1,Jh=null,xh=!1,Dr=de(null),K$=de(0),fa=de(null),Ea=null,Ti=1,As=2,Ba=de(0),Hs=0,Nl=1,Ya=2,Hl=4,ma=8,Ri,DL=new Set,pL=new Set,gh=new Set,hL=new Set,Hn=0,Fe=null,bt=null,_t=null,j$=!1,yi=!1,n0=!1,V$=0,Ps=0,Mo=null,aR=0,lR=25,M=null,vl=null,Pn=-1,Ls=!1,_$={readContext:mt,use:Kn,useCallback:vt,useContext:vt,useEffect:vt,useImperativeHandle:vt,useLayoutEffect:vt,useInsertionEffect:vt,useMemo:vt,useReducer:vt,useRef:vt,useState:vt,useDebugValue:vt,useDeferredValue:vt,useTransition:vt,useSyncExternalStore:vt,useId:vt,useHostTransitionStatus:vt,useFormState:vt,useActionState:vt,useOptimistic:vt,useMemoCache:vt,useCacheRefresh:vt,useEffectEvent:vt},Xh=null,bL=null,Mh=null,fL=null,qo=null,lo=null,Z$=null;Xh={readContext:function(e){return mt(e)},use:Kn,useCallback:function(e,t){return M="useCallback",Ge(),G0(t),u1(e,t)},useContext:function(e){return M="useContext",Ge(),mt(e)},useEffect:function(e,t){return M="useEffect",Ge(),G0(t),vc(e,t)},useImperativeHandle:function(e,t,a){return M="useImperativeHandle",Ge(),G0(a),$1(e,t,a)},useInsertionEffect:function(e,t){M="useInsertionEffect",Ge(),G0(t),Gr(4,Ya,e,t)},useLayoutEffect:function(e,t){return M="useLayoutEffect",Ge(),G0(t),c1(e,t)},useMemo:function(e,t){M="useMemo",Ge(),G0(t);var a=v.H;v.H=qo;try{return D1(e,t)}finally{v.H=a}},useReducer:function(e,t,a){M="useReducer",Ge();var l=v.H;v.H=qo;try{return t1(e,t,a)}finally{v.H=l}},useRef:function(e){return M="useRef",Ge(),d1(e)},useState:function(e){M="useState",Ge();var t=v.H;v.H=qo;try{return n1(e)}finally{v.H=t}},useDebugValue:function(){M="useDebugValue",Ge()},useDeferredValue:function(e,t){return M="useDeferredValue",Ge(),p1(e,t)},useTransition:function(){return M="useTransition",Ge(),f1()},useSyncExternalStore:function(e,t,a){return M="useSyncExternalStore",Ge(),l1(e,t,a)},useId:function(){return M="useId",Ge(),B1()},useFormState:function(e,t){return M="useFormState",Ge(),gc(),U0(e,t)},useActionState:function(e,t){return M="useActionState",Ge(),U0(e,t)},useOptimistic:function(e){return M="useOptimistic",Ge(),r1(e)},useHostTransitionStatus:wr,useMemoCache:Yr,useCacheRefresh:function(){return M="useCacheRefresh",Ge(),A1()},useEffectEvent:function(e){return M="useEffectEvent",Ge(),s1(e)}},bL={readContext:function(e){return mt(e)},use:Kn,useCallback:function(e,t){return M="useCallback",U(),u1(e,t)},useContext:function(e){return M="useContext",U(),mt(e)},useEffect:function(e,t){return M="useEffect",U(),vc(e,t)},useImperativeHandle:function(e,t,a){return M="useImperativeHandle",U(),$1(e,t,a)},useInsertionEffect:function(e,t){M="useInsertionEffect",U(),Gr(4,Ya,e,t)},useLayoutEffect:function(e,t){return M="useLayoutEffect",U(),c1(e,t)},useMemo:function(e,t){M="useMemo",U();var a=v.H;v.H=qo;try{return D1(e,t)}finally{v.H=a}},useReducer:function(e,t,a){M="useReducer",U();var l=v.H;v.H=qo;try{return t1(e,t,a)}finally{v.H=l}},useRef:function(e){return M="useRef",U(),d1(e)},useState:function(e){M="useState",U();var t=v.H;v.H=qo;try{return n1(e)}finally{v.H=t}},useDebugValue:function(){M="useDebugValue",U()},useDeferredValue:function(e,t){return M="useDeferredValue",U(),p1(e,t)},useTransition:function(){return M="useTransition",U(),f1()},useSyncExternalStore:function(e,t,a){return M="useSyncExternalStore",U(),l1(e,t,a)},useId:function(){return M="useId",U(),B1()},useActionState:function(e,t){return M="useActionState",U(),U0(e,t)},useFormState:function(e,t){return M="useFormState",U(),gc(),U0(e,t)},useOptimistic:function(e){return M="useOptimistic",U(),r1(e)},useHostTransitionStatus:wr,useMemoCache:Yr,useCacheRefresh:function(){return M="useCacheRefresh",U(),A1()},useEffectEvent:function(e){return M="useEffectEvent",U(),s1(e)}},Mh={readContext:function(e){return mt(e)},use:Kn,useCallback:function(e,t){return M="useCallback",U(),wc(e,t)},useContext:function(e){return M="useContext",U(),mt(e)},useEffect:function(e,t){M="useEffect",U(),Oa(2048,ma,e,t)},useImperativeHandle:function(e,t,a){return M="useImperativeHandle",U(),Gc(e,t,a)},useInsertionEffect:function(e,t){return M="useInsertionEffect",U(),Oa(4,Ya,e,t)},useLayoutEffect:function(e,t){return M="useLayoutEffect",U(),Oa(4,Hl,e,t)},useMemo:function(e,t){M="useMemo",U();var a=v.H;v.H=lo;try{return Uc(e,t)}finally{v.H=a}},useReducer:function(e,t,a){M="useReducer",U();var l=v.H;v.H=lo;try{return w0(e,t,a)}finally{v.H=l}},useRef:function(){return M="useRef",U(),dt().memoizedState},useState:function(){M="useState",U();var e=v.H;v.H=lo;try{return w0(jl)}finally{v.H=e}},useDebugValue:function(){M="useDebugValue",U()},useDeferredValue:function(e,t){return M="useDeferredValue",U(),ZB(e,t)},useTransition:function(){return M="useTransition",U(),lA()},useSyncExternalStore:function(e,t,a){return M="useSyncExternalStore",U(),Mc(e,t,a)},useId:function(){return M="useId",U(),dt().memoizedState},useFormState:function(e){return M="useFormState",U(),gc(),qc(e)},useActionState:function(e){return M="useActionState",U(),qc(e)},useOptimistic:function(e,t){return M="useOptimistic",U(),YB(e,t)},useHostTransitionStatus:wr,useMemoCache:Yr,useCacheRefresh:function(){return M="useCacheRefresh",U(),dt().memoizedState},useEffectEvent:function(e){return M="useEffectEvent",U(),Yc(e)}},fL={readContext:function(e){return mt(e)},use:Kn,useCallback:function(e,t){return M="useCallback",U(),wc(e,t)},useContext:function(e){return M="useContext",U(),mt(e)},useEffect:function(e,t){M="useEffect",U(),Oa(2048,ma,e,t)},useImperativeHandle:function(e,t,a){return M="useImperativeHandle",U(),Gc(e,t,a)},useInsertionEffect:function(e,t){return M="useInsertionEffect",U(),Oa(4,Ya,e,t)},useLayoutEffect:function(e,t){return M="useLayoutEffect",U(),Oa(4,Hl,e,t)},useMemo:function(e,t){M="useMemo",U();var a=v.H;v.H=Z$;try{return Uc(e,t)}finally{v.H=a}},useReducer:function(e,t,a){M="useReducer",U();var l=v.H;v.H=Z$;try{return md(e,t,a)}finally{v.H=l}},useRef:function(){return M="useRef",U(),dt().memoizedState},useState:function(){M="useState",U();var e=v.H;v.H=Z$;try{return md(jl)}finally{v.H=e}},useDebugValue:function(){M="useDebugValue",U()},useDeferredValue:function(e,t){return M="useDeferredValue",U(),kB(e,t)},useTransition:function(){return M="useTransition",U(),oA()},useSyncExternalStore:function(e,t,a){return M="useSyncExternalStore",U(),Mc(e,t,a)},useId:function(){return M="useId",U(),dt().memoizedState},useFormState:function(e){return M="useFormState",U(),gc(),Nc(e)},useActionState:function(e){return M="useActionState",U(),Nc(e)},useOptimistic:function(e,t){return M="useOptimistic",U(),wB(e,t)},useHostTransitionStatus:wr,useMemoCache:Yr,useCacheRefresh:function(){return M="useCacheRefresh",U(),dt().memoizedState},useEffectEvent:function(e){return M="useEffectEvent",U(),Yc(e)}},qo={readContext:function(e){return L(),mt(e)},use:function(e){return B(),Kn(e)},useCallback:function(e,t){return M="useCallback",B(),Ge(),u1(e,t)},useContext:function(e){return M="useContext",B(),Ge(),mt(e)},useEffect:function(e,t){return M="useEffect",B(),Ge(),vc(e,t)},useImperativeHandle:function(e,t,a){return M="useImperativeHandle",B(),Ge(),$1(e,t,a)},useInsertionEffect:function(e,t){M="useInsertionEffect",B(),Ge(),Gr(4,Ya,e,t)},useLayoutEffect:function(e,t){return M="useLayoutEffect",B(),Ge(),c1(e,t)},useMemo:function(e,t){M="useMemo",B(),Ge();var a=v.H;v.H=qo;try{return D1(e,t)}finally{v.H=a}},useReducer:function(e,t,a){M="useReducer",B(),Ge();var l=v.H;v.H=qo;try{return t1(e,t,a)}finally{v.H=l}},useRef:function(e){return M="useRef",B(),Ge(),d1(e)},useState:function(e){M="useState",B(),Ge();var t=v.H;v.H=qo;try{return n1(e)}finally{v.H=t}},useDebugValue:function(){M="useDebugValue",B(),Ge()},useDeferredValue:function(e,t){return M="useDeferredValue",B(),Ge(),p1(e,t)},useTransition:function(){return M="useTransition",B(),Ge(),f1()},useSyncExternalStore:function(e,t,a){return M="useSyncExternalStore",B(),Ge(),l1(e,t,a)},useId:function(){return M="useId",B(),Ge(),B1()},useFormState:function(e,t){return M="useFormState",B(),Ge(),U0(e,t)},useActionState:function(e,t){return M="useActionState",B(),Ge(),U0(e,t)},useOptimistic:function(e){return M="useOptimistic",B(),Ge(),r1(e)},useMemoCache:function(e){return B(),Yr(e)},useHostTransitionStatus:wr,useCacheRefresh:function(){return M="useCacheRefresh",Ge(),A1()},useEffectEvent:function(e){return M="useEffectEvent",B(),Ge(),s1(e)}},lo={readContext:function(e){return L(),mt(e)},use:function(e){return B(),Kn(e)},useCallback:function(e,t){return M="useCallback",B(),U(),wc(e,t)},useContext:function(e){return M="useContext",B(),U(),mt(e)},useEffect:function(e,t){M="useEffect",B(),U(),Oa(2048,ma,e,t)},useImperativeHandle:function(e,t,a){return M="useImperativeHandle",B(),U(),Gc(e,t,a)},useInsertionEffect:function(e,t){return M="useInsertionEffect",B(),U(),Oa(4,Ya,e,t)},useLayoutEffect:function(e,t){return M="useLayoutEffect",B(),U(),Oa(4,Hl,e,t)},useMemo:function(e,t){M="useMemo",B(),U();var a=v.H;v.H=lo;try{return Uc(e,t)}finally{v.H=a}},useReducer:function(e,t,a){M="useReducer",B(),U();var l=v.H;v.H=lo;try{return w0(e,t,a)}finally{v.H=l}},useRef:function(){return M="useRef",B(),U(),dt().memoizedState},useState:function(){M="useState",B(),U();var e=v.H;v.H=lo;try{return w0(jl)}finally{v.H=e}},useDebugValue:function(){M="useDebugValue",B(),U()},useDeferredValue:function(e,t){return M="useDeferredValue",B(),U(),ZB(e,t)},useTransition:function(){return M="useTransition",B(),U(),lA()},useSyncExternalStore:function(e,t,a){return M="useSyncExternalStore",B(),U(),Mc(e,t,a)},useId:function(){return M="useId",B(),U(),dt().memoizedState},useFormState:function(e){return M="useFormState",B(),U(),qc(e)},useActionState:function(e){return M="useActionState",B(),U(),qc(e)},useOptimistic:function(e,t){return M="useOptimistic",B(),U(),YB(e,t)},useMemoCache:function(e){return B(),Yr(e)},useHostTransitionStatus:wr,useCacheRefresh:function(){return M="useCacheRefresh",U(),dt().memoizedState},useEffectEvent:function(e){return M="useEffectEvent",B(),U(),Yc(e)}},Z$={readContext:function(e){return L(),mt(e)},use:function(e){return B(),Kn(e)},useCallback:function(e,t){return M="useCallback",B(),U(),wc(e,t)},useContext:function(e){return M="useContext",B(),U(),mt(e)},useEffect:function(e,t){M="useEffect",B(),U(),Oa(2048,ma,e,t)},useImperativeHandle:function(e,t,a){return M="useImperativeHandle",B(),U(),Gc(e,t,a)},useInsertionEffect:function(e,t){return M="useInsertionEffect",B(),U(),Oa(4,Ya,e,t)},useLayoutEffect:function(e,t){return M="useLayoutEffect",B(),U(),Oa(4,Hl,e,t)},useMemo:function(e,t){M="useMemo",B(),U();var a=v.H;v.H=lo;try{return Uc(e,t)}finally{v.H=a}},useReducer:function(e,t,a){M="useReducer",B(),U();var l=v.H;v.H=lo;try{return md(e,t,a)}finally{v.H=l}},useRef:function(){return M="useRef",B(),U(),dt().memoizedState},useState:function(){M="useState",B(),U();var e=v.H;v.H=lo;try{return md(jl)}finally{v.H=e}},useDebugValue:function(){M="useDebugValue",B(),U()},useDeferredValue:function(e,t){return M="useDeferredValue",B(),U(),kB(e,t)},useTransition:function(){return M="useTransition",B(),U(),oA()},useSyncExternalStore:function(e,t,a){return M="useSyncExternalStore",B(),U(),Mc(e,t,a)},useId:function(){return M="useId",B(),U(),dt().memoizedState},useFormState:function(e){return M="useFormState",B(),U(),Nc(e)},useActionState:function(e){return M="useActionState",B(),U(),Nc(e)},useOptimistic:function(e,t){return M="useOptimistic",B(),U(),wB(e,t)},useMemoCache:function(e){return B(),Yr(e)},useHostTransitionStatus:wr,useCacheRefresh:function(){return M="useCacheRefresh",U(),dt().memoizedState},useEffectEvent:function(e){return M="useEffectEvent",B(),U(),Yc(e)}};var BL={},AL=new Set,HL=new Set,PL=new Set,LL=new Set,IL=new Set,EL=new Set,mL=new Set,CL=new Set,FL=new Set,TL=new Set;Object.freeze(BL);var qh={enqueueSetState:function(e,t,a){e=e._reactInternals;var l=hl(e),n=wn(l);n.payload=t,a!==void 0&&a!==null&&(P1(a),n.callback=a),t=Un(e,n,l),t!==null&&(fo(l,"this.setState()",e),Xt(t,e,l),Hd(t,e,l))},enqueueReplaceState:function(e,t,a){e=e._reactInternals;var l=hl(e),n=wn(l);n.tag=cL,n.payload=t,a!==void 0&&a!==null&&(P1(a),n.callback=a),t=Un(e,n,l),t!==null&&(fo(l,"this.replaceState()",e),Xt(t,e,l),Hd(t,e,l))},enqueueForceUpdate:function(e,t){e=e._reactInternals;var a=hl(e),l=wn(a);l.tag=$L,t!==void 0&&t!==null&&(P1(t),l.callback=t),t=Un(e,l,a),t!==null&&(fo(a,"this.forceUpdate()",e),Xt(t,e,a),Hd(t,e,a))}},Si=null,Nh=null,vh=Error("This is not a real error. It's an implementation detail of React's selective hydration feature. If this leaks into userspace, it's a bug in React. Please file an issue."),Ut=!1,RL={},yL={},SL={},QL={},Qi=!1,JL={},Yh={},xL={},Gh={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null},gL=!1,XL=null;XL=new Set;var k$=!1,Pl=null,No=null,Va=0,W$=new Map,ML={},Is=0,wh=1,eu=2,$a=!1,st=!1,vo=!1,Uh=!1,qL=typeof WeakSet==="function"?WeakSet:Set,ua=null,Ji=null,xi=null,Yo=!1,Es=!1,tu=!1,Oh=!1,Zt=null,_a=!1,oo=null,aa=!1,r0=8192,oR={getCacheForType:function(e){var t=mt(Vt),a=t.data.get(e);return a===void 0&&(a=e(),t.data.set(e,a)),a},cacheSignal:function(){return mt(Vt).controller.signal},getOwner:function(){return Bl}};if(typeof Symbol==="function"&&Symbol.for){var ms=Symbol.for;ms("selector.component"),ms("selector.has_pseudo_class"),ms("selector.role"),ms("selector.test_id"),ms("selector.text")}var nR=[],rR=typeof WeakMap==="function"?WeakMap:Map,Da=0,la=2,Ll=4,Ln=0,Cs=1,i0=2,au=3,pr=4,Fs=6,NL=5,ke=Da,ft=null,qe=null,ye=0,Za=0,lu=1,d0=2,Ts=3,vL=4,zh=5,Rs=6,ou=7,Kh=8,s0=9,ct=Za,Il=null,In=!1,gi=!1,jh=!1,Go=0,Rt=Ln,hr=0,br=0,nu=0,ka=0,c0=0,ys=null,Ga=null,ru=!1,iu=0,YL=0,GL=300,du=1/0,wL=500,Ss=null,qt=null,fr=null,su=0,Qs=1,Vh=2,UL=3,wo=0,OL=1,zL=2,_h=3,Zh=4,cu=5,yt=0,no=null,$0=null,Wa=0,kh=0,$u=-0,Wh=null,KL=null,Xi=null,Mi=null,qi=null,uu=null,El=su,eb=null,iR=50,Js=0,Du=null,tb=!1,pu=!1,dR=50,u0=0,xs=null,Ni=!1,jL=!1,hu=null,VL=!1,_L=new Set,sR={},vi=null,Yi=null,ab=!1,lb=!1,bu=!1,ob=!1,Br=0,nb={};(function(){for(var e=0;e<$h.length;e++){var t=$h[e],a=t.toLowerCase();t=t[0].toUpperCase()+t.slice(1),zl(a,"on"+t)}zl(T2,"onAnimationEnd"),zl(R2,"onAnimationIteration"),zl(y2,"onAnimationStart"),zl("dblclick","onDoubleClick"),zl("focusin","onFocus"),zl("focusout","onBlur"),zl(qT,"onTransitionRun"),zl(NT,"onTransitionStart"),zl(vT,"onTransitionCancel"),zl(S2,"onTransitionEnd")})(),g0("onMouseEnter",["mouseout","mouseover"]),g0("onMouseLeave",["mouseout","mouseover"]),g0("onPointerEnter",["pointerout","pointerover"]),g0("onPointerLeave",["pointerout","pointerover"]),Sr("onChange","change click focusin focusout input keydown keyup selectionchange".split(" ")),Sr("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")),Sr("onBeforeInput",["compositionend","keypress","textInput","paste"]),Sr("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" ")),Sr("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" ")),Sr("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var gs="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),rb=new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(gs)),fu="_reactListening"+Math.random().toString(36).slice(2),ZL=!1,kL=!1,Bu=!1,WL=!1,Au=!1,Hu=!1,eI=!1,Pu={},cR=/\r\n?/g,$R=/\u0000|\uFFFD/g,D0="http://www.w3.org/1999/xlink",ib="http://www.w3.org/XML/1998/namespace",uR={},DR="javascript:throw new Error('React form unexpectedly submitted.')",pR="suppressHydrationWarning",p0="&",Lu="/&",Xs="$",Ms="/$",Ar="$?",h0="$~",Gi="$!",hR="html",bR="body",fR="head",db="F!",tI="F",aI="loading",lI="style",En=0,wi=1,Iu=2,sb=null,cb=null,oI=!1,nI={dialog:!0,webview:!0},$b=null,qs=void 0,ub=typeof setTimeout==="function"?setTimeout:void 0,BR=typeof clearTimeout==="function"?clearTimeout:void 0,b0=-1,rI=typeof Promise==="function"?Promise:void 0,iI=typeof requestAnimationFrame==="function"?requestAnimationFrame:ub,AR=typeof queueMicrotask==="function"?queueMicrotask:typeof rI<"u"?function(e){return rI.resolve(null).then(e).catch(J4)}:ub,HR=500;Kr.prototype.animate=function(e,t){return t=typeof t==="number"?{duration:t}:ge({},t),t.pseudoElement=this._selector,this._scope.animate(e,t)},Kr.prototype.getAnimations=function(){for(var e=this._scope,t=this._selector,a=e.getAnimations({subtree:!0}),l=[],n=0;n<a.length;n++){var r=a[n].effect;r!==null&&r.target===e&&r.pseudoElement===t&&l.push(a[n])}return l},Kr.prototype.getComputedStyle=function(){return getComputedStyle(this._scope,this._selector)},bl.prototype.addEventListener=function(e,t,a){var l=null,n=null;if(a!=null&&typeof a!=="boolean"&&(l=a.signal||null,l!==null&&l.aborted))return;this._eventListeners===null&&(this._eventListeners=[]);var r=this._eventListeners;if(nP(r,e,t,a)===-1){var d=this,s=t;a!=null&&typeof a!=="boolean"&&a.once===!0&&(s=function(p){d.removeEventListener(e,t,a),typeof t==="function"?t.call(this,p):t.handleEvent(p)}),l!==null&&(n=d.removeEventListener.bind(d,e,t,a),l.addEventListener("abort",n,{once:!0}),n=l.removeEventListener.bind(l,"abort",n)),l=ti(a),r.push({type:e,listener:t,optionsOrUseCapture:a,attachedListener:s,cleanup:n}),le(this._fragmentFiber,k4,e,s,l)}this._eventListeners=r},bl.prototype.removeEventListener=function(e,t,a){var l=this._eventListeners;if(l!==null&&(t=nP(l,e,t,a),t!==-1)){var n=l[t];a=n.attachedListener;var r=n.cleanup;n=ti(n.optionsOrUseCapture),le(this._fragmentFiber,W4,e,a,n),l.splice(t,1),r!==null&&r()}},bl.prototype.dispatchEvent=function(e){var t=ne(this._fragmentFiber);if(t===null)return!0;t=He(t);var a=this._eventListeners;if(a!==null&&0<a.length||!e.bubbles){var l=t.nodeType===9?t.createComment(""):document.createTextNode("");if(a)for(var n=0;n<a.length;n++){var r=a[n];l.addEventListener(r.type,r.attachedListener,ti(r.optionsOrUseCapture))}if(t.appendChild(l),e=l.dispatchEvent(e),a)for(n=0;n<a.length;n++)r=a[n],l.removeEventListener(r.type,r.attachedListener,ti(r.optionsOrUseCapture));return t.removeChild(l),e}return t.dispatchEvent(e)},bl.prototype.focus=function(e){Z(this._fragmentFiber.child,!0,rP,e,void 0,void 0)},bl.prototype.focusLast=function(e){var t=[];Z(this._fragmentFiber.child,!0,Pp,t,void 0,void 0);for(var a=t.length-1;0<=a&&!rP(t[a],e);a--);},bl.prototype.blur=function(){var e=ne(this._fragmentFiber);e!==null&&(e=He(e),e=Md(e).activeElement,e!==null&&le(this._fragmentFiber,eF,e))},bl.prototype.observeUsing=function(e){var t=!1,a=!1;le(this._fragmentFiber,function(l){if(l.tag===6)t=!0;else return a=!0;return!1}),t&&!a&&console.error("observeUsing() was called on a FragmentInstance with only text children. Observers do not work on text nodes."),this._observers===null&&(this._observers=new Set),this._observers.add(e),le(this._fragmentFiber,tF,e)},bl.prototype.unobserveUsing=function(e){var t=this._observers;if(t!==null&&t.has(e)){t.delete(e),le(this._fragmentFiber,aF,e);for(var a=t=0;a<ro.length;a++){var l=ro[a];l.fragmentInstance===this&&l.observer===e?e.unobserve(l.instance):ro[t++]=l}ro.length=t}else console.error("You are calling unobserveUsing() with an observer that is not being observed with this fragment instance. First attach the observer with observeUsing()")};var ro=[],Db=!1;bl.prototype.getClientRects=function(){var e=[];return le(this._fragmentFiber,oF,e),e},bl.prototype.getRootNode=function(e){var t=ne(this._fragmentFiber);return t===null?this:He(t).getRootNode(e)},bl.prototype.compareDocumentPosition=function(e){var t=ne(this._fragmentFiber);if(t===null)return Node.DOCUMENT_POSITION_DISCONNECTED;var a=[];le(this._fragmentFiber,Pp,a);var l=He(t);if(a.length===0){if(t=l,W(this._fragmentFiber)){e:{for(a=this._fragmentFiber.return;a!==null;){if(a.tag===4){a=a.stateNode.containerInfo;break e}if(a.tag===3||a.tag===5||a.tag===27)break;a=a.return}a=null}a!=null&&(t=a)}a=this._fragmentFiber;var n=l=t.compareDocumentPosition(e);return t===e?n=Node.DOCUMENT_POSITION_CONTAINS:l&Node.DOCUMENT_POSITION_CONTAINED_BY&&(a=We(a)[1],a===null?n=Node.DOCUMENT_POSITION_PRECEDING:(e=He(a).compareDocumentPosition(e),n=e===0||e&Node.DOCUMENT_POSITION_FOLLOWING?Node.DOCUMENT_POSITION_FOLLOWING:Node.DOCUMENT_POSITION_PRECEDING)),n|=Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC}t=He(a[0]),n=He(a[a.length-1]);var r=W(this._fragmentFiber)?t.parentElement:l;if(r==null)return Node.DOCUMENT_POSITION_DISCONNECTED;l=r.compareDocumentPosition(t)&Node.DOCUMENT_POSITION_CONTAINED_BY,r=r.compareDocumentPosition(n)&Node.DOCUMENT_POSITION_CONTAINED_BY;var d=t.compareDocumentPosition(e),s=n.compareDocumentPosition(e),p=d&Node.DOCUMENT_POSITION_CONTAINED_BY||s&Node.DOCUMENT_POSITION_CONTAINED_BY;return s=l&&r&&d&Node.DOCUMENT_POSITION_FOLLOWING&&s&Node.DOCUMENT_POSITION_PRECEDING,t=l&&t===e||r&&n===e||p||s?Node.DOCUMENT_POSITION_CONTAINED_BY:!l&&t===e||!r&&n===e?Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC:d,t&Node.DOCUMENT_POSITION_DISCONNECTED||t&Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC||nF(t,this._fragmentFiber,a[0],a[a.length-1],e)?t:Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC},bl.prototype.scrollIntoView=function(e){if(typeof e==="object")throw Error("FragmentInstance.scrollIntoView() does not support scrollIntoViewOptions. Use the alignToTop boolean instead.");var t=[];le(this._fragmentFiber,Pp,t);var a=e!==!1;if(t.length===0){var l=We(this._fragmentFiber);if(l=a?l[1]||l[0]||ne(this._fragmentFiber):l[0]||l[1],l===null)return;if(l.tag===6){e=He(l),iP(e,a);return}if(l=He(l),l.nodeType!==9){if(l.nodeType===11){a="host"in l?l.host:null,a!==null?a.scrollIntoView(e):console.warn("You are attempting to scroll a FragmentInstance that is only mounted inside a detached DocumentFragment. No scroll was performed.");return}l.scrollIntoView(e)}}for(l=a?t.length-1:0;l!==(a?-1:t.length);){var n=t[l];n.tag===6?(n=He(n),iP(n,a)):He(n).scrollIntoView(e),l+=a?-1:1}};var pb=null,f0=0,Ns=1,dI=2,sI=3,Yl=4,Gl=new Map,cI=new Set,mn=it.d;it.d={f:function(){var e=mn.f(),t=k0();return e||t},r:function(e){var t=Do(e);t!==null&&t.tag===5&&t.type==="form"?aA(t):mn.r(e)},D:function(e){mn.D(e),bP("dns-prefetch",e,null)},C:function(e,t){mn.C(e,t),bP("preconnect",e,t)},L:function(e,t,a){mn.L(e,t,a);var l=Ui;if(l&&e&&t){var n='link[rel="preload"][as="'+Tl(t)+'"]';t==="image"?a&&a.imageSrcSet?(n+='[imagesrcset="'+Tl(a.imageSrcSet)+'"]',typeof a.imageSizes==="string"&&(n+='[imagesizes="'+Tl(a.imageSizes)+'"]')):n+='[href="'+Tl(e)+'"]':n+='[href="'+Tl(e)+'"]';var r=n;switch(t){case"style":r=ai(e);break;case"script":r=li(e)}if(!(Gl.has(r)||(e=ge({rel:"preload",href:t==="image"&&a&&a.imageSrcSet?void 0:e,as:t},a),Gl.set(r,e),l.querySelector(n)!==null||t==="style"&&l.querySelector(Yd(r))||t==="script"&&l.querySelector(Gd(r))))){var d=l.createElement("link");ha(d,"link",e),t==="style"&&(d[m$]=!0,d.onload=d.onerror=function(){uf(d)}),ia(d),l.head.appendChild(d)}}},m:function(e,t){mn.m(e,t);var a=Ui;if(a&&e){var l=t&&typeof t.as==="string"?t.as:"script",n='link[rel="modulepreload"][as="'+Tl(l)+'"][href="'+Tl(e)+'"]',r=n;switch(l){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":r=li(e)}if(!Gl.has(r)&&(e=ge({rel:"modulepreload",href:e},t),Gl.set(r,e),a.querySelector(n)===null)){switch(l){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":if(a.querySelector(Gd(r)))return}l=a.createElement("link"),ha(l,"link",e),ia(l),a.head.appendChild(l)}}},X:function(e,t){mn.X(e,t);var a=Ui;if(a&&e){var l=x0(a).hoistableScripts,n=li(e),r=l.get(n);r||(r=a.querySelector(Gd(n)),r||(e=ge({src:e,async:!0},t),(t=Gl.get(n))&&Tp(e,t),r=a.createElement("script"),ia(r),ha(r,"link",e),a.head.appendChild(r)),r={type:"script",instance:r,count:1,state:null},l.set(n,r))}},S:function(e,t,a){mn.S(e,t,a);var l=Ui;if(l&&e){var n=x0(l).hoistableStyles,r=ai(e);t=t||"default";var d=n.get(r);if(!d){var s={loading:f0,preload:null};if(d=l.querySelector(Yd(r)))s.loading=Ns|Yl;else{e=ge({rel:"stylesheet",href:e,"data-precedence":t},a),(a=Gl.get(r))&&Fp(e,a);var p=d=l.createElement("link");ia(p),ha(p,"link",e),p._p=new Promise(function(h,P){p.onload=h,p.onerror=P}),p.addEventListener("load",function(){s.loading|=Ns}),p.addEventListener("error",function(){s.loading|=dI}),s.loading|=Yl,u$(d,t,l)}d={type:"stylesheet",instance:d,count:1,state:s},n.set(r,d)}}},M:function(e,t){mn.M(e,t);var a=Ui;if(a&&e){var l=x0(a).hoistableScripts,n=li(e),r=l.get(n);r||(r=a.querySelector(Gd(n)),r||(e=ge({src:e,async:!0,type:"module"},t),(t=Gl.get(n))&&Tp(e,t),r=a.createElement("script"),ia(r),ha(r,"link",e),a.head.appendChild(r)),r={type:"script",instance:r,count:1,state:null},l.set(n,r))}}};var Ui=typeof document>"u"?null:document,Eu=null,PR=60000,LR=800,IR=500,mu=0,hb=null,Cu=null,B0=xF,Oi={$$typeof:Zl,Provider:null,Consumer:null,_currentValue:B0,_currentValue2:B0,_threadCount:0},$I="%c%s%c",uI="background: #e6e6e6;background: light-dark(rgba(0,0,0,0.1), rgba(255,255,255,0.25));color: #000000;color: light-dark(#000000, #ffffff);border-radius: 2px",DI="",Fu=" ",ER=Function.prototype.bind,pI=!1,hI=null,bI=null,fI=null,BI=null,AI=null,HI=null,PI=null,LI=null,II=null,EI=null;hI=function(e,t,a,l){t=o(e,t),t!==null&&(a=i(t.memoizedState,a,0,l),t.memoizedState=a,t.baseState=a,e.memoizedProps=ge({},e.memoizedProps),a=Pa(e,2),a!==null&&Xt(a,e,2))},bI=function(e,t,a){t=o(e,t),t!==null&&(a=D(t.memoizedState,a,0),t.memoizedState=a,t.baseState=a,e.memoizedProps=ge({},e.memoizedProps),a=Pa(e,2),a!==null&&Xt(a,e,2))},fI=function(e,t,a,l){t=o(e,t),t!==null&&(a=c(t.memoizedState,a,l),t.memoizedState=a,t.baseState=a,e.memoizedProps=ge({},e.memoizedProps),a=Pa(e,2),a!==null&&Xt(a,e,2))},BI=function(e,t,a){e.pendingProps=i(e.memoizedProps,t,0,a),e.alternate&&(e.alternate.pendingProps=e.pendingProps),t=Pa(e,2),t!==null&&Xt(t,e,2)},AI=function(e,t){e.pendingProps=D(e.memoizedProps,t,0),e.alternate&&(e.alternate.pendingProps=e.pendingProps),t=Pa(e,2),t!==null&&Xt(t,e,2)},HI=function(e,t,a){e.pendingProps=c(e.memoizedProps,t,a),e.alternate&&(e.alternate.pendingProps=e.pendingProps),t=Pa(e,2),t!==null&&Xt(t,e,2)},PI=function(e){var t=Pa(e,2);t!==null&&Xt(t,e,2)},LI=function(e){var t=gt(),a=Pa(e,t);a!==null&&Xt(a,e,t)},II=function(e){A=e},EI=function(e){b=e};var zi=!0,Tu=null,bb=!1,Hr=null,Pr=null,Lr=null,vs=new Map,Ys=new Map,Ir=[],mR="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" "),Ru=null;if(b$.prototype.render=gp.prototype.render=function(e){var t=this._internalRoot;if(t===null)throw Error("Cannot update an unmounted root.");var a=arguments;typeof a[1]==="function"?console.error("does not support the second callback argument. To execute a side effect after rendering, declare it in a component body with useEffect()."):g(a[1])?console.error("You passed a container to the second argument of root.render(...). You don't need to pass it again since you already passed it to create the root."):typeof a[1]<"u"&&console.error("You passed a second argument to root.render(...) but it only accepts one argument."),a=e;var l=t.current,n=hl(l);yp(l,n,a,t,null,null)},b$.prototype.unmount=gp.prototype.unmount=function(){var e=arguments;if(typeof e[0]==="function"&&console.error("does not support a callback argument. To execute a side effect after rendering, declare it in a component body with useEffect()."),e=this._internalRoot,e!==null){this._internalRoot=null;var t=e.containerInfo;(ke&(la|Ll))!==Da&&console.error("Attempted to synchronously unmount a root while React was already rendering. React cannot finish unmounting the root until the current render has completed, which may lead to a race condition."),yp(e.current,2,null,e,null,null),k0(),t[er]=null}},b$.prototype.unstable_scheduleHydration=function(e){if(e){var t=uo();e={blockedOn:null,target:e,priority:t};for(var a=0;a<Ir.length&&t!==0&&t<Ir[a].priority;a++);Ir.splice(a,0,e),a===0&&JP(e)}},function(){var e=ji.version;if(e!=="19.3.1")throw Error(`Incompatible React versions: The "react" and "react-dom" packages must have the exact same version. Instead got:
  - react:      `+(e+`
  - react-dom:  19.3.1
Learn more: https://react.dev/warnings/version-mismatch`))}(),typeof Map==="function"&&Map.prototype!=null&&typeof Map.prototype.forEach==="function"&&typeof Set==="function"&&Set.prototype!=null&&typeof Set.prototype.clear==="function"&&typeof Set.prototype.forEach==="function"||console.error("React depends on Map and Set built-in types. Make sure that you load a polyfill in older browsers. https://react.dev/link/react-polyfills"),it.findDOMNode=function(e){var t=e._reactInternals;if(t===void 0){if(typeof e.render==="function")throw Error("Unable to find node on an unmounted component.");throw e=Object.keys(e).join(","),Error("Argument appears to not be a ReactComponent. Keys: "+e)}return e=ie(t),e=e!==null?re(e):null,e=e===null?null:e.stateNode,e},!function(){var e={bundleType:1,version:"19.3.1",rendererPackageName:"react-dom",currentDispatcherRef:v,reconcilerVersion:"19.3.1"};return e.overrideHookState=hI,e.overrideHookStateDeletePath=bI,e.overrideHookStateRenamePath=fI,e.overrideProps=BI,e.overridePropsDeletePath=AI,e.overridePropsRenamePath=HI,e.scheduleUpdate=PI,e.scheduleRetry=LI,e.setErrorHandler=II,e.setSuspenseHandler=EI,e.scheduleRefresh=N,e.scheduleRoot=H,e.setRefreshHandler=X,e.getCurrentFiber=EF,Rr(e)}()&&xo&&window.top===window.self&&(-1<navigator.userAgent.indexOf("Chrome")&&navigator.userAgent.indexOf("Edge")===-1||-1<navigator.userAgent.indexOf("Firefox"))){var mI=window.location.protocol;/^(https?|file):$/.test(mI)&&console.info("%cDownload the React DevTools for a better development experience: https://react.dev/link/react-devtools"+(mI==="file:"?`
You might need to use a local HTTP server (instead of file://): https://react.dev/link/react-devtools-faq`:""),"font-weight:bold")}XR.createRoot=function(e,t){if(!g(e))throw Error("Target container is not a DOM element.");MP(e);var a=!1,l="",n=cA,r=$A,d=uA;return t!==null&&t!==void 0&&(t.hydrate?console.warn("hydrate through createRoot is deprecated. Use ReactDOMClient.hydrateRoot(container, <App />) instead."):typeof t==="object"&&t!==null&&t.$$typeof===Ro&&console.error(`You passed a JSX element to createRoot. You probably meant to call root.render instead. Example usage:

  let root = createRoot(domContainer);
  root.render(<App />);`),t.unstable_strictMode===!0&&(a=!0),t.identifierPrefix!==void 0&&(l=t.identifierPrefix),t.onUncaughtError!==void 0&&(n=t.onUncaughtError),t.onCaughtError!==void 0&&(r=t.onCaughtError),t.onRecoverableError!==void 0&&(d=t.onRecoverableError)),t=CP(e,1,!1,null,null,a,l,null,n,r,d,XP),e[er]=t.current,up(e),new gp(t)},XR.hydrateRoot=function(e,t,a){if(!g(e))throw Error("Target container is not a DOM element.");MP(e),t===void 0&&console.error("Must provide initial children as second argument to hydrateRoot. Example usage: hydrateRoot(domContainer, <App />)");var l=!1,n="",r=cA,d=$A,s=uA,p=null;return a!==null&&a!==void 0&&(a.unstable_strictMode===!0&&(l=!0),a.identifierPrefix!==void 0&&(n=a.identifierPrefix),a.onUncaughtError!==void 0&&(r=a.onUncaughtError),a.onCaughtError!==void 0&&(d=a.onCaughtError),a.onRecoverableError!==void 0&&(s=a.onRecoverableError),a.formState!==void 0&&(p=a.formState)),t=CP(e,1,!0,t,a!=null?a:null,l,n,p,r,d,s,XP),t.context=FP(null),a=t.current,l=hl(a),l=De(l),n=wn(l),n.callback=null,Un(a,n,l),fo(l,"hydrateRoot()",null),a=l,t.current.lanes=a,J(t,a),Fo(t),e[er]=t.current,up(e),new b$(t)},XR.version="19.3.1",typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop==="function"&&__REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(Error())})()});var QI=A0(function(MR,Qu){Qu.exports=Te(SI())});var Ft=A0(function(jS){var y0=Te(kt());(function(){function o(x){if(x==null)return null;if(typeof x==="function")return x.$$typeof===We?null:x.displayName||x.name||null;if(typeof x==="string")return x;switch(x){case X:return"Fragment";case Y:return"Profiler";case g:return"StrictMode";case ie:return"Suspense";case re:return"SuspenseList";case ne:return"Activity";case W:return"ViewTransition"}if(typeof x==="object")switch(typeof x.tag==="number"&&console.error("Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue."),x.$$typeof){case N:return"Portal";case w:return x.displayName||"Context";case ee:return(x._context.displayName||"Context")+".Consumer";case _:var de=x.render;return x=x.displayName,x||(x=de.displayName||de.name||"",x=x!==""?"ForwardRef("+x+")":"ForwardRef"),x;case le:return de=x.displayName||null,de!==null?de:o(x.type)||"Memo";case Z:de=x._payload,x=x._init;try{return o(x(de))}catch(se){}}return null}function i(x){return""+x}function c(x){try{i(x);var de=!1}catch(ot){de=!0}if(de){de=console;var se=de.error,ce=typeof Symbol==="function"&&Symbol.toStringTag&&x[Symbol.toStringTag]||x.constructor.name||"Object";return se.call(de,"The provided key is an unsupported type %s. This value must be coerced to a string before using it here.",ce),i(x)}}function u(x){if(x===X)return"<>";if(typeof x==="object"&&x!==null&&x.$$typeof===Z)return"<...>";try{var de=o(x);return de?"<"+de+">":"<...>"}catch(se){return"<...>"}}function D(){var x=Ye.A;return x===null?null:x.getOwner()}function b(){return Error("react-stack-top-frame")}function A(x){if(He.call(x,"key")){var de=Object.getOwnPropertyDescriptor(x,"key").get;if(de&&de.isReactWarning)return!1}return x.key!==void 0}function B(x,de){function se(){be||(be=!0,console.error("%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://react.dev/link/special-props)",de))}se.isReactWarning=!0,Object.defineProperty(x,"key",{get:se,configurable:!0})}function L(){var x=o(this.type);return fe[x]||(fe[x]=!0,console.error("Accessing element.ref was removed in React 19. ref is now a regular prop. It will be removed from the JSX Element type in a future release.")),x=this.props.ref,x!==void 0?x:null}function y(x,de,se,ce,ot,Ze){var Oe=se.ref;return x={$$typeof:H,type:x,key:de,props:se,_owner:ce},(Oe!==void 0?Oe:null)!==null?Object.defineProperty(x,"ref",{enumerable:!1,get:L}):Object.defineProperty(x,"ref",{enumerable:!1,value:null}),x._store={},Object.defineProperty(x._store,"validated",{configurable:!1,enumerable:!1,writable:!0,value:0}),Object.defineProperty(x,"_debugInfo",{configurable:!1,enumerable:!1,writable:!0,value:null}),Object.defineProperty(x,"_debugStack",{configurable:!1,enumerable:!1,writable:!0,value:ot}),Object.defineProperty(x,"_debugTask",{configurable:!1,enumerable:!1,writable:!0,value:Ze}),Object.freeze&&(Object.freeze(x.props),Object.freeze(x)),x}function S(x,de,se,ce,ot,Ze){var Oe=de.children;if(Oe!==void 0)if(ce)if(je(Oe)){for(ce=0;ce<Oe.length;ce++)R(Oe[ce]);Object.freeze&&Object.freeze(Oe)}else console.error("React.jsx: Static children should always be an array. You are likely explicitly calling React.jsxs or React.jsxDEV. Use the Babel transform instead.");else R(Oe);if(He.call(de,"key")){Oe=o(x);var At=Object.keys(de).filter(function(Jt){return Jt!=="key"});ce=0<At.length?"{key: someKey, "+At.join(": ..., ")+": ...}":"{key: someKey}",$t[Oe+ce]||(At=0<At.length?"{"+At.join(": ..., ")+": ...}":"{}",console.error(`A props object containing a "key" prop is being spread into JSX:
  let props = %s;
  <%s {...props} />
React keys must be passed directly to JSX without using spread:
  let props = %s;
  <%s key={someKey} {...props} />`,ce,Oe,At,Oe),$t[Oe+ce]=!0)}if(Oe=null,se!==void 0&&(c(se),Oe=""+se),A(de)&&(c(de.key),Oe=""+de.key),"key"in de){se={};for(var Lt in de)Lt!=="key"&&(se[Lt]=de[Lt])}else se=de;return Oe&&B(se,typeof x==="function"?x.displayName||x.name||"Unknown":x),y(x,Oe,se,D(),ot,Ze)}function R(x){I(x)?x._store&&(x._store.validated=1):typeof x==="object"&&x!==null&&x.$$typeof===Z&&(x._payload.status==="fulfilled"?I(x._payload.value)&&x._payload.value._store&&(x._payload.value._store.validated=1):x._store&&(x._store.validated=1))}function I(x){return typeof x==="object"&&x!==null&&x.$$typeof===H}var H=Symbol.for("react.transitional.element"),N=Symbol.for("react.portal"),X=Symbol.for("react.fragment"),g=Symbol.for("react.strict_mode"),Y=Symbol.for("react.profiler"),ee=Symbol.for("react.consumer"),w=Symbol.for("react.context"),_=Symbol.for("react.forward_ref"),ie=Symbol.for("react.suspense"),re=Symbol.for("react.suspense_list"),le=Symbol.for("react.memo"),Z=Symbol.for("react.lazy"),ne=Symbol.for("react.activity"),W=Symbol.for("react.view_transition"),We=Symbol.for("react.client.reference"),Ye=y0.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,He=Object.prototype.hasOwnProperty,je=Array.isArray,z=console.createTask?console.createTask:function(){return null};y0={react_stack_bottom_frame:function(x){return x()}};var be,fe={},Ce=y0.react_stack_bottom_frame.bind(y0,b)(),ue=z(u(b)),$t={};jS.Fragment=X,jS.jsx=function(x,de,se){var ce=1e4>Ye.recentlyCreatedOwnerStacks++;if(ce){var ot=Error.stackTraceLimit;Error.stackTraceLimit=10;var Ze=Error("react-stack-top-frame");Error.stackTraceLimit=ot}else Ze=Ce;return S(x,de,se,!1,Ze,ce?z(u(x)):ue)},jS.jsxs=function(x,de,se){var ce=1e4>Ye.recentlyCreatedOwnerStacks++;if(ce){var ot=Error.stackTraceLimit;Error.stackTraceLimit=10;var Ze=Error("react-stack-top-frame");Error.stackTraceLimit=ot}else Ze=Ce;return S(x,de,se,!0,Ze,ce?z(u(x)):ue)}})()});var pC=Te(QI(),1);var $e=Te(kt(),1);var Ca={alpine:{name:"Alpine lake",caption:"Glacial lake under eroded peaks",shape:{baseCells:6,octaves:9,ridge:0.8,warp:0.35,sharpness:1.25,terrace:0,basinDepth:1,basinFloor:0,basinRadius:[2.3,5.5],ringHeight:1,ringRadius:[4,13],erosion:0.035,reliefKm:2.2},waterFraction:0.1,snowFraction:0.5,treeFraction:0.33,forest:0.9,flowers:0.4,lushness:1,fluvial:0.0016,rock:[1,0.96,0.9],waterAbsorb:[300,45,38],waterScatter:[0.01,0.075,0.08],camera:{distance:6.5,altitude:0.45,pitch:-11,fov:60},previewCoords:{lat:46.58,lon:7.96}},dolomites:{name:"Dolomites",caption:"Pale towers above flowering meadows",shape:{baseCells:8,octaves:8,ridge:0.95,warp:0.5,sharpness:1.7,terrace:0.55,basinDepth:0.9,basinFloor:0.06,basinRadius:[3,4.5],ringHeight:1.3,ringRadius:[3.5,10],erosion:0.025,reliefKm:1.9},waterFraction:0.13,snowFraction:0.72,treeFraction:0.28,forest:1.1,flowers:1,lushness:1.2,fluvial:0.001,rock:[1.4,1.24,1],waterAbsorb:[320,60,40],waterScatter:[0.01,0.06,0.05],camera:{distance:4.5,altitude:0.16,pitch:4,fov:56},previewCoords:{lat:46.54,lon:12.14}},highlands:{name:"Highlands",caption:"Rolling moorland and a dark loch",shape:{baseCells:6,octaves:8,ridge:0.55,warp:0.55,sharpness:1.2,terrace:0,basinDepth:1,basinFloor:0,basinRadius:[1.3,6.5],ringHeight:0.9,ringRadius:[1.6,7],erosion:0.04,reliefKm:1.05},waterFraction:0.07,snowFraction:2,treeFraction:0.3,forest:0.25,flowers:0.3,lushness:0.9,fluvial:0.0024,rock:[0.78,0.76,0.72],waterAbsorb:[380,140,90],waterScatter:[0.02,0.085,0.07],camera:{distance:4.2,altitude:0.04,pitch:0,fov:52},previewCoords:{lat:56.68,lon:-5}},fjord:{name:"Fjord",caption:"Sheer walls over a deep sea inlet",shape:{baseCells:6,octaves:9,ridge:0.85,warp:0.3,sharpness:1.15,terrace:0,basinDepth:1,basinFloor:-0.25,basinRadius:[1.6,14],ringHeight:0.7,ringRadius:[2.2,9],erosion:0.06,reliefKm:1.5},waterFraction:0.2,snowFraction:0.68,treeFraction:0.42,forest:1,flowers:0.1,lushness:1.1,fluvial:0.0016,rock:[0.85,0.86,0.88],waterAbsorb:[420,90,55],waterScatter:[0.004,0.03,0.04],camera:{distance:10,altitude:0.05,pitch:2,fov:52},previewCoords:{lat:62.1,lon:7.09}},meadows:{name:"Meadows",caption:"Flower fields, woods and distant ranges",shape:{baseCells:4,octaves:8,ridge:0.35,warp:0.7,sharpness:1.3,terrace:0,basinDepth:1,basinFloor:0,basinRadius:[2,3.2],ringHeight:3.5,ringRadius:[4,12],erosion:0.03,reliefKm:0.65},waterFraction:0.12,snowFraction:0.7,treeFraction:0.55,forest:0.9,flowers:1.4,lushness:1.6,fluvial:0.0012,rock:[1.05,1,0.9],waterAbsorb:[300,80,60],waterScatter:[0.01,0.05,0.04],camera:{distance:3,altitude:0.05,pitch:-2,fov:60},previewCoords:{lat:47.42,lon:12.84}},archipelago:{name:"Archipelago",caption:"Forested islands in a clear sea",shape:{baseCells:16,octaves:7,ridge:0.45,warp:0.5,sharpness:1.6,terrace:0,basinDepth:0.5,basinFloor:0,basinRadius:[1.2,1.8],ringHeight:0.3,ringRadius:[6,15],erosion:0.03,reliefKm:0.7},waterFraction:0.3,snowFraction:2,treeFraction:0.6,forest:0.9,flowers:0.2,lushness:1.2,fluvial:0.0014,rock:[0.95,0.9,0.84],waterAbsorb:[280,40,25],waterScatter:[0.006,0.05,0.06],camera:{distance:2.2,altitude:0.16,pitch:-5,fov:55},previewCoords:{lat:59.35,lon:18.85}}},Qt={dawn:{name:"Pastel dawn",bearing:-60,elevation:6,zenith:[0.049,0.135,0.38],horizon:[1.35,0.77,0.62],below:[0.167,0.137,0.29],direct:[3.45,1.49,0.93],sky:[0.5,0.45,0.75],bounce:[0.21,0.147,0.24],mist:1.1,halo:0.67,clouds:0.3,fog:0.8,cirrus:0.55,stars:0,exposure:0.1,cloudType:{dewSpread:3,tower:0.1,layer:0.65,dark:0.2},grade:{shadows:[0.94,0.96,1.08],highlights:[1.06,1,0.94],punch:-0.02}},morning:{name:"Clear morning",bearing:105,elevation:24,zenith:[0.006,0.062,0.215],horizon:[0.52,0.89,1.32],below:[0.076,0.22,0.47],direct:[2.68,2.53,2.32],sky:[0.3,0.48,0.8],bounce:[0.13,0.16,0.2],mist:0.7,halo:0.32,clouds:0.42,fog:0.5,cirrus:0.3,stars:0,exposure:-0.1,cloudType:{dewSpread:8,tower:0.15,layer:0,dark:0.3},grade:{shadows:[0.96,0.99,1.05],highlights:[1.03,1.01,0.97],punch:0.04}},noon:{name:"High summer",bearing:165,elevation:55,zenith:[0.01,0.07,0.25],horizon:[0.6,0.95,1.35],below:[0.1,0.25,0.5],direct:[3,2.9,2.75],sky:[0.33,0.52,0.88],bounce:[0.15,0.17,0.2],mist:0.78,halo:0.25,clouds:0.5,fog:0,cirrus:0.2,stars:0,exposure:-0.3,cloudType:{dewSpread:12,tower:0.15,layer:0,dark:0.3},grade:{shadows:[0.95,0.98,1.05],highlights:[1.02,1,0.97],punch:-0.02}},golden:{name:"Golden hour",bearing:60,elevation:7,zenith:[0.009,0.061,0.185],horizon:[0.96,0.69,0.49],below:[0.047,0.121,0.248],direct:[4.84,2.27,0.89],sky:[0.3,0.46,0.8],bounce:[0.15,0.115,0.1],mist:1.04,halo:0.92,clouds:0.45,fog:0,cirrus:0.45,stars:0,exposure:0,cloudType:{dewSpread:9,tower:0.15,layer:0.55,dark:0.3},grade:{shadows:[0.9,0.96,1.1],highlights:[1.1,1,0.86],punch:0.06}},sunset:{name:"Afterglow",bearing:-25,elevation:2,zenith:[0.012,0.015,0.056],horizon:[1.17,0.228,0.071],below:[0.061,0.024,0.064],direct:[5.85,1.04,0.25],sky:[0.255,0.153,0.34],bounce:[0.112,0.039,0.056],mist:1.15,halo:1.14,clouds:0.4,fog:0,cirrus:0.6,stars:0,exposure:0.2,cloudType:{dewSpread:7,tower:0.2,layer:0.35,dark:0.4},grade:{shadows:[0.92,0.94,1.12],highlights:[1.1,0.98,0.88],punch:0.05}},bluehour:{name:"Blue hour",bearing:-20,elevation:-4,zenith:[0.01,0.025,0.09],horizon:[0.3,0.22,0.32],below:[0.04,0.05,0.11],direct:[0.6,0.3,0.25],sky:[0.16,0.2,0.4],bounce:[0.04,0.04,0.07],mist:0.9,halo:0.6,clouds:0.3,fog:0,cirrus:0.4,stars:0.25,exposure:0.7,cloudType:{dewSpread:5,tower:0.2,layer:0.5,dark:0.4},grade:{shadows:[0.94,0.98,1.1],highlights:[1.04,0.98,1],punch:0}},storm:{name:"Storm light",bearing:40,elevation:9,zenith:[0.01,0.025,0.041],horizon:[0.257,0.334,0.34],below:[0.022,0.051,0.077],direct:[1.71,1.64,1.29],sky:[0.11,0.19,0.26],bounce:[0.056,0.076,0.1],mist:1.32,halo:0.745,clouds:0.85,fog:0,cirrus:0.45,stars:0,exposure:0.35,cloudType:{dewSpread:2,tower:0.95,layer:0,dark:1},grade:{shadows:[0.96,1,1.04],highlights:[1,1,0.99],punch:0.08}},night:{name:"Moonlight",bearing:150,elevation:18,zenith:[0.002,0.004,0.016],horizon:[0.037,0.08,0.16],below:[0.003,0.009,0.034],direct:[0.292,0.51,0.84],sky:[0.047,0.093,0.2],bounce:[0.011,0.021,0.041],mist:0.78,halo:0.52,clouds:0.25,fog:0,cirrus:0.2,stars:1,exposure:1.4,cloudType:{dewSpread:6,tower:0.2,layer:0.3,dark:0.4},grade:{shadows:[0.92,0.98,1.12],highlights:[0.98,1,1.04],punch:0}}},Ju={solid:"Solid",volume:"Volume"},xu=Object.keys(Ca),gu=Object.keys(Qt);var Ot=(o,i,c)=>o+(i-o)*c,ve=(o,i,c)=>Math.min(c,Math.max(i,o)),Re=(o,i,c)=>{let u=ve((c-o)/(i-o),0,1);return u*u*(3-2*u)};var _i=6371,el=Math.PI/180,Uo=180/Math.PI,JI="EDEM0001",ws=16,xI=65535,qR=255,NR=1000,vR=0.005,YR=256,GR=Math.sin(76*el),gI=Math.sin(-68*el),XI=28,MI=50,Xu=18,qI=3,KI=0.82,wR=0.45,Gs=0.002,UR=0,OR=-160,NI=85,zR=89.2,vI=[35,110,260,520],YI=90;function P0(o){return((o+180)%360+360)%360-180}function qu(o){return Math.max(-YI,Math.min(YI,o))}function Mu(o,i){return o[0]*i[0]+o[1]*i[1]+o[2]*i[2]}function GI(o,i){return[o[1]*i[2]-o[2]*i[1],o[2]*i[0]-o[0]*i[2],o[0]*i[1]-o[1]*i[0]]}function KR(o){let i=o+1831565813|0;return i=Math.imul(i^i>>>15,1|i),i^=i+Math.imul(i^i>>>7,61|i),(i^i>>>14)>>>0}function wI(o){let i=KR(o);return[i/4294967296,i]}function jR(o){if(o.length<ws)throw Error("Earth DEM binary is truncated.");for(let i=0;i<JI.length;i++)if(o[i]!==JI.charCodeAt(i))throw Error("Invalid Earth DEM header.")}function VR(o,i,c,u){for(let D=0;D<u;D++){let b=Math.abs(90-(D+0.5)/u*180);if(b<=NI)continue;let A=Re(NI,zR,b),B=D*c,L=0,y=0;for(let I=0;I<c;I++)L+=o[B+I]??0,y+=i[B+I]??0;let S=L/c,R=y/c;for(let I=0;I<c;I++){let H=B+I;o[H]=(o[H]??0)*(1-A)+S*A,i[H]=(i[H]??0)*(1-A)+R*A}}}function _R(o,i,c){let u=i*c,D=new Uint8Array(u),b=new Int32Array(u),A=Math.floor((OR+180)/360*i),L=Math.floor((90-UR)/180*c)*i+A;if((o[L]??1)>Gs)return D;let y=0,S=0;D[L]=1,b[S++]=L;while(y<S){let R=b[y++],I=R/i|0,H=R-I*i,N=I*i+(H===0?i-1:H-1),X=I*i+(H===i-1?0:H+1);if(D[N]===0&&(o[N]??1)<=Gs)D[N]=1,b[S++]=N;if(D[X]===0&&(o[X]??1)<=Gs)D[X]=1,b[S++]=X;if(I>0){let g=R-i;if(D[g]===0&&(o[g]??1)<=Gs)D[g]=1,b[S++]=g}if(I+1<c){let g=R+i;if(D[g]===0&&(o[g]??1)<=Gs)D[g]=1,b[S++]=g}}return D}function ZR(o){jR(o);let i=new DataView(o.buffer,o.byteOffset,o.byteLength),c=i.getUint16(8,!0),u=i.getUint16(10,!0),D=i.getInt16(12,!0),b=i.getInt16(14,!0),A=c*u;if(o.length<ws+A*3)throw Error("Earth DEM payload is incomplete.");let B=new Float32Array(A),L=new Float32Array(A),y=ws,S=ws+A,R=ws+A*2,I=(b-D)/xI,H=0;for(let g=0;g<A;g++){let Y=(o[y+g]??0)<<8|(o[S+g]??0);H=H+Y&xI,B[g]=(D+H*I)/NR,L[g]=(o[R+g]??0)/qR}VR(B,L,c,u);let N=_R(B,c,u),X=new Float32Array(A*2);for(let g=0;g<A;g++)X[g*2]=B[g],X[g*2+1]=L[g];return{width:c,height:u,elevationsKm:B,waterMask:L,oceanMask:N,gpuData:X}}async function jI(o){let i=await fetch(o);if(!i.ok||!i.body)throw Error(`Could not load Earth elevation data (${i.status}).`);let c=i.body.pipeThrough(new DecompressionStream("gzip")),u=await new Response(c).arrayBuffer();return ZR(new Uint8Array(u))}function Fn(o,i,c){let{width:u,height:D,elevationsKm:b,waterMask:A,oceanMask:B}=o,L=(P0(c)+180)/360,y=Math.max(0,Math.min(1,(90-qu(i))/180)),S=L*u-0.5,R=Math.max(0,Math.min(D-1,y*D-0.5)),I=(Math.floor(S)%u+u)%u,H=(I+1)%u,N=Math.floor(R),X=Math.min(D-1,N+1),g=S-Math.floor(S),Y=R-N,ee=(re)=>{let le=re[N*u+I]??0,Z=re[N*u+H]??0,ne=re[X*u+I]??0,W=re[X*u+H]??0;return(le*(1-g)+Z*g)*(1-Y)+(ne*(1-g)+W*g)*Y},w=g<0.5?I:H,_=Y<0.5?N:X,ie=(B[_*u+w]??0)===1;return{elevationKm:ee(b),waterMask:ee(A),isOcean:ie}}var kR=[4.5,9],UI=12;function WR(o,i){let c=Math.PI,u=1/0;for(let D=0;D<UI;D++){let b=D*Math.PI*2/UI,A=Math.sin(b),B=Math.cos(b),L=0;for(let y of kR){let S=Vi(i,[A*y,B*y]),R=Fn(o,S.latDeg,S.lonDeg),I=R.isOcean||R.waterMask>=KI?-0.35:0;L+=R.elevationKm+I}if(L<u)u=L,c=b}return c}function e5(o,i){let c=0,u=[0.45,0.3,0.15,0.1];for(let D=0;D<vI.length;D++){let b=vI[D],A=0,B=8;for(let L=0;L<B;L++){let y=L*Math.PI*2/B,S=Vi(i,[Math.cos(y)*b,Math.sin(y)*b]);if(Fn(o,S.latDeg,S.lonDeg).isOcean)A++}if(A>0)c+=(u[D]??0)*Math.min(1,A/3)}return Math.min(1,c)}function VI(o,i,c){let u={latDeg:i,lonDeg:c},D=1/0,b=-1/0,A=1/0,B=0;for(let g=-1;g<=1;g++)for(let Y=-1;Y<=1;Y++){let ee=Vi(u,[Y*XI,g*XI]),w=Fn(o,ee.latDeg,ee.lonDeg);if(w.elevationKm<D)D=w.elevationKm;if(w.elevationKm>b)b=w.elevationKm;if(w.isOcean)B++;let _=Vi(u,[Y*MI,g*MI]),ie=Fn(o,_.latDeg,_.lonDeg);if(ie.elevationKm<A)A=ie.elevationKm}let L=1/0,y=!1,S=!1,R=[];for(let g=-Xu;g<=Xu;g+=qI)for(let Y=-Xu;Y<=Xu;Y+=qI){let ee=Vi(u,[Y,g]),w=Fn(o,ee.latDeg,ee.lonDeg);if(w.elevationKm<L)L=w.elevationKm;if(w.isOcean)y=!0;if(w.waterMask>=KI)R.push(w.elevationKm);else if(w.waterMask>=wR)S=!0}let I=null;if(R.length>0){R.sort((Y,ee)=>Y-ee);let g=Math.floor((R.length-1)*0.02);I=R[g]??R[0]}let H=y||B>0&&L<=0.15,N=H?1:e5(o,u),X=WR(o,u);return{localReliefKm:Math.max(0,b-D),minNearbyElevationKm:Math.min(D,A),patchMinElevationKm:L,isCoastalOcean:H,oceanProximity:N,lakeElevationKm:I,hasRiver:S,vantageAzimuthRad:X}}function I0(o,i,c){let u=qu(i),D=P0(c),b=Fn(o,u,D);return{latDeg:u,lonDeg:D,...b,...VI(o,u,D)}}function Us(o,i){let c=(Math.imul(i|0,2654435761)^1367130551)>>>0;for(let u=0;u<YR;u++){let[D,b]=wI(c),[A,B]=wI(b);c=B;let L=D*360-180,y=gI+A*(GR-gI),S=Math.asin(y)*Uo,R=Fn(o,S,L);if(!R.isOcean&&R.elevationKm>vR)return{latDeg:S,lonDeg:L,...R,...VI(o,S,L)}}return I0(o,46.55,7.98)}function L0(o,i){let c=qu(o)*el,u=P0(i)*el,D=Math.cos(c),b=Math.sin(c),A=Math.cos(u),B=Math.sin(u);return{east:[-B,0,A],up:[D*A,b,D*B],north:[-b*A,D,-b*B]}}function Nu(o,i){let c=_i/i,u=o.up[0]*c,D=o.up[1]*c,b=o.up[2]*c,A=Math.floor(u),B=Math.floor(D),L=Math.floor(b);return{cell:[A,B,L],frac:[u-A,D-B,b-L]}}function Vi(o,i){let[c,u]=i,D=Math.hypot(c,u);if(D<0.000000001)return{latDeg:qu(o.latDeg),lonDeg:P0(o.lonDeg)};let b=L0(o.latDeg,o.lonDeg),A=D/_i,B=Math.cos(A),L=Math.sin(A),y=c/D,S=u/D,R=B*b.up[0]+L*(y*b.east[0]+S*b.north[0]),I=B*b.up[1]+L*(y*b.east[1]+S*b.north[1]),H=B*b.up[2]+L*(y*b.east[2]+S*b.north[2]),N=Math.asin(Math.max(-1,Math.min(1,I)))*Uo,X=Math.abs(I)>0.9999999999?P0(o.lonDeg):Math.atan2(H,R)*Uo;return{latDeg:N,lonDeg:P0(X)}}function _I(o,i,c){let u=L0(o.latDeg,o.lonDeg),D=L0(i.latDeg,i.lonDeg),b=Math.sin(c),A=Math.cos(c),B=[b*u.east[0]+A*u.north[0],b*u.east[1]+A*u.north[1],b*u.east[2]+A*u.north[2]],L=GI(u.up,D.up),y=Math.hypot(L[0],L[1],L[2]),S=B;if(y>0.000000001){let R=Math.max(-1,Math.min(1,Mu(u.up,D.up))),I=[L[0]/y,L[1]/y,L[2]/y],H=GI(I,B),N=Mu(I,B);S=[B[0]*R+H[0]*y+I[0]*N*(1-R),B[1]*R+H[1]*y+I[1]*N*(1-R),B[2]*R+H[2]*y+I[2]*N*(1-R)]}return Math.atan2(Mu(S,D.east),Mu(S,D.north))}function ZI(o,i){if(i.x===0&&i.z===0)return o;let c=_i/(_i+Math.max(0,i.altitude));return Vi(o,[i.x*c,i.z*c])}function kI(o,i){let c=o.createTexture();return o.bindTexture(o.TEXTURE_2D,c),o.texStorage2D(o.TEXTURE_2D,1,o.RG32F,i.width,i.height),o.texSubImage2D(o.TEXTURE_2D,0,0,0,i.width,i.height,o.RG,o.FLOAT,i.gpuData),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.REPEAT),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),c}var OI=3,t5=/^([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*°?\s*([NSEWnsew])?$/,a5={positive:"N",negative:"S",maxAbs:90},l5={positive:"E",negative:"W",maxAbs:180};function zI(o,i){let c=t5.exec(o.trim());if(!c)return null;let u=c[1],D=c[2]?.toUpperCase(),b=u.startsWith("+")||u.startsWith("-");if(D&&b)return null;if(D&&D!==i.positive&&D!==i.negative)return null;let A=Number(u);if(!Number.isFinite(A))return null;let B=D===i.negative?-A:A;return Math.abs(B)<=i.maxAbs?B:null}function Ab(o){return`${o.latDeg.toFixed(OI)}, ${P0(o.lonDeg).toFixed(OI)}`}function Hb(o){let i=o.trim();if(!i)return null;let c=i.includes(",")?i.split(","):i.split(/\s+/);if(c.length!==2)return null;let u=zI(c[0],a5),D=zI(c[1],l5);if(u===null||D===null)return null;return{latDeg:u,lonDeg:D}}var Pb=20,o5=23.44;function n5(o,i){return((o-i+180)%360+360)%360-180}function r5(o,i,c,u){return Re(i-u,i+u,o)*(1-Re(c-u,c+u,o))}function Aa(o,i,c,u){let[D,b,A,B]=c,L=(A+B)*0.5,y=(B-A)*0.5,S=Math.abs(n5(i,L)),R=1-Re(y-u,y+u,S);return r5(o,D,b,u)*R}function vu(o){let{latDeg:i,lonDeg:c,elevationKm:u,minNearbyElevationKm:D}=o,b=Math.abs(i),A=o.declinationDeg??Pb,B=o.oceanProximity??1-Re(0.02,0.25,D),L=o.localReliefKm??Math.max(0,u-D),y=o.waterMask??0,S=Math.tanh(i/22)*(A/o5),R=Aa(i,c,[-30,-16,11,25],3.5),I=Aa(i,c,[-27.5,-21,13.5,17.5],2.2),H=Aa(i,c,[26,40.5,-119,-104],3.5),N=Aa(i,c,[34.5,38.5,-114.5,-108.5],1.8),X=Aa(i,c,[14,33,-18,60],4.5),g=Aa(i,c,[36,46,54,106],4),Y=Aa(i,c,[-31,-18,114,144],4),ee=Aa(i,c,[-29,-15,-73,-66],2.5),w=Aa(i,c,[-51,-38,-71,-64],2.5)*(1-Re(0.4,1,B)),_=Math.max(R,H,X,g,Y,ee,w*0.55),ie=(1-Re(0.015,0.06,Math.max(0,u)))*B*(1-Re(26,40,b))*(1-_*0.85),le=Re(0.18,0.55,y)*(1-Re(0.76,0.92,y))*(1-Re(0.15,0.8,Math.max(0,u))),Z=Math.min(1,Math.max(ie,le*0.85)),ne=1-Re(3.2,5.2,u),W=Math.min(1,Math.max(0,_*ne*(1-Z*0.72))),We=Math.min(1,Math.max(0,1-W+Z*0.35+B*0.15*(1-_))),Ye=Aa(i,c,[16,31,-14,56],4)*(1-Re(0.9,1.8,u)),He=Math.min(1,Math.max(I*0.96,Ye*0.72,Y*0.42)*(1-Re(1.2,2,u))*(1-Z)),je=Math.min(1,Math.max(N*0.95,H*0.45)),z=Math.min(1,je*Re(0.35,0.85,L)),be=Math.max(Aa(i,c,[58,71.5,4,27],2.5),Aa(i,c,[-47.5,-43.2,166,169.5],1.5),Aa(i,c,[-55.5,-41,-76.5,-71.5],2),Aa(i,c,[52,62,-152,-126],2.5),Aa(i,c,[60,72,-55,-13],2.5)),fe=Math.min(1,be*Re(0.35,0.65,B)*Re(0.55,0.92,L)*(1-W)),Ce=Aa(i,c,[45,70,-12,24],5),ue=Ot(5,0.32,Re(0,78,b)**1.45),$t=S*0.55*Re(12,55,b),x=Ce*0.55,de=W*2.1,se=Math.max(0.15,ue+$t+x+de),ce=Aa(i,c,[60,83,-72,-16],3)*Re(0.4,1.1,u),ot=Re(-64,-70,i),Ze=Re(se+0.15,se+0.9,u)*Re(0.2,0.6,We),Oe=Math.min(1,Math.max(ce,ot,Ze)),At=Math.max(0.05,se-1.05),Lt=Ot(At,0.08,Re(0.55,0.92,W)),Jt=Ot(1,0.08,Re(0.28,0.85,W)),il=Math.min(1.25,Jt+Z*0.65),dl=Ot(0.58,1,Re(0.18,0.85,u)),Cl=Ot(dl,0,Re(0.35,0.78,W)),Ol=1-Re(64,73,b),xt=Math.min(1.1,(Cl+Z*0.45)*Ol),Ra=Math.max(R,H,Y*0.75),co=[Ot(0.42,0.52,Ra),Ot(0.3,0.21,Ra),Ot(0.16,0.1,Ra)],Wt=[Ot(1,Ot(1.22,1.48,Ra),W),Ot(1,Ot(1.02,0.72,Ra),W),Ot(1,Ot(0.84,0.44,Ra),W)];return{aridity:W,moisture:We,duneStrength:He,strataStrength:je,fjordPotential:fe,canyonPotential:z,wetland:Z,glacier:Oe,snowLineKm:se,treeLineKm:Lt,greeneryScale:il,forestScale:xt,desertSand:co,rockTint:Wt}}function Yu(o,i,c=Pb){let u=o*el,D=c*el,b=Math.asin(Math.max(-1,Math.min(1,Math.sin(u)*Math.sin(D)+Math.cos(u)*Math.cos(D))))*Uo,A=Math.asin(Math.max(-1,Math.min(1,Math.sin(u)*Math.sin(D)-Math.cos(u)*Math.cos(D))))*Uo,B=i.bearing;if(o<-5){let S=B*el;B=Math.atan2(Math.sin(S),-Math.cos(S))*Uo}let L=Math.max(Math.min(-8,A),Math.min(Math.max(-8,b),i.elevation)),y=Math.max(-8,Math.min(75,L));return{bearing:Math.round(B),elevation:Math.round(y*2)/2}}function Lb(o,i,c,u=Pb){let D=c*el,b=u*el,A=Math.asin(Math.max(-1,Math.min(1,Math.sin(D)*Math.sin(b)+Math.cos(D)*Math.cos(b))))*Uo,B=Math.asin(Math.max(-1,Math.min(1,Math.sin(D)*Math.sin(b)-Math.cos(D)*Math.cos(b))))*Uo,L=o.bearing;if(i!==null&&(i>=5&&c<-5||i<=-5&&c>5)){let H=L*el;L=Math.atan2(Math.sin(H),-Math.cos(H))*Uo}let S=Math.max(-8,Math.min(B,-8)),R=Math.min(75,Math.max(-8,A)),I=Math.max(S,Math.min(R,o.elevation));return{bearing:Math.round(L),elevation:Math.round(I*2)/2}}var tl=Math.PI/180,E0=0.004,Ib=30000,WI=89.8*tl,i5=12*tl,d5=55;function Zi(o,i){let c=Ca[o].camera,u=Math.sin(i*12.9898)*i5;return{x:Math.sin(u)*c.distance*0.3,z:-c.distance,altitude:c.altitude,yaw:u*0.5,pitch:c.pitch*tl,fov:c.fov}}function Os(o,i){let{previewCoords:c}=Ca[o];return{...Zi(o,i),lat:c.lat,lon:c.lon}}var s5=Math.PI,c5=4.4,$5=[-2.5,-2.1],u5=2.5,D5=4,p5=2.8,h5=2;function Gu(o,i=d5){let c=Number(o.latDeg.toFixed(4)),u=Number(o.lonDeg.toFixed(4)),D={lat:c,lon:u,fov:i},b=vu(o);if(b.fjordPotential>=0.35)return{...D,x:0,z:-c5,altitude:0.18,yaw:0,pitch:3*tl};if(b.canyonPotential>=0.35){let[L,y]=$5;return{...D,x:L,z:y,altitude:0.24,yaw:Math.atan2(-L,-y),pitch:-5*tl}}if(b.duneStrength>=0.45)return{...D,x:0,z:-u5,altitude:0.14,yaw:0.1,pitch:-1.5*tl};let A=o.vantageAzimuthRad??s5,B=(L,y,S)=>{let R=Math.sin(A)*L,I=Math.cos(A)*L;return{...D,x:R,z:I,altitude:y,yaw:Math.atan2(-R,-I),pitch:S*tl}};if(o.elevationKm>=1.5||o.localReliefKm>=0.9)return B(D5,0.34,4);if(o.elevationKm>=0.45||o.localReliefKm>=0.35)return B(p5,0.22,-1.5);return B(h5,0.12,-2)}function wl(o){return Math.max(-WI,Math.min(WI,o))}function al(o){return Number.isFinite(o)?Math.min(Ib,Math.max(E0,o)):E0}function e8(o,i){let c=Math.cos(o.pitch),u=[Math.sin(o.yaw)*c,Math.sin(o.pitch),Math.cos(o.yaw)*c],D=[Math.cos(o.yaw),0,-Math.sin(o.yaw)],b=[u[1]*D[2]-u[2]*D[1],u[2]*D[0]-u[0]*D[2],u[0]*D[1]-u[1]*D[0]],A=(o.x*o.x+o.z*o.z)/(2*_i);return{eye:[o.x,i-A+o.altitude,o.z],forward:u,right:D,up:b,tanHalfFov:Math.tan(o.fov*tl/2)}}function t8(o,i,c){if(c<=i)return o;let u=Math.tan(o*tl/2)*(i/c);return 2*Math.atan(u)/tl}function a8(o,i,c){let u=(B)=>B[0]*i[0]+B[1]*i[1]+B[2]*i[2],D=u(o.forward);if(D<=0.01)return null;let b=u(o.right)/(D*o.tanHalfFov),A=u(o.up)/(D*o.tanHalfFov);return[0.5+b/(2*c),0.5+A/2]}var o8={high:{label:"High",rangeLabel:"6–13 km"},mid:{label:"Mid",rangeLabel:"2–6.5 km"},low:{label:"Low",rangeLabel:"0.5–4.5 km"}},zt={cirrus:{id:"cirrus",code:"Ci",name:"Cirrus",band:"high",shortInfo:"6–13 km ASL · Thin, feathery ice wisps blown by upper winds. Lets direct sunlight through.",renderPath:"high",baseRangeMeters:[6000,13000],thicknessRangeMeters:[400,2200],defaultBaseMeters:9600,defaultThicknessMeters:1100,defaultDensity:1,defaultScale:1,defaultWindDeg:265,baseOpticalDepth:0.14,castsShadow:!1,diffusesSun:0.04,ambientCutMax:0.02},cirrocumulus:{id:"cirrocumulus",code:"Cc",name:"Cirrocumulus",band:"high",shortInfo:"6–12.5 km ASL · Fine rippled ice wavelets in high mottled patches.",renderPath:"high",baseRangeMeters:[6000,12500],thicknessRangeMeters:[300,1400],defaultBaseMeters:8400,defaultThicknessMeters:650,defaultDensity:1,defaultScale:1,defaultWindDeg:255,baseOpticalDepth:0.18,castsShadow:!1,diffusesSun:0.06,ambientCutMax:0.03},cirrostratus:{id:"cirrostratus",code:"Cs",name:"Cirrostratus",band:"high",shortInfo:"6–12.5 km ASL · Smooth translucent high ice veil that can produce a 22° solar halo.",renderPath:"high",baseRangeMeters:[6000,12500],thicknessRangeMeters:[400,1800],defaultBaseMeters:9000,defaultThicknessMeters:1000,defaultDensity:1,defaultScale:1,defaultWindDeg:260,baseOpticalDepth:0.16,castsShadow:!0,diffusesSun:0.14,ambientCutMax:0.08},altocumulus:{id:"altocumulus",code:"Ac",name:"Altocumulus",band:"mid",shortInfo:"2–6.5 km ASL · Shaded mid-altitude cellular rolls and puffs with open sky lanes.",renderPath:"mid",baseRangeMeters:[2000,8500],thicknessRangeMeters:[400,1600],defaultBaseMeters:4200,defaultThicknessMeters:800,defaultDensity:1,defaultScale:1,defaultWindDeg:235,baseOpticalDepth:1.5,castsShadow:!0,diffusesSun:0.25,ambientCutMax:0.14},altostratus:{id:"altostratus",code:"As",name:"Altostratus",band:"mid",shortInfo:"2–6.2 km ASL · Smooth grey-silver mid-level sheet that softly diffuses sunlight.",renderPath:"mid",baseRangeMeters:[2000,8200],thicknessRangeMeters:[500,2200],defaultBaseMeters:3700,defaultThicknessMeters:1100,defaultDensity:1,defaultScale:1,defaultWindDeg:230,baseOpticalDepth:1.85,castsShadow:!0,diffusesSun:0.72,ambientCutMax:0.26},cumulus:{id:"cumulus",code:"Cu",name:"Cumulus",band:"low",shortInfo:"0.6–4.5 km ASL base · Sunlit puffy domes with flat bases and crisp sky gaps.",renderPath:"low",baseRangeMeters:[600,6200],thicknessRangeMeters:[800,4200],defaultBaseMeters:1900,defaultThicknessMeters:2100,defaultDensity:1,defaultScale:1,defaultWindDeg:210,baseOpticalDepth:1,castsShadow:!0,diffusesSun:0.12,ambientCutMax:0.14},stratocumulus:{id:"stratocumulus",code:"Sc",name:"Stratocumulus",band:"low",shortInfo:"0.6–3.8 km ASL base · Lumpy low rolls and broad banks with narrow sky breaks.",renderPath:"low",baseRangeMeters:[600,5800],thicknessRangeMeters:[500,2000],defaultBaseMeters:1650,defaultThicknessMeters:1050,defaultDensity:1,defaultScale:1,defaultWindDeg:215,baseOpticalDepth:0.95,castsShadow:!0,diffusesSun:0.35,ambientCutMax:0.22},stratus:{id:"stratus",code:"St",name:"Stratus",band:"low",shortInfo:"0.5–3.0 km ASL base · Soft, flat grey low deck that dims direct sunlight.",renderPath:"low",baseRangeMeters:[500,5500],thicknessRangeMeters:[300,1300],defaultBaseMeters:1300,defaultThicknessMeters:650,defaultDensity:1,defaultScale:1,defaultWindDeg:205,baseOpticalDepth:0.8,castsShadow:!0,diffusesSun:0.78,ambientCutMax:0.34},nimbostratus:{id:"nimbostratus",code:"Ns",name:"Nimbostratus",band:"low",shortInfo:"0.6–3.2 km ASL base · Thick, dark rain-bearing deck with sagging virga and heavy shade.",renderPath:"low",baseRangeMeters:[600,5500],thicknessRangeMeters:[1200,4200],defaultBaseMeters:1400,defaultThicknessMeters:2500,defaultDensity:1,defaultScale:1,defaultWindDeg:200,baseOpticalDepth:1.4,castsShadow:!0,diffusesSun:0.92,ambientCutMax:0.48},cumulonimbus:{id:"cumulonimbus",code:"Cb",name:"Cumulonimbus",band:"low",shortInfo:"0.6–3.2 km ASL base, tops to 14 km · Towering storm cores with a wide downwind ice anvil.",renderPath:"low",baseRangeMeters:[600,5500],thicknessRangeMeters:[5500,12000],defaultBaseMeters:1500,defaultThicknessMeters:9000,defaultDensity:1,defaultScale:1,defaultWindDeg:210,baseOpticalDepth:1.35,castsShadow:!0,diffusesSun:0.65,ambientCutMax:0.44}},Ko=Object.keys(zt),n8=["high","mid","low"],Er={high:Ko.filter((o)=>zt[o].band==="high"),mid:Ko.filter((o)=>zt[o].band==="mid"),low:Ko.filter((o)=>zt[o].band==="low")},Oo={min:600,max:6000,step:50},zs=2000,Wi={min:0.2,max:2,step:0.05},ed={min:0.4,max:2.4,step:0.05},l8=1600,b5=2400,Eb=14200,f5=0.52,ki=1000,B5=Math.PI/180,Tn=0.004;function r8(o){return o!==null&&Object.hasOwn(zt,o)}function i8(o){return o==="auto"||o==="manual"}function Rn(o){return(o%360+360)%360}function m0(o,i){return Math.round(o/i)*i}function zo(o,i){let c=zt[o],u=ve(Math.round(i.baseMeters),c.baseRangeMeters[0],c.baseRangeMeters[1]),D=Math.min(c.thicknessRangeMeters[1],Math.max(c.thicknessRangeMeters[0],Eb-u)),b=ve(Math.round(i.thicknessMeters),c.thicknessRangeMeters[0],D);return{enabled:Boolean(i.enabled),coverage:ve(i.coverage,0,1),baseMeters:u,thicknessMeters:b,density:ve(i.density,Wi.min,Wi.max),scale:ve(i.scale,ed.min,ed.max),windDirectionDeg:Math.round(Rn(i.windDirectionDeg))}}function mb(o,i){let c=zt[o];return zo(o,{enabled:!1,coverage:0,baseMeters:c.defaultBaseMeters,thicknessMeters:c.defaultThicknessMeters,density:c.defaultDensity,scale:c.defaultScale,windDirectionDeg:c.defaultWindDeg,...i})}function d8(o,i){let c=Ko.map((u)=>{if(u!==o)return[u,mb(u)];return[u,mb(u,{enabled:!0,coverage:1,...i!==void 0?{baseMeters:i}:{}})]});return Object.fromEntries(c)}function Cb(){let o=Ko.map((i)=>[i,mb(i)]);return Object.fromEntries(o)}function s8(o){let{earth:i,biome:c,lighting:u,sunElevationDeg:D,fog:b}=o,A=Math.abs(i.latDeg),B=o.declinationDeg??20,L=Math.tanh(i.latDeg/22)*(B/23.44),y=i.latDeg>=0?1:-1,S=1-Re(18,36,A),R=Rn(Ot(72,260,S)+i.lonDeg*0.35%40),I=Rn(R+25*y),H=Rn(R+50*y),N=Math.max(0,(i.elevationKm+Math.max(0.6,i.localReliefKm*1.15))*ki),X=i.lakeElevationKm!==null?(i.lakeElevationKm+0.85)*ki:0,g=c.aridity*450,Y=L*180,ee=ve(m0(Math.max(1650,N+550,X)+g+Y,50),1000,5600),w=ve(m0(Math.max(4200,ee+2000),50),3400,8200),_=ve(m0(Math.max(9400,w+3200),50),8200,12600),ie=u==="storm"?0.55:u==="dawn"?0.08:0,re=ve(o.storminess+ie*(1-o.storminess*0.55),0,1),le=1-Re(0.28,0.72,re),Z=Re(0.3,0.78,re),ne=1-Re(2,18,D),W=Re(18,52,D),We=ve(Re(0.35,1.4,b)*0.5+i.oceanProximity*0.25+c.moisture*0.25-c.aridity*0.55,0,1),Ye=u==="dawn",He=u==="morning"||u==="noon",je=u==="golden"||u==="sunset"||u==="bluehour",z=u==="night",be=le*(He?0.94:je?0.88:Ye?0.45:z?0.6:0.82)*(1-0.35*c.aridity),fe=le*(Ye?0.62:je?0.24:He?0.16:0.35)*(0.7+0.45*We)+Z*0.2*(1-Z),Ce=ve(Re(0.65,1.8,b)*0.68*le+(Ye?0.18*We:0),0,0.85),ue=Z*0.66*(1-0.45*c.aridity),$t=Z*(0.72+0.18*W)*(1-0.4*c.aridity),x=le*(je?0.28:Ye?0.38:He?0.22:0.26)+Z*0.22*(1-Z*0.5),de=ve(Z*0.44+Re(0.85,2,b)*0.32,0,0.82),se=ve(le*(je?0.44:Ye?0.46:He?0.36:z?0.26:0.4)+Z*0.56,0,0.8),ce=le*(Ye?0.18:0.06)*(1-0.5*c.aridity),ot=ve(Z*0.26+ne*0.12*le*We,0,0.55),Ze=(Oe,At,Lt,Jt,il,dl,Cl)=>zo(Oe,{enabled:At>=0.08,coverage:At>=0.08?Number(ve(At,0,1).toFixed(2)):0,baseMeters:m0(Lt,50),thicknessMeters:m0(Jt,50),density:Number(il.toFixed(2)),scale:Number(dl.toFixed(2)),windDirectionDeg:Cl});return{cirrus:Ze("cirrus",se,_+300,1100,0.95+0.2*Z,1,H),cirrocumulus:Ze("cirrocumulus",ce,_-700,600,0.95,1,Rn(H-8*y)),cirrostratus:Ze("cirrostratus",ot,_-200,1000,0.9,1.05,H),altocumulus:Ze("altocumulus",x,w+200,800,1,1,I),altostratus:Ze("altostratus",de,w-250,1150,1+0.15*Z,1.05,Rn(I-6*y)),cumulus:Ze("cumulus",be,ee+100,1900+600*W,1,1,R),stratocumulus:Ze("stratocumulus",fe,ee-150,1000,0.95,1.05,Rn(R+6*y)),stratus:Ze("stratus",Ce,Math.max(900,ee-450),650,0.95,1.1,Rn(R-4*y)),nimbostratus:Ze("nimbostratus",ue,Math.max(1050,ee-350),2400,1.15,1.05,Rn(R-8*y)),cumulonimbus:Ze("cumulonimbus",$t,Math.max(1150,ee-250),8800+1200*re,1.18,1,R)}}function A5(o){let i=o*B5;return[Math.sin(i),Math.cos(i)]}function c8(o){let i=ve(o.globalClouds,0,1),u=ve(o.cloudHeightMeters,Oo.min,Oo.max)-zs,D=0,b={};for(let w of Er.low){let _=zo(w,o.layers[w]),ie=zt[w],re=_.enabled&&i>Tn?ve(_.coverage*i,0,1):0,le=ve(_.baseMeters+u,ie.baseRangeMeters[0],ie.baseRangeMeters[1]),Z=ve(_.thicknessMeters,ie.thicknessRangeMeters[0],Math.min(ie.thicknessRangeMeters[1],Eb-le));if(b[w]={baseM:le,thickM:Z,effCover:re},re>Tn)D=Math.max(D,le)}let A=D>0?D+l8:0,B={};for(let w of Er.mid){let _=zo(w,o.layers[w]),ie=zt[w],re=_.enabled&&i>Tn?ve(_.coverage*i,0,1):0,le=D>0?Math.min(ie.baseRangeMeters[1],D+l8):ie.baseRangeMeters[0],Z=ve(_.baseMeters+u*0.85,Math.max(ie.baseRangeMeters[0],le),ie.baseRangeMeters[1]),ne=ve(_.thicknessMeters,ie.thicknessRangeMeters[0],ie.thicknessRangeMeters[1]);if(B[w]={baseM:Z,thickM:ne,effCover:re},re>Tn)A=Math.max(A,Z)}let L={};for(let w of Er.high){let _=zo(w,o.layers[w]),ie=zt[w],re=_.enabled&&i>Tn?ve(_.coverage*i,0,1):0,le=A>0?Math.min(ie.baseRangeMeters[1],A+b5):ie.baseRangeMeters[0],Z=ve(_.baseMeters+u*0.7,Math.max(ie.baseRangeMeters[0],le),ie.baseRangeMeters[1]),ne=ve(_.thicknessMeters,ie.thicknessRangeMeters[0],ie.thicknessRangeMeters[1]);L[w]={baseM:Z,thickM:ne,effCover:re}}let y=Ko.map((w)=>{let _=zo(w,o.layers[w]),ie=b[w]??B[w]??L[w],re={..._,id:w,baseMeters:Math.round(ie.baseM),thicknessMeters:Math.round(ie.thickM),effectiveCoverage:ie.effCover,effectiveBaseKm:ie.baseM/ki,effectiveThicknessKm:ie.thickM/ki,windVec:A5(_.windDirectionDeg)};return[w,re]}),S=Object.fromEntries(y),R=1/0,I=0,H=!1;for(let w of Er.low){let _=S[w];if(_.effectiveCoverage<=Tn)continue;H=!0,R=Math.min(R,_.effectiveBaseKm),I=Math.max(I,_.effectiveBaseKm+_.effectiveThicknessKm)}let N=Er.mid.some((w)=>S[w].effectiveCoverage>Tn),X=Er.high.some((w)=>S[w].effectiveCoverage>Tn),g=1,Y=1,ee=0;for(let w of Ko){let _=S[w],ie=_.effectiveCoverage;if(ie<=Tn)continue;let re=zt[w],le=ve(_.density,0.3,1.8);g*=1-ie,Y*=1-ve(ie*re.diffusesSun*Math.min(1.25,le),0,1),ee+=ie*re.ambientCutMax*Math.min(1.3,le)}return{layers:S,lowShellBaseKm:H?R:0,lowShellTopKm:H?Math.min(Eb/ki,I):0,hasAnyLow:H,hasAnyMid:N,hasAnyHigh:X,overallCover:ve(1-g,0,1),sunDiffusion:ve(1-Y,0,1),ambientCut:ve(ee,0,f5)}}function $8(o){let{layers:i}=o,c=(b)=>{let A=i[b];return[A.effectiveCoverage,A.effectiveBaseKm,A.density,A.scale]},u=(b)=>{let A=i[b];return[A.effectiveCoverage,A.effectiveBaseKm,A.effectiveThicknessKm,A.density]},D=(b)=>{let A=i[b];return[A.scale,A.windVec[0],A.windVec[1]]};return{cloudGlobalCover:o.overallCover,cloudBase:o.lowShellBaseKm,cloudTop:o.lowShellTopKm,cloudSunDiffusion:o.sunDiffusion,cloudAmbientCut:o.ambientCut,cloudCi:c("cirrus"),cloudCiWind:i.cirrus.windVec,cloudCc:c("cirrocumulus"),cloudCcWind:i.cirrocumulus.windVec,cloudCs:c("cirrostratus"),cloudCsWind:i.cirrostratus.windVec,cloudAc:c("altocumulus"),cloudAcWind:i.altocumulus.windVec,cloudAs:c("altostratus"),cloudAsWind:i.altostratus.windVec,cloudCu:u("cumulus"),cloudCuGeom:D("cumulus"),cloudSc:u("stratocumulus"),cloudScGeom:D("stratocumulus"),cloudSt:u("stratus"),cloudStGeom:D("stratus"),cloudNs:u("nimbostratus"),cloudNsGeom:D("nimbostratus"),cloudCb:u("cumulonimbus"),cloudCbGeom:D("cumulonimbus")}}function u8(o){let i=[];for(let c of Ko){let u=zo(c,o[c]);if(!u.enabled)continue;let D=zt[c];i.push(`${D.code}:${Math.round(u.coverage*100)},${u.baseMeters},${u.thicknessMeters},${Math.round(u.density*100)},${Math.round(u.scale*100)},${u.windDirectionDeg}`)}return i.join(";")}var H5=Object.fromEntries(Ko.map((o)=>[zt[o].code,o]));function D8(o){if(!o)return null;let i={...Cb()},c=!1;for(let u of o.split(";")){let[D,b]=u.split(":");if(!D||!b)continue;let A=H5[D];if(!A)continue;let B=b.split(",").map(Number);if(B.length<6||B.some((L)=>!Number.isFinite(L)))continue;i[A]=zo(A,{enabled:!0,coverage:B[0]/100,baseMeters:B[1],thicknessMeters:B[2],density:B[3]/100,scale:B[4]/100,windDirectionDeg:B[5]}),c=!0}return c?i:null}function Fb(o,i){if(o===i)return!0;for(let c of Ko){let u=o[c],D=i[c];if(u.enabled!==D.enabled)return!1;if(!u.enabled)continue;if(u.coverage!==D.coverage||u.baseMeters!==D.baseMeters||u.thicknessMeters!==D.thicknessMeters||u.density!==D.density||u.scale!==D.scale||u.windDirectionDeg!==D.windDirectionDeg)return!1}return!0}function wu(o){if(!Number.isFinite(o))return zs;if(o<=20)return ve(m0(zs+o*ki,Oo.step),Oo.min,Oo.max);return ve(m0(o,Oo.step),Oo.min,Oo.max)}var me={height:0,surface:1,shadow:2,noise:3,history:4,image:5,bakeSource:6,bakeEroded:7,bakeOriginal:8,blueNoise:9,earthDem:10,starMap:11,valleyFloor:12},yn=96,td=48,oa=2048;var P5=4,L5=40,I5=0.6,E5=0,m5=15,C5=0.15,F5=0.9,T5=0.8,R5=0.6,y5=0.7;function p8(o){let{sunElevationDeg:i,isMoonlight:c,cloudCover:u,ripples:D,storminess:b}=o,A=c?0:Re(P5,L5,i),B=c?1:1-Re(E5,m5,i),L=ve(Re(C5,F5,D)*T5+b,0,1);return{burn:A*(1-I5*u),wind:L,steam:B*(1-R5*L),pooling:B*(1-y5*u)*(1-L)}}function h8(o){return[o.burn,o.wind,o.steam,o.pooling]}var Tb={min:0,max:3},Rb={min:0.03,max:0.5},Uu=[{title:"Terrain",sliders:[{key:"relief",label:"Relief",min:0.4,max:1.8,step:0.01},{key:"erosion",label:"Erosion",min:0,max:2.5,step:0.01},{key:"water",label:"Water level",min:-1,max:1.5,step:0.01},{key:"ripples",label:"Ripples",min:0,max:1,step:0.01}]},{title:"Nature",sliders:[{key:"greenery",label:"Greenery",min:0,max:2,step:0.01},{key:"forest",label:"Forest",min:0,max:2,step:0.01},{key:"flowers",label:"Flowers",min:0,max:2,step:0.01},{key:"snow",label:"Snow",min:0,max:2,step:0.01}]},{title:"Sky",sliders:[{key:"bearing",label:"Sun bearing",min:-180,max:180,step:1,unit:"°"},{key:"elevation",label:"Sun height",min:-8,max:75,step:0.5,unit:"°"},{key:"clouds",label:"Clouds",min:0,max:1,step:0.01},{key:"cloudStorminess",label:"Storminess",min:0,max:1,step:0.01},{key:"cloudHeight",label:"Cloud height",...Oo,unit:" m"},{key:"haze",label:"Haze",min:0,max:8,step:0.01},{key:"fog",label:"Fog",...Tb,step:0.01},{key:"fogHeight",label:"Fog top",...Rb,step:0.01,unit:" km"}]},{title:"Film",sliders:[{key:"exposure",label:"Exposure",min:-2.5,max:2.5,step:0.05,unit:" EV"},{key:"contrast",label:"Contrast",min:-0.5,max:1,step:0.01},{key:"saturation",label:"Saturation",min:0,max:1.8,step:0.01},{key:"warmth",label:"Warmth",min:-1.5,max:1.5,step:0.01},{key:"bloom",label:"Bloom",min:0,max:3,step:0.01},{key:"grain",label:"Grain",min:0,max:1.5,step:0.01},{key:"vignette",label:"Vignette",min:0,max:1.2,step:0.01}]}],ad=(o,i)=>[o[0]*i,o[1]*i,o[2]*i],S5={zenith:ad(Qt.bluehour.zenith,0.3),horizon:ad(Qt.bluehour.horizon,0.28),below:ad(Qt.bluehour.below,0.35),direct:ad(Qt.bluehour.direct,0.02),sky:ad(Qt.bluehour.sky,0.3),bounce:ad(Qt.bluehour.bounce,0.35),mist:0.8,halo:0.25,cirrus:0.3,stars:0.8,exposure:1.3},ld=[{elevation:-10,key:S5},{elevation:-4,key:Qt.bluehour},{elevation:2,key:Qt.sunset},{elevation:7,key:Qt.golden},{elevation:24,key:Qt.morning},{elevation:55,key:Qt.noon}];var yb=0.0001;function b8(o){let i=ld[0],c=ld[ld.length-1],u=Math.min(c.elevation,Math.max(i.elevation,o)),D=ld.findIndex((R)=>R.elevation>=u);if(D<=0)D=1;let b=ld[D-1],A=ld[D],B=(u-b.elevation)/(A.elevation-b.elevation),L=B*B*(3-2*B),y=(R)=>[0,1,2].map((I)=>Math.exp(Math.log(Math.max(b.key[R][I],yb))*(1-L)+Math.log(Math.max(A.key[R][I],yb))*L)),S=(R,I)=>R+(I-R)*L;return{zenith:y("zenith"),horizon:y("horizon"),below:y("below"),direct:y("direct"),sky:y("sky"),bounce:y("bounce"),mist:S(b.key.mist,A.key.mist),halo:S(b.key.halo,A.key.halo),cirrus:S(b.key.cirrus,A.key.cirrus),stars:S(b.key.stars,A.key.stars),exposure:S(b.key.exposure,A.key.exposure)}}function Q5(o,i){if(Math.abs(i-o.elevation)<0.000001||o.stars>=1)return{...o,elevation:i};let c=b8(o.elevation),u=b8(i),D=(A)=>[0,1,2].map((B)=>o[A][B]*(u[A][B]/Math.max(c[A][B],yb))),b=(A,B,L)=>A*(L/Math.max(B,0.001));return{...o,elevation:i,zenith:D("zenith"),horizon:D("horizon"),below:D("below"),direct:D("direct"),sky:D("sky"),bounce:D("bounce"),mist:b(o.mist,c.mist,u.mist),halo:b(o.halo,c.halo,u.halo),cirrus:b(o.cirrus,c.cirrus,u.cirrus),stars:Math.max(o.stars,u.stars-c.stars),exposure:o.exposure+u.exposure-c.exposure}}var B8={relief:1,erosion:1,water:0,ripples:0.3},A8={greenery:1,forest:1,flowers:1,snow:1,crowns:"solid"},J5={cloudMode:"auto",cloudHeight:zs,haze:1,fogHeight:0.15},x5={exposure:0,contrast:0.12,saturation:1.05,warmth:0,bloom:1,grain:0.3,vignette:0.35},g5=new Set(["exposure","contrast","saturation","warmth","bloom","grain","vignette"]),H8=7,P8=99999;function X5(o){let i=Qt[o];return{lighting:o,bearing:i.bearing,elevation:i.elevation,clouds:i.clouds,cloudStorminess:o==="storm"?0.85:0.12,cloudLayers:Cb(),fog:i.fog,...J5,...x5}}function C0(o="alpine",i="golden"){return{landscape:o,seed:H8,...B8,...A8,...X5(i)}}function L8(o,i){return{...o,landscape:i,seed:H8,...B8,...A8}}function I8(o,i){let c=Qt[i];return{...o,lighting:i,bearing:c.bearing,elevation:c.elevation}}function Sb(o,i){if(o===i)return!0;for(let c of Object.keys(o)){if(c==="cloudLayers"){if(!Fb(o.cloudLayers,i.cloudLayers))return!1;continue}if(o[c]!==i[c])return!1}return!0}function Qb(o,i){if(o===i)return!1;let c=!1;for(let u of Object.keys(i)){if(u==="cloudLayers"){if(!Fb(o.cloudLayers,i.cloudLayers))return!1;continue}if(o[u]===i[u])continue;if(!g5.has(u))return!1;c=!0}return c}function Jb(){return 1+Math.floor(Math.random()*P8)}function E8(o){return Math.min(P8,Math.max(0,Math.round(o)))}function M5(o,i){let c=o*Math.PI/180,u=i*Math.PI/180;return[Math.sin(c)*Math.cos(u),Math.sin(u),Math.cos(c)*Math.cos(u)]}var q5=1.1,m8=0.12,C8=m8*1000,f8=97,xb={latDeg:46.55,lonDeg:7.98,elevationKm:1.6,waterMask:0,isOcean:!1,localReliefKm:1.4,minNearbyElevationKm:0.6,patchMinElevationKm:0.9,isCoastalOcean:!1,oceanProximity:0.2,lakeElevationKm:null,hasRiver:!1},N5=0.08,v5=0.25,Y5=1.4,G5=0.08,w5=0.18,U5=1.5,O5=2.4;function z5(o){let{earth:i,aridity:c,effectiveFjord:u,effectiveCanyon:D,isArchipelago:b,hasPresetBasin:A,valleyLakeFloorKm:B}=o;if(i.isCoastalOcean||u>=0.35)return 0;if(i.lakeElevationKm!==null)return i.lakeElevationKm;if(c>=0.45||D>=0.25)return i.patchMinElevationKm-v5-D*Y5;if(b)return i.patchMinElevationKm+G5;if(A)return B;return i.patchMinElevationKm-N5}function io(o,i=xb){let c=Ca[o.landscape],u=Qt[o.lighting],D=Q5(u,o.elevation),b=vu(i),A=c.shape.reliefKm,B=Math.max(b.fjordPotential,o.landscape==="fjord"?1-b.aridity:0),L=b.canyonPotential,y=o.landscape==="archipelago"&&b.aridity<0.45&&i.lakeElevationKm===null,S=i.isCoastalOcean||B>=0.35,I=i.lakeElevationKm===null&&B<0.35&&b.aridity<0.45&&L<0.25&&b.duneStrength<0.2?y?1:c.shape.basinDepth*Re(0.22,0.52,i.localReliefKm):0,H=I>0.15&&(o.landscape==="alpine"||o.landscape==="highlands"||o.landscape==="dolomites"),N=i.patchMinElevationKm+w5,X=z5({earth:i,aridity:b.aridity,effectiveFjord:B,effectiveCanyon:L,isArchipelago:y,hasPresetBasin:H,valleyLakeFloorKm:N}),g=o.water*m8,Y=X+g,ee=g,w=M5(o.bearing,o.elevation),_=L0(i.latDeg,i.lonDeg),ie=Nu(_,td),re=Number(i.latDeg.toFixed(6)),le=Number(i.lonDeg.toFixed(6)),Z=Math.max(c.shape.terrace,b.strataStrength*0.72),ne={baseCells:c.shape.baseCells,octaves:c.shape.octaves,ridge:c.shape.ridge,warp:c.shape.warp,sharpness:c.shape.sharpness,terrace:Z,basinDepth:c.shape.basinDepth,basinFloor:c.shape.basinFloor,basinRadius:c.shape.basinRadius,ringHeight:c.shape.ringHeight,ringRadius:c.shape.ringRadius,reliefScale:o.relief,reliefKm:A,localReliefKm:i.localReliefKm,erosion:c.shape.erosion*o.erosion,seed:o.seed,earthEast:_.east,earthUp:_.up,earthNorth:_.north,worldTileCell:ie.cell,worldTileFrac:ie.frac,baseWaterLevelKm:X,isOcean:S?1:0,hasLake:i.lakeElevationKm!==null?1:0,aridity:b.aridity,duneStrength:b.duneStrength,strataStrength:b.strataStrength,fjordStrength:B,fjordPreset:o.landscape==="fjord"?1:0,canyonStrength:L,presetBasinStrength:I,hasValleyLake:H?1:0,isArchipelago:y?1:0},We={strength:c.fluvial*o.erosion*(1-b.duneStrength*0.85),baseLevel:X},Ye=JSON.stringify({terrain:ne,erosion:We,originLat:re,originLon:le}),He=c.snowFraction>=U5?O5:(c.snowFraction-0.5)*1.15,je=Math.max(0,o.snow-1),z=Math.max(-0.5,b.snowLineKm+He-(o.snow-1)*q5-je*b.aridity*2.5),be=Math.max(0.02,b.treeLineKm*(0.78+c.treeFraction*0.55)+Math.max(0,o.forest-1)*0.55),fe=b.aridity*(1-Math.max(0,o.greenery-1)*0.65),Ce=1-Re(0.7,0.96,b.aridity)*(1-je),ue=Math.min(o.snow,1)*Ce,$t=Math.max(0,o.forest-1),x=$t/(1+$t*0.85),de=o.forest<=1?c.forest*o.forest*b.forestScale:Math.min(1.45,c.forest*(b.forestScale+x*Math.max(0.45,b.forestScale*0.65))),se=Math.max(0,o.greenery-1),ce=o.greenery<=1?o.greenery*c.lushness*b.greeneryScale:c.lushness*(b.greeneryScale+se/(1+se*0.4)*Math.max(0.62,b.greeneryScale)),ot=0.18+b.aridity*0.82,Ze=[Ot(c.rock[0],b.rockTint[0],ot),Ot(c.rock[1],b.rockTint[1],ot),Ot(c.rock[2],b.rockTint[2],ot)],Oe=s8({earth:i,biome:b,lighting:o.lighting,sunElevationDeg:o.elevation,storminess:o.cloudStorminess,fog:o.fog}),At=o.cloudMode==="auto"?Oe:o.cloudLayers,Lt=wu(o.cloudHeight),Jt=c8({layers:At,globalClouds:o.clouds,cloudHeightMeters:Lt}),il=p8({sunElevationDeg:o.elevation,isMoonlight:u.stars>=1,cloudCover:Jt.overallCover,ripples:o.ripples,storminess:ve(o.cloudStorminess+(o.lighting==="storm"?0.45:0),0,1)}),dl=o.haze*D.mist,Cl=[(o.seed*0.6180339887%1+1)%1,(o.seed*0.3819660113%1+1)%1,(o.seed*0.7548776662%1+1)%1];return{terrainKey:Ye,crowns:o.crowns,earth:i,shadowKey:`${Ye}|${w.join()}|${Y.toFixed(4)}`,terrain:ne,erosion:We,sunDir:w,sunColor:D.direct,waterLevel:Y,haloStrength:D.halo,stars:D.stars,isMoonlight:u.stars>=1,haze:dl,cloudSystem:Jt,derivedCloudLayers:Oe,cloudShift:[o.seed*37.1%f8,o.seed*11.7%f8],weatherAnchor:_.up,shading:{sunDir:w,sunColor:D.direct,zenith:D.zenith,horizon:D.horizon,below:D.below,skyLight:D.sky,bounce:D.bounce,halo:D.halo,stars:D.stars,waterLevel:Y,seaLevel:ee,isOcean:S?1:0,snowLine:z,treeLine:be,snow:ue,snowSetting:o.snow,greenery:ce,greenerySetting:o.greenery,forest:de,flowers:c.flowers*o.flowers*Math.max(b.greeneryScale,Math.max(0,o.flowers-1)*0.5),ripples:o.ripples,reliefScale:o.relief,haze:dl,fog:ve(o.fog,Tb.min,Tb.max),fogHeight:ve(o.fogHeight,Rb.min,Rb.max),fogWeather:h8(il),rockTint:Ze,aridity:fe,duneStrength:b.duneStrength,wetland:b.wetland,glacier:b.glacier,desertSand:b.desertSand,waterAbsorb:c.waterAbsorb,waterScatter:c.waterScatter,cloudSeed:Cl,...$8(Jt)},grade:{exposure:D.exposure+o.exposure,contrast:o.contrast+u.grade.punch,shadowTint:u.grade.shadows,highlightTint:u.grade.highlights,saturation:o.saturation,warmth:o.warmth,bloom:o.bloom,grain:o.grain,vignette:o.vignette}}}var K5=["x","z","altitude","yaw","pitch","fov"],Ou=4;function j5(o){return o!==null&&Object.hasOwn(Ca,o)}function V5(o){return o!==null&&Object.hasOwn(Qt,o)}function _5(o){return o!==null&&Object.hasOwn(Ju,o)}function F8(o,i,c){let u={...i};for(let[D,b]of Object.entries(i)){let A=o.get(c+D);if(typeof b!=="number"||A===null)continue;let B=Number(A);if(Number.isFinite(B))u[D]=B}return u}function zu(o,i){let c=o.get(i);if(c===null)return;let u=Number(c);return Number.isFinite(u)?u:void 0}function mr(o){let i=new URLSearchParams(o.replace(/^#/,"")),c=i.get("landscape"),u=i.get("lighting"),D=j5(c)?c:void 0,b=V5(u)?u:void 0,A=C0(D,b),B=i.get("crowns"),L=F8(i,A,""),y=zu(i,"cloudHeight"),S=y!==void 0?wu(y):A.cloudHeight,R=i.get("cloudMode"),I=D8(i.get("cloudLayers")),H=i.get("cloudType"),N=i8(R)?R:A.cloudMode,X=I??A.cloudLayers;if(!R&&!I&&r8(H))N="manual",X=d8(H);let g=zu(i,"c.lat"),Y=zu(i,"c.lon"),ee=Ca[L.landscape].previewCoords,w=g!==void 0&&Y!==void 0,_=!w&&o.length>1,ie=!i.has("cloudMode")&&y!==void 0&&y<=20,re=zu(i,"exposure"),le=ie&&re!==void 0?Number((re-Qt[L.lighting].exposure).toFixed(2)):L.exposure,Z={...L,seed:E8(L.seed),crowns:_5(B)?B:A.crowns,cloudMode:N,cloudLayers:X,cloudHeight:S,exposure:le},ne=F8(i,Zi(Z.landscape,Z.seed),"c.");return{settings:Z,camera:{...ne,pitch:wl(ne.pitch),altitude:al(ne.altitude),...w?{lat:g,lon:Y}:_?{lat:ee.lat,lon:ee.lon}:{}}}}function F0({settings:o,camera:i}){let c=new URLSearchParams;for(let[u,D]of Object.entries(o)){if(u==="cloudLayers"){if(o.cloudMode==="manual"){let b=u8(o.cloudLayers);if(b)c.set("cloudLayers",b)}continue}c.set(u,typeof D==="number"?String(Number(D.toFixed(Ou))):String(D))}for(let u of K5)c.set(`c.${u}`,String(Number(i[u].toFixed(Ou))));if(i.lat!==void 0&&i.lon!==void 0)c.set("c.lat",String(Number(i.lat.toFixed(Ou)))),c.set("c.lon",String(Number(i.lon.toFixed(Ou))));return`#${c.toString()}`}function Ks(o,i,c,u){return{id:o,name:i,caption:c,view:mr(u)}}var Cr=[Ks("alpine-golden","Swiss Alps, golden hour","Snow-capped Bernese Oberland peaks over a glacial lake at golden hour","#landscape=alpine&seed=10202&crowns=solid&relief=1.2&erosion=1&water=0&snow=1.18&greenery=1&forest=0.95&flowers=0.6&ripples=0.14&haze=0.78&fogHeight=0.14&cloudMode=auto&cloudStorminess=0.1&cloudHeight=2000&contrast=0.08&saturation=1.02&warmth=0.04&bloom=0.55&grain=0.14&vignette=0.25&lighting=golden&bearing=34&elevation=11&clouds=0.34&fog=0.08&exposure=-0.04&c.x=1.299&c.z=0.75&c.altitude=0.34&c.yaw=-2.3562&c.pitch=-0.015&c.fov=56&c.lat=46.58&c.lon=7.96"),Ks("fjord-golden","Geirangerfjord, golden hour","Wide Norwegian fjord water reflecting steep walls and layered golden clouds","#landscape=fjord&seed=51147&crowns=solid&relief=1.12&erosion=1&water=0&snow=1&greenery=1&forest=1&flowers=0.4&ripples=0.22&haze=0.82&fogHeight=0.14&cloudMode=auto&cloudStorminess=0.12&cloudHeight=2000&contrast=0.12&saturation=1.05&warmth=0&bloom=0.75&grain=0.18&vignette=0.28&lighting=golden&bearing=60&elevation=8&clouds=0.44&fog=0.04&exposure=0&c.x=2.4&c.z=-4.157&c.altitude=0.11&c.yaw=2.3562&c.pitch=-0.032&c.fov=56&c.lat=62.10&c.lon=7.09"),Ks("dolomites-sunset","Dolomites, sunset","Warm afterglow on pale Dolomite towers above a misty alpine tarn","#landscape=dolomites&seed=29681&crowns=solid&relief=1.25&erosion=1&water=0&snow=1&greenery=0.9&forest=0.85&flowers=0.4&ripples=0.12&haze=0.82&fogHeight=0.18&cloudMode=auto&cloudStorminess=0.12&cloudHeight=2200&contrast=0.08&saturation=0.9&warmth=-0.03&bloom=0.45&grain=0.14&vignette=0.28&lighting=sunset&bearing=-32&elevation=4&clouds=0.24&fog=0.22&exposure=0&c.x=0&c.z=-1.5&c.altitude=0.2&c.yaw=-0.7854&c.pitch=0.01&c.fov=50&c.lat=46.54&c.lon=12.14"),Ks("highlands-storm","Scottish Highlands, storm","Brooding storm clouds breaking over green moorland glens and a dark loch","#landscape=highlands&seed=66773&crowns=solid&relief=1.35&erosion=1.1&water=0&snow=0.7&greenery=1&forest=0.8&flowers=0.3&ripples=0.32&haze=0.82&fogHeight=0.2&cloudMode=auto&cloudStorminess=0.82&cloudHeight=2000&contrast=0.1&saturation=0.94&warmth=-0.04&bloom=0.4&grain=0.18&vignette=0.32&lighting=storm&bearing=40&elevation=14&clouds=0.74&fog=0.2&exposure=0&c.x=1.5&c.z=0&c.altitude=0.18&c.yaw=1.1781&c.pitch=0.015&c.fov=52&c.lat=56.68&c.lon=-5.0"),Ks("earth-orbit","Earth from orbit","Full planet globe over Europe and Africa with atmosphere and clouds","#landscape=alpine&seed=7&crowns=solid&relief=1&erosion=1&water=0&snow=1&greenery=1&forest=1&flowers=1&ripples=0.3&haze=1&fogHeight=0.15&cloudMode=auto&cloudStorminess=0.15&cloudHeight=2000&contrast=0.12&saturation=1.08&warmth=0&bloom=0.55&grain=0.12&vignette=0.25&lighting=morning&bearing=110&elevation=38&clouds=0.45&fog=0&exposure=-0.15&c.x=0&c.z=0&c.altitude=16500&c.yaw=0&c.pitch=-1.565&c.fov=40&c.lat=36&c.lon=16")];var Z5=new Set(["Space","Enter","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"]);function Ku(o,i){if(typeof Element>"u"||!(o instanceof Element))return!1;return o.closest(i)!==null}function ju(o,i){if(i==="Escape")return!1;let c=typeof document<"u"?document.activeElement:null;if(Ku(o,'input, textarea, select, option, optgroup, [contenteditable=""], [contenteditable="true"], [role="listbox"], [role="combobox"], [role="menu"], [role="option"], [role="textbox"], [role="spinbutton"], [role="slider"]')||Ku(c,'input, textarea, select, option, optgroup, [contenteditable=""], [contenteditable="true"], [role="listbox"], [role="combobox"], [role="menu"], [role="option"], [role="textbox"], [role="spinbutton"], [role="slider"]'))return!0;if(i&&Z5.has(i)){if(Ku(o,'button, a, summary, [role="button"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"]')||Ku(c,'button, a, summary, [role="button"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"]'))return!0}return!1}var _s=Te(kt(),1);var k5=[0.05,0.12];var W5=[0.4,1.1],ey=[0.011,0.02];var js={cohesion:0.04,alignment:0.6,separation:0.9,height:0.25,wander:0.35};var Fa=(o,i)=>[o[0]+i[0],o[1]+i[1],o[2]+i[2]],T0=(o,i)=>[o[0]-i[0],o[1]-i[1],o[2]-i[2]],wa=(o,i)=>[o[0]*i,o[1]*i,o[2]*i],Vu=(o,i)=>o[0]*i[0]+o[1]*i[1]+o[2]*i[2],_u=(o)=>Math.sqrt(Vu(o,o)),Vs=(o)=>wa(o,1/Math.max(0.000000001,_u(o))),ml=(o,i)=>o+Math.random()*(i-o);function ty(o,i){let c=Math.max(-0.3,Math.min(0.3,Vs(o)[1]))*i,[u,,D]=wa(Vs([o[0],0,o[2]]),Math.sqrt(i*i-c*c));return[u,c,D]}class gb{birds=[];heading=Math.random()*Math.PI*2;outOfSight=0;get hasBirds(){return this.birds.length>0}step(o,i){if(this.isLost(o,i))this.spawn(i);this.heading+=(Math.random()-0.5)*js.wander*o*4;let c=wa(this.birds.reduce((b,A)=>Fa(b,A.position),[0,0,0]),1/this.birds.length),u=wa(this.birds.reduce((b,A)=>Fa(b,A.velocity),[0,0,0]),1/this.birds.length),D=[Math.sin(this.heading)*0.012,0,Math.cos(this.heading)*0.012];for(let b of this.birds){let A=i.groundHeight(b.position[0],b.position[2]),B=Fa(b.position,wa(b.velocity,8)),L=Math.max(A,i.groundHeight(B[0],B[2])),y=L+0.08-b.position[1],S=wa(T0(c,b.position),js.cohesion);S=Fa(S,wa(T0(Fa(u,D),wa(b.velocity,2)),js.alignment)),S=Fa(S,[0,y*js.height,0]);for(let I of this.birds){let H=T0(b.position,I.position),N=_u(H);if(I!==b&&N<0.012)S=Fa(S,wa(Vs(H),(0.012-N)*js.separation))}b.velocity=ty(Fa(b.velocity,wa(S,o)),0.012*(b.flapping?1.05:0.95)),b.position=Fa(b.position,wa(b.velocity,o));let R=b.position[1]-L;if(R<0.05)b.position=Fa(b.position,[0,0.05-R,0]);this.beat(b,o)}}draw(o,i){o.lineCap="round",o.lineJoin="round";for(let c of this.birds)this.drawBird(o,i,c)}beat(o,i){if(o.bout-=i,o.bout<=0)o.flapping=!o.flapping,o.bout=o.flapping?ml(1.2,3.5):ml(0.8,2.5);if(o.flapping)o.phase+=o.flapRate*Math.PI*2*i}isLost(o,i){if(this.birds.length===0)return!0;let c=i.basis.eye,u=this.birds.some((b)=>this.sizeFade(i,b)>0);return this.outOfSight=u?0:this.outOfSight+o,Math.min(...this.birds.map((b)=>_u(T0(b.position,c))))>0.25||this.outOfSight>2}spawn(o){let{eye:i,forward:c,right:u}=o.basis,D=Vs([c[0],0,c[2]]),[b,,A]=Fa(Fa(i,wa(D,ml(...k5))),wa(u,ml(-0.04,0.04))),B=Math.max(o.groundHeight(b,A)+0.08*ml(0.7,1.4),i[1]+ml(-0.02,0.06)),L=[b,B,A],y=Math.random()<0.5?1:-1;this.heading=Math.atan2(D[0],D[2])+y*ml(...W5);let S=[Math.sin(this.heading)*0.012,0,Math.cos(this.heading)*0.012];this.birds=Array.from({length:9},()=>({position:Fa(L,[ml(-1,1)*0.025,ml(-0.3,0.3)*0.025,ml(-1,1)*0.025]),velocity:S,phase:Math.random()*Math.PI*2,flapRate:ml(3,4.5),flapping:Math.random()<0.6,bout:ml(0.3,2.5),span:ml(0.0011,0.0015)})),this.outOfSight=0}project(o,i){let{eye:c,forward:u,right:D,up:b,tanHalfFov:A}=o.basis,B=T0(i,c),L=Vu(B,u);if(L<=0.005)return null;let y=o.width/o.height,S=Vu(B,D)/(L*A*y),R=Vu(B,b)/(L*A);if(Math.abs(S)>1.2||Math.abs(R)>1.2)return null;return{x:(0.5+S/2)*o.width,y:(0.5-R/2)*o.height,depth:L}}sizeFade(o,i){let c=this.project(o,i.position);if(!c)return 0;let u=i.span/(2*c.depth*o.basis.tanHalfFov),[D,b]=ey;return Math.max(0,Math.min(1,(u-D)/(b-D)))}hidden(o,i){let c=o.basis.eye;for(let u=2;u<12;u++){let D=Fa(c,wa(T0(i,c),u/12));if(o.groundHeight(D[0],D[2])>D[1])return!0}return!1}drawBird(o,i,c){let u=this.project(i,c.position),D=this.sizeFade(i,c);if(!u||D<=0||this.hidden(i,c.position))return;let b=_u(T0(c.position,i.basis.eye)),A=D*Math.exp(-b*0.55*i.haze);if(A<0.03)return;let B=Vs([c.velocity[2],0,-c.velocity[0]]),L=c.span/2,y=c.flapping?Math.sin(c.phase)*L*0.7:L*0.18,S=c.flapping?Math.sin(c.phase-0.6)*L*0.35:L*0.1,R=(X,g,Y)=>this.project(i,Fa(c.position,Fa(wa(B,X*g),[0,Y,0]))),I=[R(1,L,y),R(-1,L,y)],H=[R(1,L*0.5,S),R(-1,L*0.5,S)],N=i.height/(2*u.depth*i.basis.tanHalfFov);o.strokeStyle=`rgba(18, 20, 24, ${A.toFixed(3)})`,o.lineWidth=Math.max(0.8,c.span*N*0.09),o.beginPath();for(let X=0;X<2;X++){let g=I[X],Y=H[X];if(!g||!Y)continue;o.moveTo(u.x,u.y),o.quadraticCurveTo(Y.x,Y.y,g.x,g.y)}o.stroke()}}var ay=2,ly=0.1,T8=10;function R8(o,i,c){let u=_s.useMemo(()=>new gb,[]);return _s.useEffect(()=>{let D=i.current,b=D?.getContext("2d");if(!o||!D||!b)return;let A=0,B=0,L=!1,y=0,S=0,R=0,I=()=>{let ee=Math.min(devicePixelRatio,ay),w=Math.max(1,Math.round(D.clientWidth*ee)),_=Math.max(1,Math.round(D.clientHeight*ee));if(w!==A||_!==B)A=w,B=_,D.width=A,D.height=B,L=!1},H=()=>{if(!L)return;b.clearRect(0,0,A,B),L=!1},N=()=>{if(!u.hasBirds){H();return}if(o.camera.altitude>=T8){H();return}if(A===0||B===0)I();b.clearRect(0,0,A,B),u.draw(b,o.birdView(A,B)),L=!0},X=()=>{if(c||!u.hasBirds||S!==0)return;S=requestAnimationFrame(()=>{S=0,N()})};I();let g=new ResizeObserver(()=>{if(I(),!c)X()});if(g.observe(D),!c){N();let ee=o.subscribeView(X);return()=>{if(ee(),g.disconnect(),S!==0)cancelAnimationFrame(S)}}let Y=(ee)=>{y=requestAnimationFrame(Y);let w=R?Math.min(ly,(ee-R)/1000):0;if(R=ee,o.camera.altitude>=T8){H();return}b.clearRect(0,0,A,B);let _=o.birdView(A,B);u.step(w,_),u.draw(b,_),L=!0};return y=requestAnimationFrame(Y),()=>{if(cancelAnimationFrame(y),g.disconnect(),S!==0)cancelAnimationFrame(S)}},[o,i,u,c]),_s.useMemo(()=>(D,b)=>u.draw(D,b),[u])}var Nb=Te(kt(),1);var y8="landscape-lab.saved-view";function S8(){try{let o=JSON.parse(localStorage.getItem(y8)??"null");if(typeof o!=="object"||o===null)return null;let{hash:i,thumbnail:c}=o;if(typeof i!=="string"||typeof c!=="string")return null;return{view:mr(i),thumbnail:c}}catch{return null}}function Q8({view:o,thumbnail:i}){try{return localStorage.setItem(y8,JSON.stringify({hash:F0(o),thumbnail:i})),!0}catch{return!1}}var od=Te(kt(),1);var J8=192,x8=108,g8=4,oy=320,ny=180,ry=6,Xb="alpine",iy="golden",X8="landscape-lab-thumbs-v3";function dy(){try{let o=localStorage.getItem(X8);if(!o)return{landscapes:{},lightings:{},gallery:{}};let i=JSON.parse(o);return{landscapes:i.landscapes??{},lightings:i.lightings??{},gallery:i.gallery??{}}}catch{return{landscapes:{},lightings:{},gallery:{}}}}function sy(o){try{localStorage.setItem(X8,JSON.stringify(o))}catch{}}function cy(o){let i=document.createElement("canvas");return i.width=o.width,i.height=o.height,i.getContext("2d")?.putImageData(o,0,0),i.toDataURL("image/jpeg",0.84)}function $y(o){let i=C0(Xb,o),c=Qt[o];if(c.stars>=1)return i;let u=Ca[Xb].previewCoords;return{...i,...Yu(u.lat,c)}}async function Mb(o,i,c,u){return cy(await o.renderThumbnail({settings:i,camera:c,...u}))}function qb(o,{settings:i,camera:c},u){return Mb(o,i,c,{width:oy,height:ny,samples:ry,signal:u})}function uy(o){return o instanceof DOMException&&o.name==="AbortError"}function M8(o,i){let{mainRefined:c,category:u,activeLandscape:D,activeLighting:b}=i,[A,B]=od.useState(dy),L=od.useRef({landscapes:new Set(Object.keys(A.landscapes)),lightings:new Set(Object.keys(A.lightings)),gallery:new Set(Object.keys(A.gallery))});return od.useEffect(()=>{if(!o||!c)return;let y=new AbortController;function S(H){B((N)=>{let X=H(N);return sy(X),X})}async function R(H){if(!o||L.current.landscapes.has(H))return;let N=C0(H,iy),X=Os(H,N.seed),g=await Mb(o,N,X,{width:J8,height:x8,samples:g8,signal:y.signal});if(y.signal.aborted)return;L.current.landscapes.add(H),S((Y)=>({...Y,landscapes:{...Y.landscapes,[H]:g}}))}async function I(H){if(!o||L.current.lightings.has(H))return;let N=$y(H),X=Os(Xb,N.seed),g=await Mb(o,N,X,{width:J8,height:x8,samples:g8,signal:y.signal});if(y.signal.aborted)return;L.current.lightings.add(H),S((Y)=>({...Y,lightings:{...Y.lightings,[H]:g}}))}return(async()=>{if(u==="gallery")for(let{id:H,view:N}of Cr){if(y.signal.aborted)return;if(L.current.gallery.has(H))continue;let X=await qb(o,N,y.signal);if(y.signal.aborted)return;L.current.gallery.add(H),S((g)=>({...g,gallery:{...g.gallery,[H]:X}}))}else if(u==="landscape")for(let H of xu){if(y.signal.aborted)return;await R(H)}else if(u==="lighting")for(let H of gu){if(y.signal.aborted)return;await I(H)}if(y.signal.aborted)return;if(await R(D),y.signal.aborted)return;await I(b)})().catch((H)=>{if(!uy(H))console.warn("Thumbnail rendering stopped:",H)}),()=>{y.abort()}},[o,c,u,D,b]),A}function q8(o,i){let[c,u]=Nb.useState(S8),[D,b]=Nb.useState(!1);async function A(){if(!o||D)return;b(!0);try{let B={view:i,thumbnail:await qb(o,i)};if(!Q8(B))console.warn("The browser refused to store the view; it stays until the page closes.");u(B)}finally{b(!1)}}return{saved:c,saving:D,saveCurrent:A}}var w8=Te(kt(),1);function Dy(){let o=devicePixelRatio||1,i=Math.round(screen.width*o),c=Math.round(screen.height*o);return{id:"screen",label:"This screen",width:i,height:c}}function N8(){return[Dy(),{id:"fhd",label:"Full HD",width:1920,height:1080},{id:"qhd",label:"QHD",width:2560,height:1440},{id:"uw",label:"Ultrawide",width:3440,height:1440},{id:"4k",label:"4K UHD",width:3840,height:2160},{id:"5k",label:"5K",width:5120,height:2880},{id:"phone",label:"Phone",width:1290,height:2796}]}var Zu=[{id:"draft",label:"Draft",samples:8},{id:"high",label:"High",samples:24},{id:"ultra",label:"Ultra",samples:64}];function v8(o,i){let c=Math.min(1,i/Math.max(o.width,o.height));if(c===1)return o;return{...o,width:Math.floor(o.width*c),height:Math.floor(o.height*c)}}function ku(o){let i=Math.max(1,Math.floor(Math.sqrt(o.width*o.height/1e6))),c=0,u=0;for(let D=0;D<o.height;D+=i)for(let b=0;b<o.width;b+=i){let A=(D*o.width+b)*4;c+=0.2126*(o.data[A]??0)+0.7152*(o.data[A+1]??0)+0.0722*(o.data[A+2]??0),u++}return u===0?0:c/u}function Y8(o,i){return i>=1&&o<i*0.2}async function Zs(o,i=0.95){let c=new OffscreenCanvas(o.width,o.height),u=c.getContext("2d");if(!u)throw Error("Cannot create a 2D canvas for JPEG encoding.");return u.putImageData(o,0,0),c.convertToBlob({type:"image/jpeg",quality:i})}function vb(o,i){let c=URL.createObjectURL(o),u=document.createElement("a");u.href=c,u.download=i,u.click(),setTimeout(()=>URL.revokeObjectURL(c),1e4)}var G8={width:1200,height:630,samples:12,quality:0.85};function U8(o,{settings:i,camera:c,decorate:u}){let[D,b]=w8.useState(null);async function A(){if(!o||D?.status==="rendering")return;let B=new AbortController;b({status:"rendering",progress:0,cancel:()=>B.abort()});try{let L=await o.renderStill({settings:i,camera:c,...G8,signal:B.signal,decorate:u,onProgress:(I)=>b((H)=>H?.status==="rendering"?{...H,progress:I}:H)}),y=new FormData;y.set("state",F0({settings:i,camera:c})),y.set("image",await Zs(L,G8.quality),"preview.jpg");let S=await fetch("/api/share",{method:"POST",body:y,signal:B.signal}),R=await S.json().catch(()=>({}));if(!S.ok||!R.url)throw Error(R.error??`Sharing failed (${S.status}).`);navigator.clipboard?.writeText(R.url).catch(()=>{return}),b({status:"done",url:R.url})}catch(L){if(B.signal.aborted)b(null);else b({status:"error",message:L instanceof Error?L.message:String(L)})}}return{state:D,share:A,close:()=>b((B)=>B?.status==="rendering"?B:null)}}var rl=Te(kt(),1);var O8="./earth-dem.bin-84yz5sxn.gz";var Yb=0.08,hy=1.6,by=1.6,fy=1.1,j8=4,By=0.12,Ay=1.5,Wu=20000,Hy=10,wb=35,Py=0.05,Ly=1.4,Gb=25,Iy=650,Ey=-89.6*(Math.PI/180),my=2,z8={yawRate:0,pitchRate:0};function K8(o){return Math.max(-1,Math.min(1,o))}function Cy(o,i){let c=Math.hypot(o,i);if(c<=1)return{forward:o,strafe:i};return{forward:o/c,strafe:i/c}}function Fy(o,i){let c=Math.min(Math.max(0,o),Wu);return(By+c*Ay)*Math.max(0,i)}function Ty(o){let i=al(o.currentAltitude+o.verticalDelta-o.surfaceDelta);return al(i*Math.exp(o.climb*o.deltaSeconds*Ly))}function V8(o,i){if(i.width<=0||i.height<=0)return null;let c=(o.x-i.left)/i.width*2-1,u=1-(o.y-i.top)/i.height*2;return{x:K8(c),y:K8(u)}}function Ry(o){if(!o)return z8;let i=Math.hypot(o.x,o.y);if(i<=Yb)return z8;let D=((Math.min(1,i)-Yb)/(1-Yb))**hy,b=o.x/i,A=o.y/i;return{yawRate:b*D*by,pitchRate:A*D*fy}}function _8(o,i,c){let{deltaSeconds:u,surfaceLevel:D}=c;if(u<=0)return o;let{yawRate:b,pitchRate:A}=Ry(i.steering),B=o.yaw+b*u,L=wl(o.pitch+A*u),{forward:y,strafe:S}=Cy(i.forward,i.strafe),R=Fy(o.altitude,i.speedScale)*u,I=Math.cos(L),H=Math.sin(L),N=Math.sin(B),X=Math.cos(B),g=(N*I*y+X*S)*R,Y=H*y*R,ee=(X*I*y-N*S)*R,w=o.x+g,_=o.z+ee,re=g!==0||ee!==0?D(w,_)-D(o.x,o.z):0,le=Ty({currentAltitude:o.altitude,verticalDelta:Y,surfaceDelta:re,climb:i.climb,deltaSeconds:u});if(i.climb>0&&A===0&&le>Gb){let Z=Math.min(1,Math.log(le/Gb)/Math.log(Iy/Gb)),ne=Ey*Z;if(L>ne){let W=1-Math.exp(-my*u);L=wl(L+(ne-L)*W)}}return{...o,x:w,z:_,altitude:le,yaw:B,pitch:L}}function Z8(o,i){let c=Math.hypot(o.x,o.z),u=o.altitude>=wb?Py:Hy;if(c<u)return o;let D={latDeg:o.lat??i.latDeg,lonDeg:o.lon??i.lonDeg},b=ZI(D,o),A=_I(D,b,o.yaw);return{...o,x:0,z:0,yaw:A,lat:b.latDeg,lon:b.lonDeg}}var eD={desktop:{exportTile:512,stillQuality:"high"},mobile:{exportTile:256,stillQuality:"draft"}},yy=["rgba16f","rgba32f","rgba8"],Sy={f16:"rgba16f",f32:"rgba32f",u8:"rgba8"};var Qy=/Android|iPhone|iPad|iPod|Mobile/i,Jy=["EXT_color_buffer_float","EXT_color_buffer_half_float","OES_texture_float_linear"],k8="This device cannot keep the full range of light while it renders. The picture still saves, but very bright areas and smooth skies can show faint banding.";function Ob(){let o=new URLSearchParams(location.search),i=o.get("device");return{accumulation:Sy[o.get("accum")??""],deviceClass:i==="mobile"||i==="desktop"?i:void 0,simulateStillMemoryFailure:o.get("stillfail")==="1",exportReadout:o.get("debug")==="export"}}function W8(){return Ob().exportReadout}function zb(){let o=Ob().deviceClass;if(o)return o;let i=matchMedia("(pointer: coarse)").matches&&matchMedia("(hover: none)").matches;return Qy.test(navigator.userAgent)||i?"mobile":"desktop"}function eE(o,i){return{rgba16f:o.RGBA16F,rgba32f:o.RGBA32F,rgba8:o.RGBA8}[i]}var xy={36053:"COMPLETE",36054:"INCOMPLETE_ATTACHMENT",36055:"INCOMPLETE_MISSING_ATTACHMENT",36061:"UNSUPPORTED",36182:"INCOMPLETE_MULTISAMPLE"};function tE(o){return`${xy[o]??"UNKNOWN"} (0x${o.toString(16)})`}function Ub(o,i,c){let u=o.createTexture(),D=o.createFramebuffer(),b=1+Math.log2(16),A=null,B=null,L=(y)=>({format:i,passed:y===null,failure:y,framebufferStatus:A,storedRadiance:B});try{o.bindTexture(o.TEXTURE_2D,u);while(o.getError()!==o.NO_ERROR);if(o.texStorage2D(o.TEXTURE_2D,b,c,16,16),o.getError()!==o.NO_ERROR)return L("the texture could not be allocated");if(o.bindFramebuffer(o.FRAMEBUFFER,D),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,u,0),A=o.checkFramebufferStatus(o.FRAMEBUFFER),A!==o.FRAMEBUFFER_COMPLETE)return L("the framebuffer is incomplete");if(o.clearColor(3.5,0,0,1),o.clear(o.COLOR_BUFFER_BIT),o.generateMipmap(o.TEXTURE_2D),o.getError()!==o.NO_ERROR)return L("mipmaps cannot be generated");return B=gy(o),L((B??3.5)>=3.15?null:"the target clamps light to display white")}finally{o.bindFramebuffer(o.FRAMEBUFFER,null),o.deleteFramebuffer(D),o.deleteTexture(u)}}function gy(o){let i=new Float32Array(4);return o.readPixels(0,0,1,1,o.RGBA,o.FLOAT,i),o.getError()===o.NO_ERROR?i[0]??0:null}function Xy(o){if(!o.getExtension("OES_texture_float_linear"))throw Error("This device's graphics chip cannot smooth 32-bit float textures (missing OES_texture_float_linear), which the terrain needs. Try another browser or device, or turn on hardware acceleration.");let i=[Ub(o,"RG32F",o.RG32F),Ub(o,"RGBA32F",o.RGBA32F)],c=i.filter((u)=>!u.passed).map((u)=>u.format);if(c.length>0)throw Error(`This device's graphics chip cannot draw into ${c.join(" and ")} textures, which the terrain needs (checked by drawing into one). Try another browser or device, or turn on hardware acceleration.`);return i}function My(o){let i=(u)=>o.some((D)=>D.format===u&&D.passed),c=new Set(["rgba8"]);if(i("RGBA16F"))c.add("rgba16f");if(i("RGBA32F"))c.add("rgba32f");return c}function qy(o){let i=o.getExtension("WEBGL_debug_renderer_info");return String(o.getParameter(i?i.UNMASKED_RENDERER_WEBGL:o.RENDERER))}function aE(o){let i=Object.fromEntries(Jy.map((A)=>[A,o.getExtension(A)!==null])),c=[...Xy(o),Ub(o,"RGBA16F",o.RGBA16F)],u=Ob(),D=My(c);return{accumulation:u.accumulation??yy.find((A)=>D.has(A))??"rgba8",accumulationForced:u.accumulation!==void 0,probes:c,extensions:i,gpu:qy(o),surfaceFormat:D.has("rgba16f")?o.RGBA16F:o.RGBA32F,deviceClass:zb(),simulateStillMemoryFailure:u.simulateStillMemoryFailure}}function Ny(o){let i=(u)=>typeof u==="number"?[u]:u,c=(u)=>typeof u==="number"?u:u[0]??0;return new Map([[o.FLOAT,(u,D)=>o.uniform1f(u,c(D))],[o.FLOAT_VEC2,(u,D)=>o.uniform2fv(u,i(D))],[o.FLOAT_VEC3,(u,D)=>o.uniform3fv(u,i(D))],[o.FLOAT_VEC4,(u,D)=>o.uniform4fv(u,i(D))],[o.UNSIGNED_INT,(u,D)=>o.uniform1ui(u,c(D))],[o.INT,(u,D)=>o.uniform1i(u,c(D))],[o.BOOL,(u,D)=>o.uniform1i(u,c(D))],[o.SAMPLER_2D,(u,D)=>o.uniform1i(u,c(D))],[o.SAMPLER_3D,(u,D)=>o.uniform1i(u,c(D))],[o.SAMPLER_CUBE,(u,D)=>o.uniform1i(u,c(D))]])}function lE(o,i,c,u){let D=o.createShader(i);if(!D)throw Error(`Cannot create the ${u} shader.`);return o.shaderSource(D,c),o.compileShader(D),D}function vy(o,i,c,u){let D=c.find((b)=>!o.getShaderParameter(b,o.COMPILE_STATUS));if(D)return Error(`${u} shader: ${o.getShaderInfoLog(D)??"unknown error"}`);return Error(`${u} program: ${o.getProgramInfoLog(i)??"unknown error"}`)}function Yy(o,i){let c=Ny(o),u=[],D=o.getProgramParameter(i,o.ACTIVE_UNIFORMS);for(let b=0;b<D;b++){let A=o.getActiveUniform(i,b),B=A&&o.getUniformLocation(i,A.name),L=A&&c.get(A.type);if(!A||!B||!L)continue;u.push({name:A.name.replace(/\[0\]$/,""),location:B,set:L})}return u}function ll(o,i,c){let u=o.getExtension("KHR_parallel_shader_compile"),D=o.createProgram(),b=[lE(o,o.VERTEX_SHADER,`#version 300 es

void main(){
  gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);
}`,c),lE(o,o.FRAGMENT_SHADER,`#version 300 es
`+i,c)];for(let L of b)o.attachShader(D,L);o.linkProgram(D);let A=null,B=()=>{if(A)return A;if(!o.getProgramParameter(D,o.LINK_STATUS))throw vy(o,D,b,c);for(let L of b)o.deleteShader(L);return A=Yy(o,D),A};return{isReady(){if(!A&&u&&!o.getProgramParameter(D,u.COMPLETION_STATUS_KHR))return!1;return B(),!0},use(L){let y=B();o.useProgram(D);for(let{name:S,location:R,set:I}of y){let H=L[S];if(H===void 0)throw Error(`${c} program: missing uniform ${S}`);I(R,H)}}}}function ol(o){o.drawArrays(o.TRIANGLES,0,3)}class Sn extends Error{framebufferStatus;glError;constructor(o,i){super(`The GPU could not set up a render target (framebuffer status 0x${o.toString(16)}, GL error 0x${i.toString(16)}).`);this.framebufferStatus=o;this.glError=i;this.name="GpuAllocationError"}}function Gy(o){while(o.getError()!==o.NO_ERROR);}function wy(o,i){return 1+Math.floor(Math.log2(Math.max(o,i)))}function Ul(o,i){let c=o.createTexture(),u=i.repeat?o.REPEAT:o.CLAMP_TO_EDGE,D=i.mipmaps?wy(i.width,i.height):1;o.bindTexture(o.TEXTURE_2D,c),Gy(o),o.texStorage2D(o.TEXTURE_2D,D,i.internalFormat,i.width,i.height);let b=o.getError();if(b===o.OUT_OF_MEMORY)throw o.deleteTexture(c),new Sn(0,b);return o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,i.mipmaps?o.LINEAR_MIPMAP_LINEAR:o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,u),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,u),c}function jo(o,i){let c=o.createFramebuffer();o.bindFramebuffer(o.FRAMEBUFFER,c),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,i,0);let u=o.checkFramebufferStatus(o.FRAMEBUFFER);if(o.bindFramebuffer(o.FRAMEBUFFER,null),u!==o.FRAMEBUFFER_COMPLETE)throw o.deleteFramebuffer(c),new Sn(u,o.getError());return c}function Bt(o,i,c,u){o.activeTexture(o.TEXTURE0+i),o.bindTexture(c,u)}function Kb(o,i,c){let u=Ul(o,{internalFormat:i,width:c,height:c,repeat:!0});return{texture:u,framebuffer:jo(o,u)}}function tD(o,i){o.deleteTexture(i.texture),o.deleteFramebuffer(i.framebuffer)}var oE=256;function nd(o,i,c){o.bindFramebuffer(o.FRAMEBUFFER,i),o.viewport(0,0,c,c),o.enable(o.SCISSOR_TEST);for(let u=0;u<c;u+=oE)o.scissor(0,u,c,oE),ol(o),o.flush();o.disable(o.SCISSOR_TEST),o.bindFramebuffer(o.FRAMEBUFFER,null)}var ks={motion:0,preview:1,final:2};class jb{gl;capabilities;constructor(o,i){this.gl=o;this.capabilities=i}create(o,i){let c=this.gl,u=[];try{for(let A=0;A<2;A++)u.push(Ul(c,{internalFormat:eE(c,this.capabilities.accumulation),width:o,height:i,mipmaps:!0}));let[D,b]=u;return{width:o,height:i,textures:[D,b],framebuffers:[jo(c,D),jo(c,b)],samples:0}}catch(D){for(let b of u)c.deleteTexture(b);throw D}}createStill(o,i){let c=this.gl;if(this.capabilities.simulateStillMemoryFailure)throw new Sn(0,c.OUT_OF_MEMORY);let u=this.create(o,i),D=u;try{let b=Ul(c,{internalFormat:c.RGBA8,width:o,height:i}),A={texture:b,framebuffer:this.framebufferOrDispose(b)};return D={...u,readback:A},this.commitMemory([...u.framebuffers,A.framebuffer]),D}catch(b){throw this.dispose(D),b}}dispose(o){for(let i of o.textures)this.gl.deleteTexture(i);for(let i of o.framebuffers)this.gl.deleteFramebuffer(i);if(o.readback)tD(this.gl,o.readback)}framebufferOrDispose(o){try{return jo(this.gl,o)}catch(i){throw this.gl.deleteTexture(o),i}}commitMemory(o){let i=this.gl;for(let c of o)i.bindFramebuffer(i.FRAMEBUFFER,c),i.clearColor(0,0,0,0),i.clear(i.COLOR_BUFFER_BIT);if(i.bindFramebuffer(i.FRAMEBUFFER,null),i.getError()===i.OUT_OF_MEMORY)throw new Sn(0,i.OUT_OF_MEMORY)}}var Uy=23.4392911,iE=Uy*el,nE=Math.sin(iE),Oy=Math.cos(iE),zy=0.000001,Vb=Math.PI*2;function Ky(o){return(o%Vb+Vb)%Vb}function rE(o){return Math.max(-1,Math.min(1,o))}function dE(o){let i=Math.max(-90,Math.min(90,o.latDeg))*el,c=Math.sin(i),u=Math.cos(i),D=o.isMoonlight?-1:1,b=o.emitterDir[0]*D,A=o.emitterDir[1]*D,B=o.emitterDir[2]*D,L=rE(c*A+u*B),y=Math.asin(rE(L/nE)),S=Math.asin(nE*Math.sin(y)),R=Math.atan2(Oy*Math.sin(y),Math.cos(y)),I=u*A-c*B,H=-b,N=Math.hypot(I,H)>zy?Math.atan2(H,I):0,X=Ky(R+N),g=Math.cos(X),Y=Math.sin(X);return{east:[-Y,0,g],up:[g*u,c,Y*u],north:[-g*c,u,-Y*c],localSiderealRad:X,solarDeclinationRad:S}}var sE=[0.045,0.02],jy=(()=>{let[o,i]=sE,c=Math.hypot(o,i);return[o/c,i/c]})(),Vy=0.004,_y=0.14,Zy=1.6,ky=1.1,Wy=0.85;function cE({scene:o,time:i}){let[c,u]=o.cloudShift,[D,b]=sE;return{fogWind:jy,cloudShift:[c+D*i,u+b*i],cloudTime:i,cloudEvolve:Vy*i,fogPhase:_y*i,windPhase:Zy*i}}function $E(o,i,c){let u=a8(o,i.sunDir,c);if(!u)return{emitter:[0.5,0.5],shaft:[0,0,0]};let D=Math.min(u[0],u[1],1-u[0],1-u[1]),b=Math.min(1,Math.max(0,(D+0.03)*8)),A=1-i.cloudSystem.sunDiffusion*Wy,B=b*i.haze*i.haloStrength*A*ky;return{emitter:u,shaft:i.sunColor.map((L)=>Math.sqrt(L)*B)}}var Ws=128,uE="p18c3EKaGYREJocMy1n6Ad6fXgdu3BG6/QWz3xjHA3M7hRlWNHKaSiKDE9V5VQjoSQx2tzwH7YIRlLdpM45VffUD5G+zLfRzAqe/bjiy+2SY7UPPmuNVJdY5mQ2FyRiNCDzF8i0JRWoN1yj9AIVC9ppn5aWHDGDKF9yGaD2u84sH7ciTDLTrWZ34T63sHbVohRjotyupOtRVi81iToev757gabfmDNqvaL3nmB3hpG+z9ivfZJ29SdxW9QBH774nRJa8UN4LxFDrhx3zC3dC0gFwKKkIb5L0AHdUse8/V9S1YxtLtH/3m8R+Xbhy4hPHSoIDQMXhM41yuQ7vlskYcLpJeDH+aSrTBMZmNHeNS9E6rVGA+WSSHXQtnjfrJGYtTg7TKI5Dfiv3AE5sMbqGGTqBlxxNyxltsCF9pc1vDJ/WdBqHOmqQrik+zFis4Ictuo7dWvA1tEmjy+gpZad6JuaCoeBm1h9SMOoXnjaUWqch7c52IGqz/CigTtElW0XTlR+vWsGCP652H5TYCOUsmfUhyD8WzE7vuOMLf6fXkcu5d6hT+sJd0JA7pcf+RmDtwljXrux6M/+MPOVgKa6I6loy+8ul8BPRZOR5mUgdw1j2PhfEhBTNei9jEoLFBPyXTDTKApI8p71xjUfwwSXZcb02n1HwkUoEXOk6dKmC5DP3hNoDnhzkjUzuvUOpYLoOeWWT5aB2AKZBZcL0RxdYB+cylBhwBqoaUeF/GI0F2CmgCUJrD5XUWgXEmxP6UTsdw68JYSVNhEKhF7YF+GaWDqR7sUybY98d97ebS9w5a7wR73Ms/V0M0xrbrglrS/oGhWIRudYUo9mCxJEU+wSzaBNeO/BOymET1S1wGPx/zlXasgpZMbbfgxmRUyB2t/9thkfwtuE9l+x0si3TVbCVas17+443uiGh4WpK0Hu41WuBR53md7bbIf5uM9mDK8/rMmLlJ/08qVSNPOUbi7Ae2F2QqVG6f+tnlzhbgs2OoTvU8o0rej5mtzUb3ma/UZwpw6fPi3Uy+Jm2WqOKTjMco0Eq/ovRHV43/NSsM8+WOqkc1WErg8dlKb4IZ+92OPZJGrYr0130S3cxuB2UNgSP9RDfijfGA16WwVCQxUOpckuK1Q91yQSBwA9uyF/0Up18P8Id3hKbLkiy+yDnMhlYsiRFq1f5yCLsdlSmK0Hsdt5PcBAluqgIej3xAN7HlfJw432/O3DumMZqBX7oYw3eT8KRA6JPEd1K+5VAph29DIXkUpoDw4GpDfCC2WLuVqIwYMwXVPWpNON7DO9dF+gJtR/ARqqSZ+012KwpfwzQKuUF9myHQuXCdweIwG6r1uxoynXmApSnS4kG+bqE0hyPOPyd4UXtaVHRIoTALGMRuFADnhlSqQlMJLJHnhy6iyl89jRyzPOwd4oZXMiB41/SoTJl73RCG+ZgsToRpcAk57tDrHKaHW2LGkWyKKJ5y1f7m33xLlLSIZpb+0agvjpktYlUMc+sXBju01E6mAJIfQyZG8E5bxXj0JtEbQ+hZL0Gsy5hlcwbj7PiZ0qme+U4iMpj1/OCuuiL2nL3O1fwrGcStd9AZCE5163mMBJMjyRyscsYqN2WK9CLU/11RYdqGn7+LOe3TMn3mtZovzWWJWk9Al/ZFrVDdgeFHeNwkP8Uo9u5C3kpkmOiG+Fg+IrENvVegdy5WTJlHMXhNvZH2nkdh8UCfDP+QwuX9hnSWKgn6kKRMBZmOVoRLMGD0gE+151WgwyPxJ0ERnCZ+KrbOvQKR4cwWb5uRgHGli3kCtuW0gBbhzzfCVx1OQH5TOCF1ablu4px9qPiu8+nVwDUTXZAI2KY2PxFuy2Ar8YvHbJS06NIJYn+wHqtKo5gsBmRWfNB6VC12V6ndS61PowF+Xe7HrBxzeCXxe6jYhmccbxMHusuq/5M5n+9Hs5nAHu1WpTlt/5/E/Km42YbqMpar0s1wabYFn6iK8PpkX0ZrA0xd0sknzwMXylPOGvzM5sgwuGE9TRRrwLNbvUVSnfnlW4pEe2yCUSUD/RIzwCA5TLJc6EYbpwNiSDdyV3mcMtKmQ9e90elKwN6QYfYUOcrhvqRxnXUF2wmWfaNUzPARxrObSBSBc88kSV/NuxwPY4o82Z5IU/FaO+yUh6oWMlk9bfNFf9XzN6Rfe+VF8SCuO1dqwVvwBd1ieQ8WI2g0EAL+oa9ZZh15ifZXJ9v7VO7ngpSudcp8EW4802GCqEjtzNr28N/C4xW/q8juAo4q8cVazUFYEWFuduoOwrtm9+J+6I12HmgZrRX2b5Osw35e8IIoN+P+TKYQhSL0D/lJ5o6U5FmsYMxrRzFCbHaJkhlDTeO0Eah7lsnnhC01wdprlrHPd1OLs9TqIE1vBqXJT1q3Y80gF3FdzJrGLA6/FOQ4RqjUSfltNNzSuJs+ZNl7Vmm4baa6jeTDWfSd60UcCpUBruPQeIp9xhxB4fbXqAa51W5Pg9iuAXVdvRlB7Z12ocI6yzcBXRP+mk/WXON+ql/5FEf5y2Q2MNM8XQ0/ibgmhp1owD0txJqzAXxQtrJff4e1AzqqhGS4seY1Xtmzgh49jmJyj5iGTKfFVTFJnwGQdF/TRLDI/lNnS6+Q1zLseSAYvMUr4RJzaTwK5dByzBskSB17aiB5Vu/KqOC/EkbwWypQ5fF5J8ritCi5QQ50xjAmWmwewc+qH0hXcGHTH828bUlg2c/i/pKsIt1Wa4HTatlyFQ9/CVQDV8q5RmoRMBcrgHwmXr0u4vRgKNF3b2MKxr1eaZry3/mGNqF6h89lhfGLVbLCWyVNVnEGHjhqkXH3VDAHEctkxpP4TcSoF/vJNN6FFw9GL/pFC9Pv5ZYbzD9DMdU92YV6Zfcoxe0zQVrUunFm98ZoSlg4y8VlOeEOp0oiW+dv4Oq+Ee4lDHuhybTcFUgqAhR5zsC8BquVv6ewF8y2lQFPLNYlQNrofdyS9upc5LruB/mga38VAOG9BGkMYzUX6T6ebTMkW/UszyTVPi6be+GWHeyZvZ9Ia3chkugOdeMt9EzVABBbedbppPTQw1WMMpu2g2axPVqKr7gBfS7FtZjNs9vB4BW0WwOnULouzXfx2ghdrdflnM1DWxH5YYZu4ztIXP+MrJSC7wynB79QzJg2UgKazyavl8naYH/AW/rD9BACWIi7VIVhMkENKAg0K4BRtqRDNRH8Qa8Hux4GClHcK6EzPSMJzz5HC90q/Z+tEaEuU98PbJVGXNHqjLoSQLwIZLrxRXoSbL/fBeQYYRDlq/8TOItw+qH16kBmfJEoWTRrEjE4I3Uge9ahwHQqxN2oMnsINIy6q7MPlq2mjC9aIqq5kS/ey30a63igUySMf6hIjm2cJ8xaVWQrWK/8J4L/R1ltg/ber2H4sGRIV8D5Df9IdEBnsz6ltt6WYGWsnelQl0wqo0gy10wqskK+RvVM40Yy4QUSrYhOstlLnTEDTWCGWURQypmFuG4bE6E9r8vi12xc45NCZLbFeZEg1Ih8TJ+mgCt3J5EIV3GCtxabMZ/7l0Yw4DmyDziAk6A3VyPwTZQmK1HCWFNFEDM66aVFl2rbe1KgDZhIMwYxCveVswZt95oPneUB9dq5E+jcLkHYaRAa9ScXPh8UrLWHfpW45bupnn4ms6qPyzI5CWYVA/iQgX1G99rMrxzpxvJ4pu3E9ZU/zpkDNOM+zp2tx7jD02X3kP8JJoNcyrMmzS6JUPge+4tcM3sl6//a4YuTW/Ch9swjxzeDrrxQZ/+aBI4jPp9mwT2tuNMnDwdfTbcVvF44LQE8ypyCZHsD4OeO3u2KlHQIrhNBX5WjqEXYz3Sbbd9nVe6fqf6VSeK91oIOXBdwCRxjsNQfLoQneZDl3qrK70FiqxgRteqivxoFnXSoASoF75bGzd5KdKhD77cHfFFCaRaxWqsjHRfBIhHvuZrDk0p01cvFnH4vY/uryaLPMAlU5I4r+DGoSlG4l2vBNpqD4c74W+w79cM+3fC7qYc/ivYPc0kRw6X0z5psn3Q+pNC46QU8STeMW2yGWLONvZl1nIzzhV98VIbQK7rjk/3bVXZg/ui2LYBWDbtX3+wNM9797U46lIrpuO41XehI6/G63C9ooHMqyZYAMZjDdCfFIjqzndXFj9hz3G9F4nJRJz8xV6SGjVhJrNMMYsDe0mQYawWZo7cxHvrBMMrok0esAuAzjVqq5Zb7EmQ8gPBU5Idr1Xrn7owbsDcWQbBHjeIxipIB4tCafOClrNDBZ1oklMoEnmWB9E6G1QyDfZXQZgyjRJF5l45id50Q5bnTm76RmYPp/2JuhzzjDP4TukaeC+sAfS+056IcMrjWro258QI4IH2rzdcH6lRkdsS6Yoy72FPt+RCAsMc03gqo4IU3kX5hiNmAdOYEYExnGXktA/rlLdy5CXFTNoWdNH7LOoNwZ3izUj8hciY87CTZs2AANdg/iSVBfO5FKT9GHq9KtetMsMmR9dopUsFrGUmpF3A4E1yPoFLCPU6EKcgmdVqJ1KYMUwC5nK7Mm7zQnZbv23VnigSkHb3haE2vVfZP7R2ngi8O+COQvhfqfDRQnefXT1nHM5UmBOmMrwlU4q5XNQ7cl4xqiFcDGh6IN05F+WmT7N1w9xpfUjXVS3KO6hcAnaX6IOeEzLfecbcl3bTOoUUlNGoJeO0VtqRYvlNDISl+Lx2y56IEvyazguHyxinSAOH+shZ0SxPZ/AXjP1kIu0xac58U7RyKMVKIokKxSv+y6PoM6z6hG7uYOCpFEF5Ha35FYvAduayPdBLg8CXbiruGDmkUCyoG5RvsonsHJPzyUsMW8xz8JMhWzgY7Qex9Sll7hFblm8dv30wxnbrtkEPZBnuLFbXRhlgsS+e/ifnxTZoqD0NtdoKr3NIB7+Vx1jkpQ7uGJ7jCXm5YemQUxiDA057DV0+zwuOO3/L55nchknL7ABPm/UVj+wKW/NFxn6T0wqIvevLNPQJZEvSfD4ksW/1ObwARrX/gbxUjWlHnrwyfcb/M6ZH8RWuPBxc25PkRatsxq55julO32Y/j3hWtRqA65tvijzjltSoOHENiR5IkjS/WD3Wl/sVPtazc+C7ku/C3CW4S6H0BWsrUAxoKaE3Z9UoeMZhpTS4I6wHWeBHb/gYQ2CEvCffmw+/aOaN1BinV4XQawybQc0g4sYKUt6rRgaJzAyaaOCGnMwvfSHOggg/H/E2wR6ABrnZDp3SR9spXv8ewFcaL1/f9E/YtP5j1Hb2imgtUa5sJZpFL2IgPGydiupzHsNVtf+jyPKzXH+7jEGgTSrTceCIavwzph/IV595BOdIp3Uy91CoCDNTgCXtmDDirirwb6o1gPpzkRdt2mDtelTPKU77AGnDoVX7luRhoQFt06b0S2wy9xdwlr0VzEqlfPeziRd8KJo4ehmqKgWxF8ig3YDyC8L3odmwGFIBOK9i2zOOGXU5kAfYHf0P4xq9+QKWQhDPmb127Y8o36/TmRxbzYizHoHPoP22RcVlF0p9XtgFlFoZsic+8MAlsTwb5acKwXKsSfA3DbgrdtVMtpE9WiuJy6pfiuY0VHueM+kAaslKobzPagPA6kGWzVTmeEUBN8xSiW4PV4f9v9V89w+ae+FHsF4m6ESaU69iN3CJVLPyYC1MGF8CtDxoFzRwwP8FRN5j7j9fFN1vDNaj978ch0m66NNjoMxZnIJOmbsuhWGVNuAVknjbZ0S+EoD9G+q/nBXtHD/JAqv1C95lj9U+JusKWj/2pVCJX+BwNpQg9Y+0ZKMd6D7KLnFBpVgsy0slvwTv1X27askxetbuqRjdJH+m247oxYNP/MST6kyGLK9uFZYqxHmYLoyvPoRWM57H/CQ8igPrfhI09wHea/1Dyusgg8Bbsh+K8pooyDRmewvgcFG6d5xNbMaGLLYcUqeGb9eSHoTcGMgLtx38vGDPUBjrMdW0f5zkCpUd4YyqcfWiaYkWUKYSh/EEkVXHR2vLOha3eEAl154Tflm2CtZg7Z/STLUD60jIWPQm3APocA1jfKVQtSxI37dvxlsWfbEPWKdE1y35TawEXOCkT9yXRLEzh90q/NQgQ6JZ83nF/BPCMu+zYDV48TqhTXwHqip1xJZwTAZhIrFV8sNqBTzSElI0zZw67CjYQ7kpfgyc/45W5WYJ+qltMuREJvakP5AcNXv6iWutIOAIc59gtZHSO7DfEPR0xpRkpSGPMtKWKNd19gRwnRDKbec8hm8HrijNY/QGlWIOg7buF9g/CZctYa1LdQfGmSGqY+WQ1D7qheBADPSIzPpH1441fkv6sWCF6bYe/GfCWHWiYdHfQLYuBb6bKcRTkAtbrcuNaRd2u95WxREwz1qcfLtJzhh9RSPvTooxzlsc/gnVRO6rS/NlPZK8UovhQIMvldAc+MNd734aotJIw6dULZRif6vQbkXiix2k2UH9VdOEKhBqnFcSomG4JawznnkQZsoYupsa3iyYc0KDB6qQDfsYmCPvYoTob0LzhjTcvu9xEOA4yehNAaxlnEfwFT75MJHnNv/BaKEYvG2cPq15NleGDnbCBqTpGjHQF7Zf7sEVUrNFLY8QTrw6dR7xNuZ13QTBJlTvuArL9liEFnG0AUbD9LEhvfgw0X7fV2wbt+4to+VdL3ZHvwHWXMbcMuRNsDhxUKQS1k6qFtF0rxtHgiSdU66HI5tw7CLbvW6N2GavFGyrVBKAylrZJO4G3Y3B6qDMXSaHRsmBqmf/KqQJaat735xzzqjehv9ctIRnFL1Go/s4kBqffz1sL77lkDTom3lbN9tyTY0bSJkCwOhAhtFHDYLI75Fn+KMWj0p4G82E58OMznU4wiaTXADlZaPRPf7CBWD3M9CMO3kIqSnBAFfKKInUlzL2AZJDfsVKZSgSbjH8r+BqFFfcQnqPUNVB+yRiAPNAHmgvBJvaC6TPiyJvXNN43l4nqdwEm0gayGsi2BOYgwPDpelv/T3Yj1wHcZX/qT8JtCVQOucms/BlmidbAUL7HpjxeuC6SZsr8geTaSt72Ee4FFT9mF7oUICf43nxQwfhtUlw47JcnxX4lbneSxmRNbr4mB7BBee7H4WYyjm8glfmjdXAUilG6lk78LUXmQZAwv5QuXjyZaZV965Mvf9G5WQ8C8opr3skqPO1VChq11rjgs9yvmKfBLw+93e4LmevUgdjOyD9hLVWeblO6p8dqGmBxxuzLsUX+zJHG7ukdl0ciaYsDfMyc89VO4Gm1XVRA3sz7KVdOptv3gpP7KcrxA2vQ3blk7t4GZ3VgEzF9KdvD5UcP8Up338ONopuLakZz320UYtjD0zINhrfxBSQL6EZrAyH9zZWf8oUp94Ly4LjvYusz24POs8i3xTKNY3yCOSiSOCGQJRutdiWZC76wzft0lXCitymIbIC9V8Nw/Gk00lsh9oa8Vc0sXiOF22U+V4jphdi9THHaAE06SVWhzLQfexZiAm2Q9Wf7AfTXZIn9pkY5rv2m9tujUN8rvBvRvxd3Ucc1Y/uJGtIk12iGkQr9BJYmMHsZ6dBha5uUcA8Xil0A2juzg1ZfAbpTRV/nmgUfjlkF0eF5HDHK5w+ZhyLuQsrsHbCEcv1IVvhzUszfc/xPYUHrIz9VaiRbLIV32C2LdWf/G2VHWHDUoLuuEtqNNF1Qi5+WQCk9l800AfCfTeZsXfADUSt1ITtOPZ015tOftsvSn0XkPpiAu0ZetaS9bzYnlUmp/QvwYbNrNlQKLD+mtav9l8wkknrhN61L+ZZ98lRQI2kZUaavUALrt6cAmi41lPfRCa+4RHUOfGcSAKpaRhOLsrofCmmFzl1BeKpWQyj1h3otyvAEJ5QiKghywXrL2Sh4FswEsAfU7cEacgep/gDreNRJ8482pwvrQxPgTcbuD2E1EWgJGo8AuaMyQdLKHULxKQRux9aE3dGnxR6meIB/CV95gR1+4hjGsFPjCmicBt/n24/gl3BeSXI7Yo65MGFWgGyRPvOl9q/iyD7g8NglT6FTtl46SfXYfNMbI5S/iB7luqxd8zijzCt5Txsj1zSNb+fdLaHWv9qziOkY/qNyV8ZdOVV+JRxuUFfeN+6jjvcUvNtp8iY/tBoxD4gaqlb1zqu0DGkJOt4MOnLEfk4yO8K0B33pAZMkm0cVbh5DKrzMtmRaCNbEVI7cbNHKu8KyP1rHZRbtT4Pk7TkGM62PcUES2aaCX9I/1mBC7fLKYhuDPQXSh/CEoo+6MIO1XEF4Jq0Cb4aqi/vFabzG1fPZ5cdgT/WLU4ChCOs8IvPM4O8E5BVatlNu5hbpT+CXpOvTF+1jlAq5a39Ntmf9irbQJl1UBXGiLL1ounOA9+Obq1WFKg4ywP7bt16JkCmcwyMadMl+D1hqxa/IqLyTxftRt6VVoHppjrXUrRzk1dBqS9N/jlmjUPeW37TKoc3qwH5La/jBoxi6Ls04V4HTbUQ6ktx9B3BD487Bf0Xb+K7CyqI5DTbc8qHYxDAfgdIbpBdEc7rqz7lLnkZZS2bWxi9MXncivCxSIaiGcFa1IYu5VDzpIK23CztbNuSQ813mmWyIqs2uc9geu+gATDuF4jzvXmKIdHwcskLmlG/apjqd0bAbFXD+BuUb6NIj9Zy+WOTLMyfPIDwbeLGfbLQIUfxznQaqgWgOhfSRJhdtNIcx/64ImKABW5My5BGrn3J+EzloEQpXncd0i9O65YC+mGxlxozWReLn8k8ewFkKeM4wwd772cDLJkQKGfISNexZx1ZEMWnUxKjJrU9/QfbSbYXh9YSnTd0sz/YDe69GDegH9urC2Hesi1XpyZPNJJYn2s7mv5GauxYs3fiH/QyeZ5PNYKkMMH6o9sKu/7ZDzuVI4UE0boM5pdh8rdtNqtKxxJDw+N2z0kQXCSt+L6lDoz6WMxD24j8R929kfqAmyrK4JDrRG3eNIZg5410px5iLt9bpirriQpTxSVgeS2rf8pFe1j/iUgBnM8Sithp9g/argBYuoDJIY75MKFRi9oS6K8Da+5Ik1ghhl42H2xUtnPMYfJtjk3CO6wLjRffgCBx2IVnrAL9vIXymNNKhljUbRynLZIUwG+xglc5HGAMUHo7oivOApO4+kjSGDDKfvbDmT3+fErUquSB/JjNTfVb4wbCNrcnxmb3ekfwrBjBdTCD69IvFeFOwQtpygCxakJdiNnDG9wTzjyz5pl/pfAu4xGvPRqm+oAm4nREzF+68J449yVQjjhn2UQJazEV6T23SH/YY6JUNBfrCdO55aXxuAhqsn/zWSJ4BqVrUOI/jQRxHroMx2QeM2kQPLEBjhyXZ++eFnPplB01uGIsm0HnuU4dj2KsmDV8qkbpey6+nPEnPplTfbFn9XUOzELCAYhFm1XbxS1mFdBYov0lmTIGUrMNm8vsHacutOKQsMl5JZLjvwz3JujPqWiffUZuMonRSPoaTzaq48g7v/KZtxWuUtHlkFc2nPORwaZU7GzbP7ktg0zdjjpTv+OHBNyBXAmWZ8dB73QN9FveJ5hY9RrNDHq6ZPQzjAagLFPuG17fabj9JpJ5SuC2QYUBv1PodtuNYuVzP7RXfBVyVCDuYqL+A1s1c7BHepEhQ/YortgXWSF3ktjDjG8QlV+JESddefEmpkJqrOd5A0fdHdCCK8JX/Koax2MHz6cPbaLMTv+yzyf4owfaUbbMHIa8EdWFP3BRqOAIJMDpS9XBimqtlSjPE3xgBfOeDo71r2s1kRGtQMEX0SqHB+DKnvnAfj4QSsJvnO4ZissBX9a9i2IElP3DquYxXAzqK9lQ+C915so32GaECfcaK9K5hl10NZcLpH0QbeQ+tPJ4KvpZPCN3MxSJS3c3vIMkOo9oQP5uNK3kkvc0i8p0m1wcez4X2zP4TqM96KzSNb1yVDAcx+t+1Wcj/INJpvZqlUhkNwfYmM6KL9xEq9FiOLX/UQ836M1PejxpAZ+7fJxHtByk1K5JjguZuTPJirxvVDv6EuO492TWOMlPlX8mV5xH17CN7L2mauCs1RqXZPuk1wOwmlLGBWEiuBBeSP08tt2j+pO6egeHbb0rjElpIN6j1GKaRh+3TJxvM7pYF8Aq57iGqE8o9lmuFYQnUpTpK56F3rN2JboSje5S0j8h/2DOhGpAAcNl/FUc7V1K2p8Nr5IpokMYTekdnfEC0qsVyIQadAfPGFPzPAJg8kjHEVd46S7QFXugzkvYfemgGIkAcChiDEZax+sb1loKxOmEQAV78A3QXPUL48sA7ZDaQX8M0x7xabp3BupowPYG2WoWdEEeolaY8TTWrhyI426vBTTpFZnzgSGnQNJ6qhcxgOpn2XrKao6ucL2GLGc6+27fOLroSWSagSSXyYEssHPfJbtEY4rnQfIxcZgcsyvWWeXDSrLN5psmr0KT+nCcFq34vk2qOZN6pzuIU6t5JmWu/VigckLkGqI+yZgzdbNApcbvumb5C0NsoF4rdcAPVJDCeadN3Vo2uOKKaAbgkf9Fxx44UgT0K9EHQFrdwKFMjw1glCao9jLav21OoegKkDyhhfcYrChchLUK+ztnxnerNpTzgSBxNtpgfhezOs9RLmSPJc1wGNgkaMQa3kWjD8mMMOC8AJRd24hPGV7djh2CTwmSNMx9wuMIvftKnusv2UP0KceJGNRyDy+fvSdutABelbrkgrNWmnr/sRF3HeMswu5PzG8RtEYL7hfaQWTM8FEHynLZlr4Z26JY0YtMEuweaAo+qP6NAqHyU90kiu550xPlW7v/ULXrmjJswfM5dRlKYSd9zjW2KPvQoAxT+c0o5FrZGKspizyAFtA3ZoOjFF5yCbBmnEvzxkXvWDrQpHzxD6VCG+w62SeQSe+KXK5zogGEOeN7kVyoeSe5gxgvsl+bM1EA+WtNLnmxA/WYQITSsOFXFmnEPbsOdqhgBKVGmzWIAp4wfghb+oYGkFvU7JXH+atI7gp7YrBC6Lk1Zqd2tYpNaOxY3Khrj7QF+CW81p3lP/0fqXxgG5PahRlJ1zJVbdSRaMQXqmLMNLgK1z0h95rTVij7xDvQmFD8p27S6SC85oA/y4/uG+Q0qGDculEsdpTTSexyLJnKP+HCKPq0c+5IauiRRMqqKE/dqiq0CzhVFI5ppt0VhSlpfZ0C8j8TLveaAcoeUPIo21XEcEiHMVW7gjTkAtKxdgq692shwIb8JrkJhVB14wOfavlOiMZmSRS7nwVzHfNgA8Y+kxB+Qo5isSqkDrlih1HKJnIFm/ISvTCqGpHjV/wakE6DZQ3WHqfSGbnaFnfnuxt+R2eEpHfhyixMxDjvlMgb1lHCld2/ckGzd5LBDEd3mjnjrwL1eA/ZXL+MOftQMKJZl+WtFKA8W+ei9y++ROspfBqm3zKy6X9j2U62iTLfeh7aTqr/DdQa8El+0Duh3haB+jfPiUZl74FbyAeFMWi2FefGQFmNxDxdcytVnz9qkv4Q0PAFvUId/3SXWrUHTPwyimwkTqMO4ij1N2XTsOwThRxilMkoq48XckwlpGvgyj0IeTRP4XXNIUDRFJiEVsmVv14OeJEjQcct56ISbLGdWvBqMcR0UJRv3loj/QdotZZLp18gx6MF3CazQdm/oO54M5Wr9S94Dvus4YP2D9cyV7yYLtiNbbehA+QjcNKhY7LfEuyCYc+JWqkUoIQwXqfM/S/ZSmnuP8vzl+a9Eo8jgfDPYsOLAq6TfWKwbSDZDz/kL/zNVvGsEZR7P8nrSCrEB7iLJOOlMMIJrptyw0PtK8QS3n74NnNPn/Bhdx5IAFzXH20GuOebSZIBOLVdxqXiIHReTBrxWTeEyUb1gioPf0KpyDX/H0XEceVS+wPdQW9QnXsVvp5WI64IYH9E9F6zSKUQ9Cln+U4N7TXE/aFkrnGKS6AGcNxQaP8jVpAL+XyWQ9VXBLpF9IYt11GSH3xX5m6yTw+3jNA6fhet95LJh7JQ44REZNQowWrRjSV2BIVCsOc0xJcP4LNkE6s62sDtJl6UCXSwnAXVPiHCepQjvwmx8DiIBt6BbDvZHsSbAtgrb5RDudk4xpvcVQdCfizxArYjwjuHHpzQAa+C1bZmNOQXdp/4hF4ZZuo+DfKs1AKJPCea6GMi9Q6XzTNY2yY8/hOYzySrFIhZ8hhI7ptP984SgKpj1kB2KpbqWI9sTphy2Eu85VfcL4G0lmhErvOG2yZex+dmNLv+nbZY4jNoi7vtIICgWxmDK2+pieK6UZfXWulr1a/2Qbwz4m47IJzIXazrN2kn3cuUs3fMhTRmvaL+xXRCyKVcukzqbwt+t2Cidzi6Vflz5T6gfLDYOcFmK5T0ACiCpflNzCG6CPsdrwD0IIM4FpBs+VgM6tQxDmE8dphOHaHTF0oohw94qPtBFVLF3w11q+++FtApXRLOIEB+FZUpWg9zi1+gFfZS2g+KI0rDELOcOwZUIaJcFudIIl0K3Y4xA3nfKYrCpUnqBtQp8GYDnjG1CsUsYQlxHKG6VG+/7lEcvAWIcN80ncw/iLdk1KjxRrglosocUXLGoOu3APuweFKR5GfP8k0kyoDdrGU2/03VO2RIlOuxd/mKx6b3SuN/wt4k70vLja53Rf28gNuO8lB6/cXgRfeydZXWgK4cZ/jRQJ5oEDv0HpVtxE2N2YHLTZHdVv6TzeyJ3QxB2jGLtHHbYfFBpGSAVeMoSJkKeV/HCeE9a4Wn/o1KGNGFQyrhDLN7A6MxlLgJYS2QBHu2J5EIoft6AzyeLWIJbS62BJ0xTpUJtS1oBeksomgCVy1wFKkriWsPjyvEDTbzR5O5UYWyGP2t0V2C4DedEbAfPOoVaSKFQhWmSzNd/H+eYOEMPJMtrhLCJu0Pvnb5zDDmHp90UZHxL70RKd1cMGrJlF3NN/hFx1vfbemjSvLUn1jJfeS3L1babMRN4a7ZVIrKYvysz2uE2z/Bl1rWOfCr0EDA6Vu7OK3VSepZoGzJLuwRKuhWfESSLLsVU/p65l2pdb7xrtNvviZ+yK0nzxl6R6H+zk9+2Y5K0aZjkxNds0SM9zPUrAHYRWV+tJH2qRDpdCSeY7ogfRM9iR7Faz8g6BNCZx6IyKUg8hOOPx557kEgdhM+9B5V7X8gthOPeB6X4oMgmQDyex5kgbAg5AFapXbFlTG55AFz2apqvihFyQiTLVo6ApXiYvUGb5ZQt/THJmwUvSFc9QR6PR/YOaB821gOvoIhXXiez+0FQHUhT7g+74IS24/2rdRU/bMShbBumfjATt8SQoBZuXH/wZYS1qC/jVzCpZIS0Upy58lIvV0IaEnMdFDBo/sHzEB6vIvVQmAI1m0hovhLM48E2Ilt+0zdhKb5UzGwjB/oO9oJNoxXr4TpnTdws5r+t1DtwwomyaJmR+W69hM1VZjXv9+fhQTAVaU2bEsomwF6OJfuUdophgGbcLLql9MppQFgOK1tUd4p5gJ0OK1l8aEpYQz8OLXzqNwp6BFBijLelk/9NhPnoPaHScheiRHN6VakNbUinA/NHnjDEUTYV8CDY6Vx4wLZQWQNxOYpVxeKcypkj/tyL+8Sky5QjcetJWgSWDX6atgf5rIG6sBmzeJhJcwGOrlc0jn1JV8GOe5Ng+fTJfkGOnqcTdf/Jb8EOoaw1ZN6JY0SOoadadBVu24SqyRnt3wfPK0S6DfAcKEfgPYS01vtZ7Y+XqHtbZktqxTvI7NFv5gv9qyBRtBr3MACpuE+rE2FsM5zqOEfb/yDPet5siaaQ452T8+DO5EgRaW7fmWgd+YgplSLxnexasggnVR4i7lk7rAgul2LRXzH9VEgZ+fJRW7EW7Mg8Jom9VzGhtiZUcByz1t+qiXxQmXFSnSQQqwof+vUGoPLBP93Sc2XEPthG3nJUB+UCKM0SfN7VBzXBeMiQF4EgbZHCNGcvI0J1Fy3Df4rnF8OtPSJCvlI1vAORcR8CtdGnuAOj0GzCsVGmdIOhkFxCtOf4moPl0GsA1beo/8I4T11A6yAPesIRiv5BOUsnf4GVJPeC60r4rsAhtxNB5AyT7U9YdaMMlx8KInlpglu2Pq8fuiQJLDQlnDAY5z/uNo58mCiLVIZ9kty7THQZMEZ79hMb8lcLZMZM7KVaOq4Lf0ZM1b40GvzLdwZM1XJ95nnLVYZM7nZ7YO+LZIZM4BQyJLmSdUZonXhrYFilE4Zw3HVtDGD75kZY/81wG6ju/ho4aAcsgrnvdukzUsx8JA7YihRE8RpOw/sNYxJEXcpVJQVxup14GQ0x6IVfqRFhq80fKYVOeOxbMWAWfcVOVyWbYXBrnwVOYhdo3PypmgVOYHCp/qMWXEVOWD0dLdi06kVXzHCZY8zvV4VzDS314Q2SYwVXNJNbz3IllkU8iNCeg8oh/FGb51OZzoGcb5atxKmdtSqWfyFt10l96zG5YvRrXAzig23ptqII75V4AP1bVXHJO2Gnw3cTKLTJI7eqQ3QS+ZkJJfdvw3nS4q+JN+yYQ10Sq/RJKHGiw3NSemMJPS5fA37s1DxI5xK8w1r7qbhI/l4uwao2HomqdiLYszelMRWeL8s+RmGtfeT4SKA6MpE8CGXCM1KoMh+GzpkCUgf3Fi/SCh5AUNp+pA7xieUDd+bX8JQeCj+Aj91y0597SijAj/up09wrijOAT95nk7syijpAT9++E7cqiibAT9snE3epCh5Aspt24p1rCdZAr5ko0GRKPhVD+1JdDixClKpOOYB2Y9ByeImXUMUok8slgGJN997LuhzANVT66K8gvOaEfyX5VXxmdEvEXKeTOq0RHQwEfE8votn5LovEbc8W8aSdc4vEfs8fZdh/dcvEZA8f5xj4LUwEW48W/h4xtsvEYk9WtaVQqkvEeU6ks99lTLUEeXCNp2Gs8oEnukqcf0Ya6EkYa4Lm3PNr3raxXH/YcBus0WpF5VAqWuSJN0xYbN6OmnLhR+4XKjnu1/UfR+L+c+qg9perh+TUqX7b9qC+B+2UoLCkVu46h+qUoa+9lvauR+PUpe86YPXtR+RUrH5x3Duuh+E/mHDULz6Rx/wUbVyS4Bg4x9oMfdaw4HVRo3LTLr0flXqOQLtLWANPKgdTOoR1lXzZN8s9RF6UcoCRM4irAw11nQJQIUi8Qs1yVoAQGoimww10O8JhV8imww1Z94J8WYi1ww1xHQJ0GYiqAw1/3QJ0V8ipAw1Z+cJfWAirAw131YJ05UiaQyodNsKi/QhrQPFRNuWfBs+mRK5LvCAOhPOIr+DpVOL9bh/4c6LoShpjsUgtYnDRK/9cZzviN9Rw51G/5PcWK1Gl2uq3Zq77ErI84FHcMJBsNJLwq5HiJ9Bq+hLoWtHju1BsXpLzGxHweNBfvVLlM9HocNBmuZKkWmctXdAr3/ZjDXCYqIuZtKQ7HSnDFG24mbzU6VjBp3lcadIEGTeG8pFmiRYBzP3fr4EOHxMCF7YlzoauixmFI5y5mMbtizIFIDD/EkbeCyPE3VYt6Ib3CztE4zkcfQb1Cx5E8uA+NgbnSzcE5nliq0bmyywE8By/YUb7yzUE3jN+Egb6Cz2E1m36k4aykS3FD5UJ4v+zSqKCb4m5XraViqOX/+WuEF2qgpp6sd2tF5B45r+zqPvfyoOx1V76Eux+C4GrYVQePZn4y4FiOZT1GKy4S4G+lOQZJ94Wi4GmVO/YbiUWi4GslPIYYX7Wi4G8VOF7WzaWi4GrFNpuIdasi4GwYfLZ6FG4y4GgP+S4H34oMuzYhlyP6vUcZM8wRyqyArXMuYnjvox1oc3nkrYE6UiT2MTbTu74mqG26cFyDehWsg50+wDmzenXLo5pMUH/jedg9E5drwBzDf/qM45fOkA/Dffv4k5efMCwDenw3w51WMDojeS5bw54XoC+jeO6WQ5qU8AfM2Qb5yxOGoAUytrCO80v5ruXiBJ/AuNSWz2QbJ4Wc8GT71e8hK8IYzsc8+GtCnUkBZPoPJAI5Jr2xZ46plnI75Lhhbad+1nI5dLbRbDYJbfI+9MtRaFYuKuI4tMcxadZOSsI5ZLdRbYZZ+6I8ZMzhZ/YZXLI6hLyBbXo33xI+SzNxbC8FfRI8Grh9iXR37eVAHagZ+1XdHrMYGXURmDpOpwmyKuRnz8ZTG9CeA27apZ+7IzCmG3/FCFuSeLDkSkcubMsCeUDkS4d87qrSfoDkSkhG2U2ifCDkRpodau8CfHDkRs4LbtkSf5DkTvkHf6sSfzDkSK5mWedSdTDs5tllb8ZidIDnyZ8kLmG17QEKkrkrs5EeIscq8AvyLyxTtmKscUed5b0wCoU5VsRZ11AYgkcc2a1nYvEOw91FT8u9wwEF499FTRh/UwEIU9VHu1aNYwEPM9VHmX97wwEFw9flT/ks0wEF09rVWJcakwEGQ9VKbTa7QwEO89r/+TQ7owENWhi9qr4jBcEHW9MrFp8Up1+WXJTogYmlXcZKcL4bNJivE+ny2PxT/kJvnIF07B10bngh9M46TFYZ1vsR97WZL5gaBsvh+oWd2iY8rznB/8WMevY8+l5R9X0njnw5bbqx92WaeH0m7oxh/aWeS/gunFeR/uWNmPvlyDxh9f2oawdT3GXx9tuIzSpU/5hCCPxBOoIX2k8M1D+Xs21pAj+gLYXrgN6WkdgrcRXayD8mcxohFZxJAGQoki4QA1mM0IQLci4QA16W8IQL8ijwI1wYgIQJEigAQ1towIQIgiaQM1vekIQPMingA1mbYIQJ8ilgA1n4MIQHMi1wM153sI9k4i8AOA6UYI/D0klgPdP9NhNNZF5g80YrYmjRNMclmbd6kvhMtMsfJW0p13NNogtJD2bLE58mi090p8wPRGaeyjyUp4tIpGzoCU+UrVdNxGcJ/q2kq8/G9G7GWr/Eql74dGmNiwecBKgtZGePtqz0rdYf9GvM6p+ptItGmpmEDFZpS5VTWolcV+ZezKcFqgC6/tiZtZv3GTBtKk67bLEEDRG1P+cSWTB3IqQ+sElEJcCMgq3ZsafizRE6xXidYbhCxjE9NW/58buixmE7JXpuwatCxmE41Yx5oaziy+E9NWyW8aYixWE/2xX+sajyyuE4m4ddcaaCxVE+GL8k8b3SykE9uHzPMaUiyxFII1vvVReyZtA68n9NlTdUBlK4X1v2Dnkwqr4DfVpPyIyrBuxu19S4cOVMvmWZNs3S4LqLxO2YzvmS4LZddN7Z7ggy4LZclNfsLxqS4L4nahWnyVbS4LoPqFzeeQai4LlspQ4HLzWC4LmVCP24LFYy4LzHGygutEcS4LY3fT5ZJE4aonjBnfwkH+zYE9pxy6/QrUonEnibYyxkNif7hKE2QiU+MTozbVrflzP6UDwzed8WE5bvwEqjdssOA5eq0DdzfB/pY5iPQAmzdy1Ic5TvYA4Tfzr905s0kEpTfbwqg5ZrkDmjfNouY577AE9Demfb0591QAX777qo65OaQAYshXCGbYO5VXqB9mTQuM4S59lFU63KkESWrsoBL1IW3D3aI6gSlqvRZjMJG9I4T/UBa+f+ecI3xYxxaCwJLpI2DQURZu0a7cI1/RURbtY72rI45JxBaDW3fsI758UhZz54b4I4BLvRaBZLp5I0hxuBbnXJ+MI9KSNxZa0Uj4I4fxL539xHax8giE3JjptVdry0as6BmCV/HVfCKIzlaZ5D6OCfK5l/9W5p3aCvBL0nKxjifUDkXOtOJF+ShVDkXHmPWpjShWDkV0uIzkrieWDs1p2KlllyfSDlGYZvjIkidWDkXTqedo+yfZDlrKnNVYkyfPDkXqrHjjnSfqDnvDQnC5G39GEFsr0HE4EcQt95gB8CJsxT2ZKrAUuk4wqwCFJ7BzXtNFAoskQ31Yr2gvEOs7blStkl8wEJ101aXzcIYwEEPet+x/o/kwEEOAyFb0Qn8xEP875auMzOEwEEProta/mHAwEI87pk2W94AwEO47c/+Du2swEEzCgWyzVJPeENaPNuanib1J7bBeiHIYPb5aircL/cpfikD713LowF/7S8kwF3ix0G6qxR+K6KHHXJzC+h/fd/KPW7s4Zh6y41i+fGQ4mR7FWNidaP44eR6g4LdTe75Nah4+dLWJq2U4fh5g8sJT3LZ2xR8/sORprcRNpB9azZX2Ytk6ox7mMapfSq5l0CD5bBOaIc5F36vXfKI14VAjcQfpnmcNkz8deNYRleSl9FEx6RH6ONYFQ3si4ACEOMUHQs0i6QCNzT4Intki+AjSbD4Ghb4ipgO40VwIj+whoAj3xKQC8Vgi2Qj7sT0GoHsiXgDrY9UHU4sifQPaOOYGQbIijwj9ZMkEduok8wt7UZw6xVV48wSRUmcmyhNlqIS93DRTxyazW/CjLblWf0AgkL5fh090mmK49Y1KqmpQiqVlsYFMo+FTfvtsSZOvhE/xtOBwRuhd3Yk/6XIvy2jdizCBXtxHy3G8jEttzoviRMv2nDONcqPGRPTQY460bqCC3XK8U9JDgZ07u4KYxjO2BtaD4jShvCr/DeRJ9ZPWEEuVG62E9XXUCIpCbfYEwWTgCKAqu+IazixVE8kuuuQa9izYFP12Jb8WrCzHFFvLJYwWmizIFJMva6kWnEmuFD67VNIWkS2ZFO8vneQWWC6uE4FM4bwb/SyXE6Yu7lAa+yxNFO4vlrEW9lTSFENc4ozuXySwD2c/gcadiLZ0LUGlZPd4zwNJMZVPzazdJI3TqXRI0fUOqz6FptyXdfgOks5Wc5k8YbU2kepaivE84nc3rGTqVKt09U/MI/zCfPFemXPwI7Jn+a4/fGC2I3i8/WyVK7EOWD6DYeF2VrwOfMytY8aHpF54I9lopitx/qcnbxmkQvuS0etNbhw6XQPB6tInuTlc6qTD4iF7E1ydOVIT8jZ+ZZFWcf0MajjUXkV4Oq8K7cGLCM5qQtQDdLSVB/zXQn8E0T6gCbWFWzYA0yrhBqRK53oIV+DIAOxC1aIFT+zSZ9ml7MoMsjjVk0XeOpAK6D3XAvPBN4YL5ZK/BNdFyn3Ca1IcqArbrO/OoXtSjnEL2pkjbxJlsP41vu585CqatxbGMOWzI0rosRaftuslx4NLHt1T9achm75PHme/Up4htfeKHuN810LflWqlgVHEOY7HL9aLHqNOgpZhN4nDPhZ+MYxtI5tN+RZv854lV3a1Hm64SJJZ68ZNM2OFU530MwHdhDjIjVswfkol+xk+6K2CRr6N8ECJUdZtCbRjzIha26NMAdGWwIpaKILZA5hi4Kpsny2AEeR7Mtuh7C2IEchZMmfBUi5kEagg9T63Hv14El+fRL5z/i3DEfIf2nSdtVP7A0q223uNKL9dALHW8JxRiy7eEawgc7PZG+y7D45aqCm38HYk+rkI5ZFmtcpOKv0U1VcpuQKiJpRKHqU+Bf8kcPGBYDFzBvnHNU9v/UMuDvhBuWTGSWD/DoJA0mPycpPgDpfvsY7qcslWDs+SYavrId1rDjiRW9tupblXCuokzpbA4jBfBs2rNoTHbkQvDtD+pmN++EGZB32iOW4o1XfpTpcJX6ZFmG3BOdgJmmujXXg2n9xy9cZ657z2gt5zTZU8uR6n7tg+k2vjqx68jtV6yo8B2IgosJLJU7YKq0Mo0kmtbz8CxSpFs4jmcEUK0k+3f/KnyOgKsidAgPo0Y4ZAaR56o/JDZ+pR4h76jWTCfD8GySq+aeJZ9UnNrvxDuRHNcULjzxLfVRunWoIi8gHA5K4JhkMdWzsRZjJXF7un0g+KykQWVrIioxCG0VgVpVEjXew7o/AVOWkk93SP57sVfP8j1H5amfsVM6Ak8p0piDgSVCVlSIObU+QVlMSt3xDzqlUWkcMhnRCUPqgW5pgiXuKPUJ4VM8ElkxBehBxkniT4vDGKeSvIi/Yv4XnSPYsgS8di45PVr4fOoNiN6i9j4VD6eJnIfuhJYPQ9d+I38MCgeBxWcbrngKTZNhxVg6I2v2Cl8h3QaIDeXrh/2mXH+ZnQid+5HPa+dtNJJndQyI006rs4gP9z22PPd1e1SPK7dBzx1nutiNRz5jCg0ew6fleRF2Sv8kB2DLNKEqpU7W2U8ia0DXEk/E4DKWlGCICrJWcF3itlCMy3Jp4FtohwDzS03cgHl0vPAl2WwNQEZ+lRC4wyTrgFqU3FCDpTsgVHb7A0A3k+Zy8HomXsAZ4hYdUFbt9XCKZIJrIE3SqDD54ysEUKW/pCAFKpx0cHjbPeBKjszE8An+ddkMNoMYC5DNc7fVKh6USaeMiy+aLL8jvEjq49vYr6N45rxuxfH81M+2ONQ/gxZCG0QuptL/mwIpfhxXHohjvwH3P+lBzueqoa51H8o9jIiOo6yoK7/T61fUqeI7HTMsOC+JA7xG3PV9+Ia7yUH2y57yB791hwKUzBbT4mk75sJM42/prpyyVjqBW++DJjvxTlOlaDHXNUmxjkWvJPHahU4RdNkkGr6Zd+CiqsfMHgkPSCD6FNjT/XfkQcrQ/WZZDORKXdbDSQ3i1oxJEmVg+cXrAYUitoieQaxfmGQWmP7BhRauadG/w9Askl5TfH3Jw6Y5YXv9qk/R+E4V37GNxNpH0dtAVGlvtMjGvRAI7ZKmyPEN02uw3VcC9/EZzScQ2xev8q2wppLr3S504coBBuTCvduBrNcAm8YfQ4V58ptBKBJ1e4zxVZuoINRHLutEck+I7fq9QLVKkvXBK/4A1eti+oCkaHq2aY9Ux4pBFUggvftzGBPw1fl9MMtYBEibIK41KDYOB6M7TiIEOte0u2ofXBZJnviD/8o7jZaTLvhsc0oWJ/ykenGluSce5ZO9Opx1529Viq6yegdcx/+UfhXuzEC4ZKo/o/mvHQqBree85sQQ96OJv1b9qV63QroUPYcPTCXtcrvXsarl/ujC7+rHNO0J/vbsgxU6Y1atMp9nI+0fc4pBnGCXVbmegZ8l4HRiSpTypowVcBSCSOv0kdXNYAwCGV93biNq8CzbmA+gqVITyKEjWQSdYQmB+8AnSqNZj3MNtzAcciXDKGYzaUAryd81++IUaMBzyoToj8w30RkSV+7xBP6jPFDT/VZ8tDIeoEWRyMtPR1HOjCBZ1WwpQmEr5s11Wd8s4uu204yofifcwF3q8bk8riX/kGrJfrQnOs5ThZDMaD/kYsjh1iNnvqvp7ixF/7tDNR3GaM0RtPeWKtHpNj53i14wbE/lDYLVkdzITrs9FfvB3LA2UgrTjiTrk7lc9gkN2DqiOYFH/DkGux4itJAtqVQo1f6zQPZqlYjyrpg0AciE8G1ZEnrGY8/pB0OumANHGfO3vfZyiM9FIUibycTR1qoORQs+Cj0FUBRWcifQSIa/GpQCmc570G00LquzOmRxSVTK8dba2I6KVIBGszGYP4cuKXPOhVmshpAKV0IbEFSG74UbnwW6ct90F71aeHWLv5Jnix2YHJ7XrPSQKqacKj/X+nVvUOwx5bFKbSYAv1sBPEUxbQuQ6fLtFt7CrestQPesUGckoXtf1/2a3mP8IckQnB/Vw8hvKbFXpTDNqJ+GvQfJ0/8As7ceGTq1LdnkUtV7PSjAn3HYXR/0fhfPSeLckJdzrXClLMDpxgFcs2awrOThhEnx1ADp36uSXvNg5jOxvkRXnajLnsTCKZv1Mo2YjupTVZf9xhr0QEf2E7jFcx+JMn8YlpJaQ0FFOa1FrodU6BD7VsLU3Gj//LXhu8NiTtEMdcf8HVLxT/xHgL6akUfSRuumBDrylYE8E2Wxu1Y+SPIJzodIu6N/915yCwf6Tlkf9i1rfhNG+HVsx037DXvWyYLaVBcjDJiPBBfZtnRCZxlPhFvx39lcyq9hbH66hgQLDJNpjUXMqM+HIpqzrMJdmi4xjQqmU3H6CAQ5zZYUmQ2yafGVC0gWEgPbuIZcP7S90xoe1z3ZlujajN54g9pU3LYbMxGddWJbhMmfE/WSzAAHwrUg==";var Fr=128;function DE(o){let i=Uint8Array.from(atob(uE),(u)=>u.charCodeAt(0)),c=Ul(o,{internalFormat:o.R8,width:Ws,height:Ws,repeat:!0});return o.texSubImage2D(o.TEXTURE_2D,0,0,0,Ws,Ws,o.RED,o.UNSIGNED_BYTE,i),c}function pE(o,i){let c=o.createTexture();o.bindTexture(o.TEXTURE_3D,c);let u=1+Math.log2(Fr);o.texStorage3D(o.TEXTURE_3D,u,o.RGBA8,Fr,Fr,Fr);for(let b of[o.TEXTURE_WRAP_S,o.TEXTURE_WRAP_T,o.TEXTURE_WRAP_R])o.texParameteri(o.TEXTURE_3D,b,o.REPEAT);o.texParameteri(o.TEXTURE_3D,o.TEXTURE_MIN_FILTER,o.LINEAR_MIPMAP_LINEAR),o.texParameteri(o.TEXTURE_3D,o.TEXTURE_MAG_FILTER,o.LINEAR);let D=o.createFramebuffer();o.bindFramebuffer(o.FRAMEBUFFER,D),o.viewport(0,0,Fr,Fr);for(let b=0;b<Fr;b++)o.framebufferTextureLayer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,c,0,b),i.use({layer:b,volumeSize:Fr}),ol(o);return o.bindFramebuffer(o.FRAMEBUFFER,null),o.deleteFramebuffer(D),o.bindTexture(o.TEXTURE_3D,c),o.generateMipmap(o.TEXTURE_3D),c}var hE="./stars-8k-fd92ef18.bin";var bE="STARMAP1",fE=40,BE=["px","nx","py","ny","pz","nz"],Zb=BE.length,tS="/assets/stars-16k",aS=8192,ec=4096,_b=4,lS=`
precision highp float;
uniform sampler2D sourceTex;
uniform float faceSize;
out vec4 frag;
void main(){
  vec3 encoded=textureLod(sourceTex,gl_FragCoord.xy/faceSize,0.).rgb;
  vec3 linearRgb=max(encoded*encoded*encoded-vec3(.00016),vec3(0));
  float luma=dot(linearRgb,vec3(.2126,.7152,.0722));
  float boost=1.+3.2*pow(max(luma-.04,0.),.75);
  frag=vec4(linearRgb*boost,1.);
}
`;function oS(o){if(o.byteLength<fE)throw Error("Star map bundle is truncated.");for(let b=0;b<bE.length;b++)if(o[b]!==bE.charCodeAt(b))throw Error("Invalid star map bundle header.");let i=new DataView(o.buffer,o.byteOffset,o.byteLength),c=i.getUint32(12,!0);if(c<=0||(c&c-1)!==0)throw Error(`Invalid star map face size: ${c}.`);let u=[],D=fE;for(let b=0;b<Zb;b++){let A=i.getUint32(16+b*4,!0);if(D+A>o.byteLength)throw Error(`Star map face ${b} exceeds bundle length.`);u.push(o.subarray(D,D+A)),D+=A}return{faceSize:c,faces:u}}function AE(o){return 1+Math.floor(Math.log2(o))}function nS(o){let i=o.createTexture();o.bindTexture(o.TEXTURE_CUBE_MAP,i);let c=new Uint8Array([0,0,0,255]);for(let u=0;u<Zb;u++)o.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+u,0,o.RGBA8,1,1,0,o.RGBA,o.UNSIGNED_BYTE,c);return o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_MAG_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_WRAP_R,o.CLAMP_TO_EDGE),i}function rS(o){let i=o.createTexture(),c=o.createFramebuffer();try{while(o.getError()!==o.NO_ERROR);if(o.bindTexture(o.TEXTURE_CUBE_MAP,i),o.texStorage2D(o.TEXTURE_CUBE_MAP,AE(_b),o.R11F_G11F_B10F,_b,_b),o.getError()!==o.NO_ERROR)return!1;if(o.bindFramebuffer(o.FRAMEBUFFER,c),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X,i,0),o.checkFramebufferStatus(o.FRAMEBUFFER)!==o.FRAMEBUFFER_COMPLETE)return!1;return o.generateMipmap(o.TEXTURE_CUBE_MAP),o.getError()===o.NO_ERROR}finally{o.bindFramebuffer(o.FRAMEBUFFER,null),o.deleteFramebuffer(c),o.deleteTexture(i)}}function iS(o,i,c){let u=o.createTexture();while(o.getError()!==o.NO_ERROR);if(o.bindTexture(o.TEXTURE_CUBE_MAP,u),o.texStorage2D(o.TEXTURE_CUBE_MAP,AE(i),c,i,i),o.getError()!==o.NO_ERROR)return o.deleteTexture(u),null;return o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_MIN_FILTER,o.LINEAR_MIPMAP_LINEAR),o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_MAG_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_WRAP_R,o.CLAMP_TO_EDGE),u}function dS(o,i,c,u){o.bindTexture(o.TEXTURE_CUBE_MAP,i),o.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+c,0,0,0,o.RGBA,o.UNSIGNED_BYTE,u)}function sS(o,i,c,u){let D=o.createTexture();try{Bt(o,me.bakeSource,o.TEXTURE_2D,D),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.NEAREST),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.NEAREST),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),o.texImage2D(o.TEXTURE_2D,0,o.RGBA8,o.RGBA,o.UNSIGNED_BYTE,u),o.bindFramebuffer(o.FRAMEBUFFER,c.framebuffer),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+c.faceIndex,c.cube,0),o.viewport(0,0,c.size,c.size),o.disable(o.SCISSOR_TEST),i.use({sourceTex:me.bakeSource,faceSize:c.size}),ol(o),o.bindFramebuffer(o.FRAMEBUFFER,null)}finally{o.deleteTexture(D)}}async function cS(o){let i=new Uint8Array(o.byteLength);i.set(o);let c=new Blob([i],{type:"image/jpeg"});return createImageBitmap(c,{colorSpaceConversion:"none"})}class kb{gl;options;placeholder;linearFloat;decodeProgram=null;runtimeTexture=null;runtimeFaceSize=0;runtimeRequest=null;detailTexture=null;detailFaceSize=0;detailRequest=null;detailUnavailable=!1;disposed=!1;constructor(o,i){this.gl=o;this.options=i;this.placeholder=nS(o),this.linearFloat=rS(o)}get state(){if(this.detailTexture)return{texture:this.detailTexture,faceSize:this.detailFaceSize,encoded:this.linearFloat?0:1};if(this.runtimeTexture)return{texture:this.runtimeTexture,faceSize:this.runtimeFaceSize,encoded:this.linearFloat?0:1};return{texture:this.placeholder,faceSize:0,encoded:0}}get canUseDetail(){return!this.detailUnavailable&&this.options.deviceClass==="desktop"&&this.options.maxTextureSize>=aS}requestRuntime(){if(this.runtimeRequest||this.disposed)return;this.runtimeRequest=this.loadRuntime().catch(()=>{return})}async ensureRuntimeForExport(){if(this.requestRuntime(),this.runtimeRequest)await this.runtimeRequest}async ensureDetail(){if(this.detailTexture)return!0;if(!this.canUseDetail||this.disposed)return!1;if(!this.detailRequest)this.detailRequest=this.loadDetail().finally(()=>{this.detailRequest=null});return this.detailRequest}releaseDetail(){if(!this.detailTexture)return;this.gl.deleteTexture(this.detailTexture),this.detailTexture=null,this.detailFaceSize=0}dispose(){if(this.disposed=!0,this.releaseDetail(),this.runtimeTexture)this.gl.deleteTexture(this.runtimeTexture);this.runtimeTexture=null,this.gl.deleteTexture(this.placeholder)}getDecodeProgram(){if(!this.decodeProgram)this.decodeProgram=ll(this.gl,lS,"Star face decode");return this.decodeProgram}async loadRuntime(){let o=await fetch(hE);if(!o.ok||this.disposed)return;let i=oS(new Uint8Array(await o.arrayBuffer()));if(this.disposed||i.faceSize>this.options.maxTextureSize)return;let c=await this.uploadCubeFaces(i.faceSize,async(u)=>cS(i.faces[u]));if(!c)return;if(this.disposed){this.gl.deleteTexture(c);return}this.runtimeTexture=c,this.runtimeFaceSize=i.faceSize,this.options.onReady()}async loadDetail(){if(this.disposed||ec>this.options.maxTextureSize)return!1;let o=async(c)=>{let u=await fetch(`${tS}/${BE[c]}.jpg`);if(!u.ok){if(u.status===404)this.detailUnavailable=!0;return null}let D=await createImageBitmap(await u.blob(),{colorSpaceConversion:"none"});if(D.width!==ec||D.height!==ec)return D.close(),null;return D},i=await this.uploadCubeFaces(ec,o);if(!i)return!1;if(this.disposed)return this.gl.deleteTexture(i),!1;return this.detailTexture=i,this.detailFaceSize=ec,this.options.onReady(),!0}async uploadCubeFaces(o,i){let c=this.gl,u=this.linearFloat?c.R11F_G11F_B10F:c.RGBA8,D=iS(c,o,u);if(!D)return null;let b=this.linearFloat?c.createFramebuffer():null,A=this.linearFloat?this.getDecodeProgram():null;try{for(let B=0;B<Zb;B++){let L=await i(B);if(!L||this.disposed||c.isContextLost())return L?.close(),c.deleteTexture(D),null;try{if(A&&b)sS(c,A,{cube:D,framebuffer:b,faceIndex:B,size:o},L);else dS(c,D,B,L)}finally{L.close()}}return c.bindTexture(c.TEXTURE_CUBE_MAP,D),c.generateMipmap(c.TEXTURE_CUBE_MAP),D}catch{return c.deleteTexture(D),null}finally{if(b)c.deleteFramebuffer(b)}}}var nl=`
precision highp float;
precision highp int;
precision highp sampler2D;
precision highp sampler3D;

const float PI=3.14159265359;
const float TAU=6.28318530718;

float sat(float x){return clamp(x,0.,1.);}
float remap(float x,float a,float b,float c,float d){return c+(x-a)*(d-c)/(b-a);}

uvec3 pcg3d(uvec3 v){
  v=v*1664525u+1013904223u;
  v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y;
  v^=v>>16u;
  v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y;
  return v;
}
vec3 hashCell(ivec3 cell,uint salt){
  return vec3(pcg3d(uvec3(cell)^uvec3(salt,salt*747796405u,salt*2891336453u)))*(1./4294967295.);
}
// GLSL ES leaves % undefined for negative operands, so wrap through floor.
ivec2 wrapCell(ivec2 cell,int period){return cell-period*ivec2(floor(vec2(cell)/float(period)));}
ivec3 wrapCell(ivec3 cell,int period){return cell-period*ivec3(floor(vec3(cell)/float(period)));}
`,aD=`
vec4 cubicSampleLod(sampler2D tex,vec2 uv,int lod){
  vec2 size=vec2(textureSize(tex,lod));
  float level=float(lod);
  vec2 st=uv*size-.5;
  vec2 i=floor(st),f=st-i;
  vec2 f2=f*f,f3=f2*f;
  vec2 w0=(1.-3.*f+3.*f2-f3)/6.,w1=(4.-6.*f2+3.*f3)/6.;
  vec2 w2=(1.+3.*f+3.*f2-3.*f3)/6.,w3=f3/6.;
  vec2 g0=w0+w1,g1=w2+w3;
  vec2 c0=(i-.5+w1/g0)/size,c1=(i+1.5+w3/g1)/size;
  return g0.y*(g0.x*textureLod(tex,c0,level)+g1.x*textureLod(tex,vec2(c1.x,c0.y),level))
    +g1.y*(g0.x*textureLod(tex,vec2(c0.x,c1.y),level)+g1.x*textureLod(tex,c1,level));
}
vec4 cubicSample(sampler2D tex,vec2 uv){return cubicSampleLod(tex,uv,0);}
`,lD=`
uniform float accumQuantized;
const float ACCUM_RANGE=64.;
vec3 packAccum(vec3 light,vec3 dither){return floor(pow(clamp(light/ACCUM_RANGE,0.,1.),vec3(.25))*255.+dither)/255.;}
vec3 unpackAccum(vec3 stored){vec3 square=stored*stored;return square*square*ACCUM_RANGE;}
vec3 accumulated(vec3 stored){return accumQuantized>0.?unpackAccum(stored):stored;}
`;var HE=`
${nl}
uniform sampler2D earthDemTex;
uniform sampler3D noiseTex;
uniform vec3 earthEast, earthUp, earthNorth;
uniform vec3 worldTileCell, worldTileFrac;
uniform vec2 texSize;
uniform uint seed;
uniform int baseCells, octaves;
uniform float ridge, warp, sharpness, terrace, reliefScale;
uniform float erosion, reliefKm, tileSize, noiseTileSize, baseWaterLevelKm;
uniform float isOcean, hasLake, fjordPreset, isArchipelago, presetBasinStrength, hasValleyLake;
out vec4 frag;

const float EARTH_RADIUS_KM=6371.;

vec3 earthDirAt(vec2 relKm){
  float r2=dot(relKm,relKm);
  float upKm=sqrt(max(EARTH_RADIUS_KM*EARTH_RADIUS_KM-r2,1.));
  return (relKm.x*earthEast+upKm*earthUp+relKm.y*earthNorth)/EARTH_RADIUS_KM;
}

vec2 ecefToEarthUv(vec3 ecef){
  float lat=asin(clamp(ecef.y,-1.,1.));
  float lon=atan(ecef.z,ecef.x);
  return vec2(lon/TAU+.5,.5-lat/PI);
}

vec3 worldDeltaTile(vec2 relKm){
  float r2=dot(relKm,relKm);
  float radialDrop=-r2/(EARTH_RADIUS_KM+sqrt(max(EARTH_RADIUS_KM*EARTH_RADIUS_KM-r2,1.)));
  return (relKm.x*earthEast+relKm.y*earthNorth+radialDrop*earthUp)/noiseTileSize;
}

/** Shared distant alpine relief matching globe.ts so the patch rim merges into real mountain peaks with zero step. */
float globeSphereNoise(vec3 ecef,float freq){
  vec3 p=ecef*freq;
  float n1=textureLod(noiseTex,p,0.).r;
  float n2=textureLod(noiseTex,p*2.3+vec3(.31,.17,.53),0.).g;
  return n1*.65+n2*.35;
}

float globeMacroReliefKm(vec3 ecef,float elevKm,float inlandWater){
  float land=smoothstep(-.05,.12,elevKm);
  float mount=smoothstep(.18,1.8,elevKm);
  float r1=1.-abs(globeSphereNoise(ecef,26.)*2.-1.);
  float r2=1.-abs(globeSphereNoise(ecef,68.)*2.-1.);
  float ridges=r1*r1*.62+r2*r2*.38;
  float detail=(ridges-.34)*mix(.04,.95,mount);
  return detail*reliefScale*land*(1.-smoothstep(.45,.82,inlandWater));
}

/** Catmull-Rom cubic sample of the global equirectangular DEM so ~10 km texels never look faceted. */
vec2 cubicEarthDem(vec2 uv){
  vec2 size=vec2(textureSize(earthDemTex,0));
  vec2 p=uv*size-.5;
  vec2 i=floor(p);
  vec2 f=p-i;
  vec2 f2=f*f,f3=f2*f;
  vec4 wx=vec4(-.5*f3.x+f2.x-.5*f.x,1.5*f3.x-2.5*f2.x+1.,-1.5*f3.x+2.*f2.x+.5*f.x,.5*f3.x-.5*f2.x);
  vec4 wy=vec4(-.5*f3.y+f2.y-.5*f.y,1.5*f3.y-2.5*f2.y+1.,-1.5*f3.y+2.*f2.y+.5*f.y,.5*f3.y-.5*f2.y);
  vec2 sum=vec2(0);
  for(int y=-1;y<=2;y++){
    float ty=clamp((i.y+float(y)+.5)/size.y,.5/size.y,1.-.5/size.y);
    vec2 row=vec2(0);
    for(int x=-1;x<=2;x++){
      float tx=fract((i.x+float(x)+.5)/size.x);
      row+=textureLod(earthDemTex,vec2(tx,ty),0.).rg*wx[x+1];
    }
    sum+=row*wy[y+1];
  }
  return vec2(sum.x,sat(sum.y));
}

vec2 sampleEarth(vec2 relKm){
  return cubicEarthDem(ecefToEarthUv(earthDirAt(relKm)));
}

vec2 relKmOf(vec2 uv){
  return (fract(uv+.5)-.5)*tileSize;
}

vec3 latticeGrad3(ivec3 c,uint salt){
  vec3 h=hashCell(c,salt)*2.-1.;
  return h*inversesqrt(max(dot(h,h),1e-4));
}

/** World-fixed 3D gradient noise with analytic 3D derivatives (value, dx, dy, dz). */
vec4 gradientNoise3D(ivec3 c,vec3 f,uint salt){
  vec3 u=f*f*f*(f*(f*6.-15.)+10.);
  vec3 du=30.*f*f*(f*(f-2.)+1.);
  vec3 g000=latticeGrad3(c+ivec3(0,0,0),salt);
  vec3 g100=latticeGrad3(c+ivec3(1,0,0),salt);
  vec3 g010=latticeGrad3(c+ivec3(0,1,0),salt);
  vec3 g110=latticeGrad3(c+ivec3(1,1,0),salt);
  vec3 g001=latticeGrad3(c+ivec3(0,0,1),salt);
  vec3 g101=latticeGrad3(c+ivec3(1,0,1),salt);
  vec3 g011=latticeGrad3(c+ivec3(0,1,1),salt);
  vec3 g111=latticeGrad3(c+ivec3(1,1,1),salt);
  float v000=dot(g000,f-vec3(0,0,0));
  float v100=dot(g100,f-vec3(1,0,0));
  float v010=dot(g010,f-vec3(0,1,0));
  float v110=dot(g110,f-vec3(1,1,0));
  float v001=dot(g001,f-vec3(0,0,1));
  float v101=dot(g101,f-vec3(1,0,1));
  float v011=dot(g011,f-vec3(0,1,1));
  float v111=dot(g111,f-vec3(1,1,1));
  float k0=v000;
  float k1=v100-v000;
  float k2=v010-v000;
  float k3=v001-v000;
  float k4=v000-v100-v010+v110;
  float k5=v000-v010-v001+v011;
  float k6=v000-v001-v100+v101;
  float k7=-v000+v100+v010-v110+v001-v101-v011+v111;
  float val=k0+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z;
  vec3 gLerp=g000+(g100-g000)*u.x+(g010-g000)*u.y+(g001-g000)*u.z
    +(g000-g100-g010+g110)*u.x*u.y+(g000-g010-g001+g011)*u.y*u.z
    +(g000-g001-g100+g101)*u.z*u.x+(-g000+g100+g010-g110+g001-g101-g011+g111)*u.x*u.y*u.z;
  vec3 grad=gLerp+du*vec3(
    k1+k4*u.y+k6*u.z+k7*u.y*u.z,
    k2+k5*u.z+k4*u.x+k7*u.z*u.x,
    k3+k6*u.x+k5*u.y+k7*u.x*u.y
  );
  return vec4(val,grad);
}

vec4 sampleGrad3(ivec3 baseTile,vec3 fracTile,int cells,vec3 shift,uint salt){
  vec3 p=fracTile*float(cells)+shift;
  ivec3 c=baseTile*cells+ivec3(floor(p));
  return gradientNoise3D(c,fract(p),salt);
}

/** World-fixed ridged mountain fbm in 3D ECEF coordinates; outputs the tangential uphill gradient. */
float layeredShape3D(ivec3 baseTile,vec3 fracTile,vec3 ecef,out vec3 outGrad){
  vec3 warpVec=vec3(
    sampleGrad3(baseTile,fracTile,baseCells,vec3(3,1,5),seed).x,
    sampleGrad3(baseTile,fracTile,baseCells,vec3(41,23,11),seed+9u).x,
    sampleGrad3(baseTile,fracTile,baseCells,vec3(17,37,29),seed+19u).x
  )*warp;
  vec3 warpedFrac=fracTile+(warpVec-ecef*dot(warpVec,ecef))/float(baseCells);
  float sum=0.,amp=.5,norm=0.;
  vec3 slope=vec3(0);
  vec3 gradSum=vec3(0);
  int cells=baseCells;
  for(int i=0;i<10;i++){
    if(i>=octaves||float(cells)*(tileSize/noiseTileSize)>texSize.x/8.)break;
    vec3 shift=vec3(float(i)*13.,float(i)*7.,float(i)*11.);
    vec4 n=sampleGrad3(baseTile,warpedFrac,cells,shift,seed+uint(i)*31u)*1.65;
    float crest=1.-abs(n.x);
    float value=mix(n.x*.5+.5,crest*crest,ridge);
    vec3 tGrad=n.yzw-ecef*dot(n.yzw,ecef);
    slope+=tGrad*.5;
    float weight=i==0?1.:1./(1.+dot(slope,slope)*.45);
    sum+=amp*value*weight;
    if(i<4){
      float dVal=mix(.5,-2.*crest*sign(n.x),ridge);
      gradSum+=tGrad*(amp*weight*dVal*float(cells)/float(baseCells));
    }
    norm+=amp;
    amp*=.48; cells*=2;
  }
  outGrad=gradSum/max(norm,1e-4);
  return pow(max(sum/norm,0.),sharpness);
}

/** World-fixed 8-corner smooth 3D ridgelets oriented across the slope. */
vec4 gullies3D(ivec3 baseTile,vec3 fracTile,int cells,vec3 dir3,uint salt){
  vec3 p=fracTile*float(cells);
  ivec3 c=baseTile*cells+ivec3(floor(p));
  vec3 f=fract(p);
  vec3 w=f*f*(3.-2.*f);
  vec4 sum=vec4(0);
  for(int k=0;k<=1;k++)for(int j=0;j<=1;j++)for(int i=0;i<=1;i++){
    ivec3 o=ivec3(i,j,k);
    float wt=(i==0?1.-w.x:w.x)*(j==0?1.-w.y:w.y)*(k==0?1.-w.z:w.z);
    vec3 jitter=hashCell(c+o,salt)*.5;
    vec3 pp=f-vec3(o)-jitter;
    float phase=dot(pp,dir3)*TAU;
    sum+=vec4(cos(phase),-sin(phase)*dir3)*wt;
  }
  return sum;
}

float duneField3D(ivec3 baseTile,vec3 fracTile){
  vec3 w=vec3(
    sampleGrad3(baseTile,fracTile,6,vec3(4,9,2),seed+17u).x,
    sampleGrad3(baseTile,fracTile,6,vec3(19,2,13),seed+53u).x,
    sampleGrad3(baseTile,fracTile,6,vec3(7,23,11),seed+67u).x
  )*.08;
  vec3 q=fracTile+w;
  float primary=1.-abs(sampleGrad3(baseTile,q,16,vec3(11,3,7),seed+79u).x*1.65);
  float star=1.-abs(sampleGrad3(baseTile,q,24,vec3(29,17,5),seed+83u).x*1.65);
  float ridgeShape=pow(mix(primary,max(primary,star*.82),.42),1.35);
  float crossRipple=sampleGrad3(baseTile,q,36,vec3(3,19,27),seed+91u).x*.16;
  return sat(ridgeShape*.88+crossRipple);
}

float geoLonDelta(float lon,float center){
  return mod(lon-center+540.,360.)-180.;
}

float geoLatBand(float lat,float lo,float hi,float f){
  return smoothstep(lo-f,lo+f,lat)*(1.-smoothstep(hi-f,hi+f,lat));
}

float geoRegion(float lat,float lon,float minLat,float maxLat,float minLon,float maxLon,float f){
  float cLon=.5*(minLon+maxLon);
  float hLon=.5*(maxLon-minLon);
  float lonMask=1.-smoothstep(hLon-f,hLon+f,abs(geoLonDelta(lon,cLon)));
  return geoLatBand(lat,minLat,maxLat,f)*lonMask;
}

void main(){
  vec2 uv=gl_FragCoord.xy/texSize;
  vec2 relKm=relKmOf(uv);
  vec3 ecef=earthDirAt(relKm);
  ivec3 baseTile=ivec3(round(worldTileCell));
  vec3 fracPos=worldTileFrac+worldDeltaTile(relKm);

  vec2 dem=cubicEarthDem(ecefToEarthUv(ecef));
  float realElevKm=dem.x;
  float rawWater=dem.y;

  // Measure macro slope, prominence, and neighborhood relief per texel so terrain never shifts on recenter.
  float probeKm=4.;
  float eEast=sampleEarth(relKm+vec2(probeKm,0)).x;
  float eWest=sampleEarth(relKm-vec2(probeKm,0)).x;
  float eNorth=sampleEarth(relKm+vec2(0,probeKm)).x;
  float eSouth=sampleEarth(relKm-vec2(0,probeKm)).x;
  float realSlope=length(vec2(eEast-eWest,eNorth-eSouth))/(2.*probeKm);
  float localAvg=(eEast+eWest+eNorth+eSouth)*.25;
  float prominence=realElevKm-localAvg;

  float minNear=realElevKm,maxNear=realElevKm,minCoast=realElevKm;
  for(int k=0;k<8;k++){
    float a=float(k)*(TAU/8.);
    vec2 dir=vec2(cos(a),sin(a));
    float se=sampleEarth(relKm+dir*18.).x;
    minNear=min(minNear,se);
    maxNear=max(maxNear,se);
    minCoast=min(minCoast,se);
    if((k&1)==0)minCoast=min(minCoast,sampleEarth(relKm+dir*56.).x);
  }
  float texelReliefKm=max(0.,maxNear-minNear);
  float texelOceanProx=1.-smoothstep(.02,.28,minCoast);

  // Per-texel geographic biome signals matching earthBiome.ts so transitions across recenter boundaries stay seamless.
  float latDeg=asin(clamp(ecef.y,-1.,1.))*(180./PI);
  float lonDeg=atan(ecef.z,ecef.x)*(180./PI);
  float namibKalahari=geoRegion(latDeg,lonDeg,-30.,-16.,11.,25.,3.5);
  float namibDunes=geoRegion(latDeg,lonDeg,-27.5,-21.,13.5,17.5,2.2);
  float coloradoSw=geoRegion(latDeg,lonDeg,26.,40.5,-119.,-104.,3.5);
  float coloradoPlateau=geoRegion(latDeg,lonDeg,34.5,38.5,-114.5,-108.5,1.8);
  float saharaArabia=geoRegion(latDeg,lonDeg,14.,33.,-18.,60.,4.5);
  float centralAsia=geoRegion(latDeg,lonDeg,36.,46.,54.,106.,4.);
  float outback=geoRegion(latDeg,lonDeg,-31.,-18.,114.,144.,4.);
  float atacama=geoRegion(latDeg,lonDeg,-29.,-15.,-73.,-66.,2.5);
  float regionalDry=max(max(namibKalahari,coloradoSw),max(max(saharaArabia,centralAsia),max(outback,atacama)));
  float riverSig=smoothstep(.18,.55,rawWater)*(1.-smoothstep(.76,.92,rawWater));
  float riparianWet=riverSig*(1.-smoothstep(.15,.8,max(realElevKm,0.)));
  float texelAridity=sat(regionalDry*(1.-smoothstep(3.2,5.2,realElevKm))*(1.-riparianWet*.72));
  float saharaSand=geoRegion(latDeg,lonDeg,16.,31.,-14.,56.,4.)*(1.-smoothstep(.9,1.8,realElevKm));
  float texelDune=sat(max(namibDunes*.96,max(saharaSand*.72,outback*.42))*(1.-smoothstep(1.2,2.,realElevKm))*(1.-riparianWet*.85));
  float texelStrata=sat(max(coloradoPlateau*.95,coloradoSw*.45));
  float texelCanyon=sat(texelStrata*smoothstep(.35,.85,texelReliefKm));
  float fjordBelts=max(
    max(geoRegion(latDeg,lonDeg,58.,71.5,4.,27.,2.5),geoRegion(latDeg,lonDeg,-47.5,-43.2,166.,169.5,1.5)),
    max(geoRegion(latDeg,lonDeg,-55.5,-41.,-76.5,-71.5,2.),max(geoRegion(latDeg,lonDeg,52.,62.,-152.,-126.,2.5),geoRegion(latDeg,lonDeg,60.,72.,-55.,-13.,2.5)))
  );
  float texelFjordBelt=sat(fjordBelts*smoothstep(.35,.65,texelOceanProx)*smoothstep(.55,.92,texelReliefKm)*(1.-texelAridity));
  float texelFjord=max(texelFjordBelt,fjordPreset*(1.-texelAridity));
  float texelTerrace=max(terrace,texelStrata*.72);

  vec3 grad3;
  float hRaw=layeredShape3D(baseTile,fracPos,ecef,grad3);
  float steps=7.;
  float level=hRaw*steps;
  float stepped=(floor(level)+pow(fract(level),3.))/steps;
  float h=mix(hRaw,stepped,texelTerrace);

  float gradLen=length(grad3);
  vec3 slope3=grad3/max(1.,gradLen);
  vec3 dir3=cross(ecef,slope3)*2.6;
  float slopeMask=smoothstep(.015,.22,gradLen);
  vec4 acc=vec4(0);
  float amp=.5,freq=1.;
  int period=baseCells*4;
  for(int i=0;i<4;i++){
    acc+=gullies3D(baseTile,fracPos,period,dir3+cross(ecef,acc.yzw)*3.,seed+uint(i)*101u)*amp*vec4(1,freq,freq,freq);
    amp*=.5; freq*=2.; period*=2;
  }
  float carved=(acc.x-.25)*erosion*slopeMask;

  // Circular radial fade matches LOCAL_PATCH_BLEND_KM..LOCAL_PATCH_LIMIT_KM so local detail meets the globe seamlessly.
  float radialFade=1.-smoothstep(tileSize*.35,tileSize*.47,length(relKm));

  // Separate Natural Earth lakes (rawWater ~ 1.0) from rivers (rawWater ~ 0.67).
  float lakeElevFit=1.-smoothstep(.04,.24,realElevKm-baseWaterLevelKm);
  float lakeMask=hasLake*smoothstep(.76,.96,rawWater)*lakeElevFit;
  float riverMask=smoothstep(.42,.68,rawWater)*(1.-lakeMask);
  float dry=1.-lakeMask;

  // Keep real Earth DEM elevation invariant across the patch so recentering never inflates or shrinks real ranges.
  float demElevKm=realElevKm;

  float land=isOcean>.5?smoothstep(-.04,.08,realElevKm):1.;
  float elevRough=smoothstep(.2,1.9,max(realElevKm,0.));
  float slopeRough=smoothstep(.005,.045,realSlope);
  float demReliefDrive=smoothstep(.15,.95,texelReliefKm);
  float mountainShare=sat(max(max(elevRough*.72,slopeRough*1.35),demReliefDrive));
  float alpineAmpKm=mix(.032,reliefKm*.88,mountainShare)*reliefScale;

  // Alpine ridges add dramatic sub-texel peaks to real DEM ranges; dunes sculpt sand seas.
  // Compensate sharpness exponent so tall tower presets (Dolomites) grow dramatic jagged spires instead of dipping below zero.
  float sharpMid=mix(.32,.20,smoothstep(1.2,1.7,sharpness));
  float spireBoost=pow(sat(h*1.42),1.40)*.64*smoothstep(.25,.60,texelTerrace);
  float alpineSignal=(h-sharpMid)+spireBoost+carved*1.35+clamp(prominence*.42,-.2,.34);
  float duneSignal=(duneField3D(baseTile,fracPos)-.42);
  float duneAmpKm=.34*reliefScale;
  float detailKm=mix(alpineSignal*alpineAmpKm,duneSignal*duneAmpKm,texelDune)*land*dry;

  // Gentle multi-scale lowland relief (broad rolling swells, dry rises, wet hollows and winding drainage draws)
  // breaks flat plains and feeds natural branching drainage into erosion while leaving mountains/dunes/fjords untouched.
  float lowlandShare=(1.-mountainShare)*(1.-texelDune)*land*dry*(1.-texelFjord)*(1.-texelCanyon)*(1.-isArchipelago);
  if(lowlandShare>.01){
    vec3 lWarp=vec3(
      sampleGrad3(baseTile,fracPos,6,vec3(7,19,11),seed+307u).x,
      sampleGrad3(baseTile,fracPos,6,vec3(29,3,17),seed+313u).x,
      sampleGrad3(baseTile,fracPos,6,vec3(13,23,5),seed+317u).x
    )*.09;
    vec3 lPos=fracPos+lWarp;
    float broadSwell=sampleGrad3(baseTile,lPos,7,vec3(5,11,23),seed+331u).x;
    float midRise=sampleGrad3(baseTile,lPos,19,vec3(17,7,29),seed+337u).x;
    float smallHollow=sampleGrad3(baseTile,lPos,41,vec3(31,13,3),seed+347u).x;
    float drawRaw=abs(sampleGrad3(baseTile,lPos,11,vec3(23,17,7),seed+353u).x);
    float drawCut=1.-smoothstep(.04,.24,drawRaw);
    float lowlandKm=(broadSwell*.038+midRise*.015+smallHollow*.0045-drawCut*.013)*reliefScale;
    detailKm+=lowlandKm*lowlandShare;
  }

  // Rivers carve a gentle descending thalweg following the local DEM elevation.
  float riverThalweg=riverMask*.022*land;
  float landHeightKm=demElevKm+detailKm-riverThalweg;

  // World-fixed glacial valley lake / loch basins in moist mountain ranges (Alps, Highlands, Dolomites)
  // when no mapped Natural Earth lake covers the local patch.
  if(hasValleyLake>.5&&dry>.01&&texelFjord<.1&&texelCanyon<.1&&isArchipelago<.5){
    vec3 bWarp=vec3(
      sampleGrad3(baseTile,fracPos,3,vec3(11,5,17),seed+233u).x,
      sampleGrad3(baseTile,fracPos,3,vec3(23,13,7),seed+239u).x,
      sampleGrad3(baseTile,fracPos,3,vec3(5,29,19),seed+241u).x
    )*.14;
    vec3 bPos=fracPos+bWarp;
    float bField=sampleGrad3(baseTile,bPos,4,vec3(9,17,23),seed+251u).x;
    float basinMask=1.-smoothstep(-.22,-.01,bField);
    float basinU=basinMask*basinMask*(3.-2.*basinMask)*presetBasinStrength;
    float cirqueRim=smoothstep(-.04,.22,bField)*(1.-smoothstep(.44,.76,bField))*presetBasinStrength;
    float rimLift=cirqueRim*(.16+1.18*h)*reliefScale*max(.68,mountainShare);
    float valleyBed=baseWaterLevelKm-.018-.085*basinU;
    float framedLand=landHeightKm+rimLift;
    landHeightKm=mix(framedLand,valleyBed,basinU*dry);
  }

  // Archipelago preset sculpts world-fixed forested rocky islands in coastal waters.
  if(isArchipelago>.5&&dry>.01){
    float archMask=(1.-smoothstep(.25,.85,realElevKm))*smoothstep(-1.2,-.05,realElevKm);
    float islandRelief=(h-.36+carved)*.52*reliefScale;
    float archHeight=baseWaterLevelKm+islandRelief;
    landHeightKm=mix(landHeightKm,archHeight,dry*archMask);
  }

  // World-fixed branching glaciated fjord network on coastal mountain terrain (wide reflective sea corridors with dramatic walls).
  if(texelFjord>.01){
    vec3 fWarp=vec3(
      sampleGrad3(baseTile,fracPos,4,vec3(3,7,11),seed+131u).x,
      sampleGrad3(baseTile,fracPos,4,vec3(19,5,23),seed+137u).x,
      sampleGrad3(baseTile,fracPos,4,vec3(13,29,7),seed+143u).x
    )*.16;
    vec3 fPos=fracPos+fWarp;
    float fMain=abs(sampleGrad3(baseTile,fPos,4,vec3(5,13,17),seed+167u).x);
    float fBranch=abs(sampleGrad3(baseTile,fPos,8,vec3(23,3,31),seed+179u).x);
    float fjordDist=min(fMain,fBranch*1.18+.06);
    float channelInlet=1.-smoothstep(.13,.29,fjordDist);
    float fjordU=channelInlet*channelInlet*(3.-2.*channelInlet);
    float wallBand=smoothstep(.23,.43,fjordDist)*(1.-smoothstep(.56,.86,fjordDist));
    float fjordLandMask=smoothstep(-.06,.12,realElevKm)*(1.-smoothstep(1.85,2.9,realElevKm));
    float sheerWall=wallBand*(.14+.86*h)*reliefScale*texelFjord*fjordLandMask;
    float fjordLand=landHeightKm+sheerWall;
    float fjordBed=baseWaterLevelKm-.16-.06*fjordU;
    landHeightKm=mix(fjordLand,fjordBed,fjordU*texelFjord*fjordLandMask*dry);
  }

  // World-fixed terraced canyon network on stratified arid plateaus.
  if(texelCanyon>.01){
    vec3 cWarp=vec3(
      sampleGrad3(baseTile,fracPos,4,vec3(5,11,17),seed+149u).x,
      sampleGrad3(baseTile,fracPos,4,vec3(13,3,29),seed+193u).x,
      sampleGrad3(baseTile,fracPos,4,vec3(23,19,7),seed+197u).x
    )*.16;
    vec3 cPos=fracPos+cWarp;
    float cMain=abs(sampleGrad3(baseTile,cPos,4,vec3(7,23,13),seed+199u).x);
    float cSide=abs(sampleGrad3(baseTile,cPos,8,vec3(31,7,19),seed+211u).x);
    float canyonDist=min(cMain,cSide*1.2+.04);
    float canyonWall=1.-smoothstep(.03,.24,canyonDist);
    float strataSteps=6.;
    float sLevel=canyonWall*strataSteps;
    float steppedWall=(floor(sLevel)+smoothstep(.15,.85,pow(fract(sLevel),2.4)))/strataSteps;
    float canyonProfile=mix(canyonWall,steppedWall,.6);
    float canyonLandMask=smoothstep(.35,.85,realElevKm);
    landHeightKm-=texelCanyon*dry*canyonProfile*1.15*reliefScale*canyonLandMask;
  }

  // Mapped lake basins slope gently from shallow littoral shelves (1-6 m) down to ~26 m in the lake interior.
  float bedRipple=sampleGrad3(baseTile,fracPos,24,vec3(7,13,5),seed+223u).x*.0025;
  float shallowShelf=lakeMask*lakeMask;
  float lakeDepthKm=.0025+.024*shallowShelf+bedRipple*lakeMask;
  float lakeBedKm=baseWaterLevelKm-lakeDepthKm;
  float localHeightKm=mix(landHeightKm,lakeBedKm,smoothstep(.02,.85,lakeMask));
  if(isOcean>.5&&realElevKm>.02&&lakeMask<.1&&texelFjord<.1&&isArchipelago<.5)localHeightKm=max(localHeightKm,.004);

  // Blend the patch rim into the exact same macro mountain relief rendered by globe.ts beyond LOCAL_PATCH_LIMIT_KM.
  float globeRimHeightKm=realElevKm+globeMacroReliefKm(ecef,realElevKm,rawWater);
  float heightKm=mix(globeRimHeightKm,localHeightKm,radialFade);

  frag=vec4(heightKm,1.,0.,0.);
}
`,PE=`
const ivec2 NEIGHBOUR[8]=ivec2[8](ivec2(1,0),ivec2(-1,0),ivec2(0,1),ivec2(0,-1),
  ivec2(1,1),ivec2(-1,-1),ivec2(1,-1),ivec2(-1,1));
const float SPACING[8]=float[8](1.,1.,1.,1.,1.4142136,1.4142136,1.4142136,1.4142136);
// Multiple-flow-direction exponent: water splits over every lower neighbour by slope^p.
const float FLOW_EXPONENT=1.1;
uniform sampler2D state;
vec4 cell(ivec2 c){return texelFetch(state,wrapCell(c,textureSize(state,0).x),0);}
`,LE=`
${nl}
${PE}
out vec4 frag;

void main(){
  ivec2 c=ivec2(gl_FragCoord.xy);
  vec4 s=cell(c);
  float total=0.,lowest=1e9;
  int outlet=0;
  for(int k=0;k<8;k++){
    float h=cell(c+NEIGHBOUR[k]).x;
    float drop=(s.x-h)/SPACING[k];
    if(drop>0.)total+=pow(drop,FLOW_EXPONENT);
    if(h<lowest){lowest=h;outlet=k;}
  }
  frag=vec4(s.x,s.y,total,float(outlet));
}
`,IE=`
${nl}
${PE}
uniform float strength, baseLevel, texelKm;
out vec4 frag;

const float AREA_EXPONENT=.5;
const float TALUS=2.2;
const float DIFFUSION=.004;
const float PIT_LIFT=.00001;
const float SHORE_FADE_KM=.06;

void main(){
  ivec2 c=ivec2(gl_FragCoord.xy);
  float h=cell(c).x;
  float area=1.,steepest=0.,receiver=h,run=1.;
  float lowest=1e9,ceiling=1e9,neighbourSum=0.;
  for(int k=0;k<8;k++){
    vec4 n=cell(c+NEIGHBOUR[k]);
    float rise=(n.x-h)/SPACING[k];
    if(n.z>0.){
      if(rise>0.)area+=n.y*pow(rise,FLOW_EXPONENT)/n.z;
    }else if(int(n.w)==(k^1)){
      area+=n.y;
    }
    if(-rise>steepest){steepest=-rise;receiver=n.x;run=SPACING[k];}
    lowest=min(lowest,n.x);
    ceiling=min(ceiling,n.x+TALUS*SPACING[k]*texelKm);
    neighbourSum+=n.x;
  }
  float next=h;
  vec2 uv=(gl_FragCoord.xy)/vec2(textureSize(state,0));
  vec2 rel=abs(fract(uv+.5)-.5);
  float patchEdge=1.-smoothstep(.35,.47,max(rel.x,rel.y));
  if(h>baseLevel&&patchEdge>0.){
    // Fading near the shore keeps valley floors sloping into the water instead of planing flat shelves at its level.
    float rate=strength*patchEdge*pow(area,AREA_EXPONENT)*smoothstep(0.,SHORE_FADE_KM,h-baseLevel);
    if(steepest>0.){
      float e=rate/run;
      next=(h+e*receiver)/(1.+e);
    }else{
      next=(h+rate*(lowest+PIT_LIFT))/(1.+rate);
    }
    next+=DIFFUSION*(neighbourSum/8.-h);
    next=max(min(next,ceiling),baseLevel);
  }
  frag=vec4(next,area,0,0);
}
`,EE=`
${nl}
uniform sampler2D source;
uniform int factor;
out vec4 frag;

void main(){
  ivec2 base=ivec2(gl_FragCoord.xy)*factor;
  float sum=0.;
  for(int y=0;y<8;y++)for(int x=0;x<8;x++){
    if(x<factor&&y<factor)sum+=texelFetch(source,base+ivec2(x,y),0).r;
  }
  frag=vec4(sum/float(factor*factor),1,0,0);
}
`,mE=`
${nl}
${aD}
uniform sampler2D source, eroded, original;
uniform float areaScale;
out vec4 frag;

const float DRAINAGE_LOG_RANGE=16.;

void main(){
  vec2 uv=gl_FragCoord.xy/vec2(textureSize(source,0));
  float h=texelFetch(source,ivec2(gl_FragCoord.xy),0).r;
  vec4 after=cubicSample(eroded,uv);
  float before=cubicSample(original,uv).r;
  float drainage=sat(log2(max(after.y*areaScale,1.))/DRAINAGE_LOG_RANGE);
  frag=vec4(h+after.x-before,drainage,0,1);
}
`,CE=`
${nl}
uniform sampler2D heightTex;
uniform float texelKm;
out vec4 frag;

float heightAt(ivec2 c){
  ivec2 size=textureSize(heightTex,0);
  return texelFetch(heightTex,wrapCell(c,size.x),0).r;
}
void main(){
  ivec2 c=ivec2(gl_FragCoord.xy);
  float h=heightAt(c);
  float dx=(heightAt(c+ivec2(1,0))-heightAt(c-ivec2(1,0)))/(2.*texelKm);
  float dz=(heightAt(c+ivec2(0,1))-heightAt(c-ivec2(0,1)))/(2.*texelKm);
  vec3 n=normalize(vec3(-dx,1.,-dz));

  float open=0.;
  for(int d=0;d<12;d++){
    float a=float(d)*TAU/12.+.31;
    vec2 dir=vec2(cos(a),sin(a));
    float horizon=0.;
    float dist=1.;
    for(int s=0;s<9;s++){
      float rise=(heightAt(c+ivec2(round(dir*dist)))-h)/(dist*texelKm);
      horizon=max(horizon,rise);
      dist*=1.85;
    }
    open+=1.-horizon/sqrt(1.+horizon*horizon);
  }
  float ring=0.;
  for(int d=0;d<8;d++){
    float a=float(d)*TAU/8.;
    ring+=heightAt(c+ivec2(round(vec2(cos(a),sin(a))*5.)));
  }
  float convexity=(h-ring/8.)/(5.*texelKm);
  frag=vec4(n.x,n.z,open/12.,clamp(convexity*6.,-1.,1.));
}
`,FE=`
${nl}
uniform sampler2D heightTex;
uniform vec3 sunDir;
uniform float tileSize, maxHeight, waterLevel;
uniform vec2 texSize;
out vec4 frag;

void main(){
  vec2 uv=gl_FragCoord.xy/texSize;
  if(sunDir.y<=-.02){frag=vec4(0);return;}
  vec2 originRel=(fract(uv+.5)-.5)*tileSize;
  vec3 origin=vec3(uv.x*tileSize,max(textureLod(heightTex,uv,0.).r,waterLevel)+.003,uv.y*tileSize);
  vec3 dir=normalize(vec3(sunDir.x,max(sunDir.y,.004),sunDir.z));
  float visible=1.;
  float t=.012;
  float limit=tileSize*.48;
  for(int i=0;i<128;i++){
    vec2 pRel=originRel+dir.xz*t;
    if(abs(pRel.x)>limit||abs(pRel.y)>limit)break;
    vec3 p=origin+dir*t;
    if(p.y>maxHeight)break;
    // Water is the surface: a bar drowned in the lake casts no shade on it.
    float h=max(textureLod(heightTex,p.xz/tileSize,0.).r,waterLevel);
    visible=min(visible,14.*(p.y-h)/t);
    if(visible<-.05)break;
    t*=1.075;
  }
  float soft=smoothstep(0.,1.,sat(visible));
  frag=vec4(soft*smoothstep(-.02,.03,sunDir.y),0,0,1);
}
`,TE=`
${nl}
uniform sampler2D heightTex;
out vec4 frag;

void main(){
  ivec2 base=ivec2(gl_FragCoord.xy)*2;
  frag=vec4(texelFetch(heightTex,base,0).r,texelFetch(heightTex,base+ivec2(1,0),0).r,
            texelFetch(heightTex,base+ivec2(0,1),0).r,texelFetch(heightTex,base+ivec2(1,1),0).r);
}
`,RE=`
${nl}
uniform float layer, volumeSize;
out vec4 frag;

float worley(vec3 p,int cells){
  vec3 x=p*float(cells);
  ivec3 c=ivec3(floor(x));
  vec3 f=fract(x);
  float nearest=1.;
  for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    ivec3 o=ivec3(i,j,k);
    vec3 point=vec3(o)+hashCell(wrapCell(c+o,cells),11u);
    vec3 d=point-f;
    nearest=min(nearest,dot(d,d));
  }
  return 1.-sqrt(nearest);
}
float worleyFbm(vec3 p,int cells){
  return worley(p,cells)*.625+worley(p,cells*2)*.25+worley(p,cells*4)*.125;
}
float gradient3(vec3 p,int cells){
  vec3 x=p*float(cells);
  ivec3 c=ivec3(floor(x));
  vec3 f=fract(x);
  vec3 u=f*f*f*(f*(f*6.-15.)+10.);
  float corner[8];
  for(int n=0;n<8;n++){
    ivec3 o=ivec3(n&1,(n>>1)&1,(n>>2)&1);
    vec3 g=normalize(hashCell(wrapCell(c+o,cells),23u)*2.-1.);
    corner[n]=dot(g,f-vec3(o));
  }
  return mix(mix(mix(corner[0],corner[1],u.x),mix(corner[2],corner[3],u.x),u.y),
             mix(mix(corner[4],corner[5],u.x),mix(corner[6],corner[7],u.x),u.y),u.z);
}
float perlinFbm(vec3 p,int cells){
  float sum=0.,amp=1.,norm=0.;
  for(int i=0;i<6;i++){
    sum+=gradient3(p,cells)*amp;
    norm+=amp;
    amp*=.5; cells*=2;
  }
  return sum/norm*.5+.5;
}
void main(){
  vec3 p=vec3(gl_FragCoord.xy,layer+.5)/volumeSize;
  float perlin=abs(perlinFbm(p,4)*2.-1.);
  perlin=mix(1.,perlin,.5);
  float g=worleyFbm(p,4), b=worleyFbm(p,8), a=worleyFbm(p,16);
  float perlinWorley=remap(perlin,0.,1.,g,1.);
  frag=vec4(sat(perlinWorley),g,b,a);
}
`;var yE=`
${nl}
${lD}
uniform sampler2D image;
uniform vec2 resolution;
uniform float sourceHeight;
uniform float exposure, contrast, saturation, warmth, grain, vignette, bloom;
uniform vec3 shadowTint, highlightTint;
uniform vec2 emitter;
uniform vec3 shaft;
out vec4 frag;

// Stephen Hill's fit of the ACES reference rendering and output transforms.
// The matrices are listed column by column.
const mat3 ACES_INPUT=mat3(.59719,.07600,.02840, .35458,.90834,.13383, .04823,.01566,.83777);
const mat3 ACES_OUTPUT=mat3(1.60475,-.10208,-.00327, -.53108,1.10813,-.07276, -.07367,-.00605,1.07602);
vec3 aces(vec3 x){
  vec3 v=ACES_INPUT*x;
  vec3 a=v*(v+.0245786)-.000090537;
  vec3 b=v*(.983729*v+.4329510)+.238081;
  return clamp(ACES_OUTPUT*(a/b),0.,1.);
}
vec3 encodeSrgb(vec3 c){
  return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
}
float dither(vec2 p){
  return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
}

vec3 lightShafts(vec2 uv,float noise,float lodBase){
  vec2 ray=emitter-uv;
  float r=length(ray*vec2(resolution.x/resolution.y,1.));
  if(shaft.r<=0.||r>1.1)return vec3(0);
  float stop=min(.99,.45/max(r,.001));
  float flux=0.;
  for(int i=0;i<24;i++){
    float t=(float(i)+noise)/24.;
    vec2 p=uv+ray*(t*stop);
    // Blurred enough that one narrow cloud gap lights a soft fan, not a thin streak, yet a ridge notch still cuts a clear beam.
    float aperture=textureLod(image,p,lodBase+2.).a;
    float base=textureLod(image,p,lodBase+6.).a;
    flux+=max(0.,aperture-.8*base)*(.4+t);
  }
  return shaft*(flux/24.)*exp(-4.*r)*(1.-smoothstep(.75,1.1,r));
}

void main(){
  vec2 uv=gl_FragCoord.xy/resolution;
  float lodBase=log2(max(sourceHeight/1080.,.25));
  vec4 source=textureLod(image,uv,0.);
  vec3 hdr=accumulated(source.rgb);
  // Bloom: a wide, soft halo around what is brighter than the scene's white, thresholded on
  // luminance so that it keeps the colour of the light instead of shifting it.
  vec3 glow=accumulated(textureLod(image,uv,lodBase+2.).rgb)*.3
           +accumulated(textureLod(image,uv,lodBase+4.).rgb)*.28
           +accumulated(textureLod(image,uv,lodBase+6.).rgb)*.24
           +accumulated(textureLod(image,uv,lodBase+8.).rgb)*.18;
  float glowLuma=dot(glow,vec3(.2126,.7152,.0722));
  hdr+=(glow*max(glowLuma-1.2,0.)/max(glowLuma,1e-4)*.14+glow*.02)*bloom;
  float noise=dither(gl_FragCoord.xy);
  hdr+=lightShafts(uv,noise,lodBase);
  hdr*=vec3(1.+warmth*.09,1.,1.-warmth*.11);
  vec3 c=encodeSrgb(aces(hdr*exp2(exposure)*1.58));
  c=mix(c,c*c*(3.-2.*c),contrast);
  float luma=dot(c,vec3(.2126,.7152,.0722));
  // Split toning: the preset's colour in the shadows and in the highlights.
  c*=mix(shadowTint,highlightTint,smoothstep(.08,.75,luma));
  luma=dot(c,vec3(.2126,.7152,.0722));
  c=max(mix(vec3(luma),c,saturation),0.);
  vec2 edge=uv-.5;
  c*=1.-vignette*dot(edge,edge)*1.25;
  c+=(dither(gl_FragCoord.yx+17.)-.5)*grain*.045+(noise-.5)/255.;
  frag=vec4(c,1);
}
`;var SE=`
uniform sampler2D heightTex, surfaceTex, shadowTex, valleyFloorTex, history, blueNoiseTex, earthDemTex;
uniform sampler3D noiseTex;
uniform samplerCube starMapTex;
uniform vec2 resolution, subpixel;
uniform float sequence, blend;
uniform vec3 blueSequence;
uniform vec3 eye, camForward, camRight, camUp;
uniform vec3 earthEast, earthUp, earthNorth;
uniform vec3 weatherAnchor, cloudOriginFrac, cloudSeed;
uniform vec3 celestialEast, celestialUp, celestialNorth;
uniform float tanHalfFov, cameraAltitudeKm;
uniform vec3 sunDir, sunColor, zenith, horizon, below, skyLight, bounce;
uniform float halo, stars, starMapFaceSize, starMapEncoded;
uniform float tileSize, maxHeight, waterLevel, seaLevel, isOcean, snowLine, treeLine;
uniform float snow, snowSetting, greenery, greenerySetting, forest, flowers, ripples, reliefScale, haze;
// Fog: its density, and how high (km) its top lies above the water, or above the valley floor where no water lies below.
uniform float fog, fogHeight;
// The weather of the fog (0..1): x the sun's heat burning it off, y wind, z steam off the water, w a calm clear night pooling it.
uniform vec4 fogWeather;
// Plan direction the wind blows toward.
uniform vec2 fogWind;
// Phase (radians) of the fog's slow breathing: it follows the animation clock, so a frozen frame has one fixed phase.
uniform float fogPhase;
// Phase (radians) of the wind in the trees, from the same clock: a frozen frame has one fixed pose.
uniform float windPhase;
uniform vec3 waterAbsorb, waterScatter, rockTint, desertSand;
uniform float aridity, duneStrength, wetland, glacier;
// Unified 10-layer cloud system uniforms:
// Aggregate bounds & global sky darkening.
uniform float cloudGlobalCover, cloudBase, cloudTop;
uniform float cloudSunDiffusion, cloudAmbientCut;
// High ice shells: vec4(coverage, baseKm, density, scale) + vec2 windDir (east, north).
uniform vec4 cloudCi, cloudCc, cloudCs;
uniform vec2 cloudCiWind, cloudCcWind, cloudCsWind;
// Mid mixed shells: vec4(coverage, baseKm, density, scale) + vec2 windDir (east, north).
uniform vec4 cloudAc, cloudAs;
uniform vec2 cloudAcWind, cloudAsWind;
// Low & vertical volumetric layers: vec4(coverage, baseKm, thickKm, density) + vec3(scale, windEast, windNorth).
uniform vec4 cloudCu, cloudSc, cloudSt, cloudNs, cloudCb;
uniform vec3 cloudCuGeom, cloudScGeom, cloudStGeom, cloudNsGeom, cloudCbGeom;
uniform vec2 cloudShift;
uniform float cloudTime, cloudEvolve;
uniform int quality;
out vec4 frag;
`;var QE=`
const float MAX_DIST=110.;
const float LOCAL_PATCH_LIMIT_KM=45., LOCAL_PATCH_BLEND_KM=34.;
// The Earth is round: ground a distance d (km) away sits d*d/(2R) below the eye's horizontal plane,
// so far ranges sink behind the horizon instead of standing as a flat strip above it.
const float EARTH_RADIUS=6371.;
float earthDrop(float d){return d*d*(.5/EARTH_RADIUS);}
/** Exact cancellation-free distance to the curved water sphere (R + waterLevel), or 1e9 when missed. */
float waterDistance(vec3 ro,vec3 rd){
  vec3 oc=ro-vec3(0.,-EARTH_RADIUS,0.);
  float r=EARTH_RADIUS+waterLevel;
  float b=dot(oc,rd);
  vec3 closest=oc-rd*b;
  float dist=length(closest);
  if(dist>=r)return 1e9;
  float s=sqrt(max((r-dist)*(r+dist),0.));
  float t=-b-s;
  return t>0.?t:1e9;
}
const float DETAIL_NEAR=1.1, DETAIL_FAR=2.4;
// Heightfield tree crowns hand off cleanly to crown-bumped distantWoods over this range (km),
// keeping rock ledges/outcrops at full DETAIL_FAR while cutting distant 3x3 canopy march cost by ~65%.
const vec2 CANOPY_RANGE=vec2(.65,1.15);
// Cubic height filtering costs four taps, so it fades to bilinear over this range (km).
const vec2 CUBIC_RANGE=vec2(2.4,4.5);
const float TREE_CELL=.0105, TREE_HEIGHT=.021, TALLEST_TREE=TREE_HEIGHT*1.42;
// Trees nearer than this (km) are solid models with a trunk and branch tiers; further out,
// a crown height over the ground. Each tree switches at its own distance, so there is no seam.
const vec2 TREE_MODEL_RANGE=vec2(.24,.38);
// No tree stands this close to the camera (km), so the view never starts inside a crown.
const float TREE_CLEARING=.012;
// Trees stand in groves some GROVE_KM across with open glades between: a tree's density is scaled by a factor between
// these two (glade, grove), and a tree at the tree line stays this share of its height.
const vec2 GROVE_DENSITY=vec2(.4,1.);
const float GROVE_KM=.055, TREELINE_STUNT=.55;
// Wind in modelled trees: its direction (plan, the cloud drift's), how far a crown tip sways as a share of the tree's height, and the
// gust's wavelength along the wind (rad per km).
const vec2 WIND_DIRECTION=vec2(.915,.407);
const float WIND_SWAY=.03, GUST_RAD_PER_KM=12.;
// How far a crown reaches sideways from its trunk, as a share of the tree's height (leaning trunk and crown noise included).
const float BROADLEAF_REACH=.72, CONIFER_REACH=.36;
// A broadleaf crown is this much fuller on its heavy side than on average; its limbs climb at this slope (rise over run of unit direction y).
const float BROADLEAF_LOPSIDE=.16, LIMB_CLIMB=.75;
// Share of spruce that stand dead and silver, as after bark beetle.
const float SNAG_SHARE=.03;
// Spruce branch tips sink this far (m) per metre of reach; larch branches lift.
const float SPRUCE_DROOP=.42, LARCH_DROOP=-.12;
// A conifer whorl is a star of branches: the sharpness of each branch's angular lobe, and how far the whorl reaches between two branches as a share of a branch's reach.
const float BRANCH_SHARPNESS=1.7, BRANCH_GAP=.16;
// Where the tip of a crown is thin, sky shows through holes in it: noise level above which foliage is missing, and the depth (m) of foliage the holes cut through.
const float SKY_HOLE_LEVEL=.56, SKY_HOLE_DEPTH=.7;
// Share of the woods' density that stands at the water's edge, and the height (km) above the water by which it is full.
const float SHORE_DENSITY=.45, SHORE_WOODS_KM=.045;
// How much sparser (stand threshold) a wooded flank is on its steepest ground.
const float FLANK_SPARSE=.12;
// Shrubs: at most one per cell (km); modelled within SHRUB_RANGE, a tint of the ground beyond.
const float SHRUB_CELL=.0045, SHRUB_SIZE=.0016, SHRUB_RANGE=.2;
// A shrub reaches this many times its size sideways (lobes and lumps) and SHRUB_REACH (km) up.
const float SHRUB_SPAN=2.4, SHRUB_REACH=.0035;
/** Size (km) of a shrub from its random: many small bushes and a few big ones. */
float shrubSize(float r){return SHRUB_SIZE*(.35+1.1*r*r);}
const float MAT_NEEDLES=1., MAT_LEAVES=2., MAT_LARCH=3., MAT_BARK=4., MAT_DEADWOOD=5., MAT_SHRUB=6.;
// A conifer's trunk ends in a point at this share of the tree's height.
const float CONIFER_TRUNK_TOP=.85;
#ifndef FOLIAGE_VOLUME
const int MODEL_SHADOW_STEPS=10;
#else
const int MODEL_SHADOW_STEPS=24;
#endif
const float MODEL_SHADOW_REACH=.06, MODEL_SHADOW_SHARPNESS=10.;
#ifdef FOLIAGE_VOLUME
// Foliage of modelled trees is a volume, like cloud. Extinction per metre: spruce, larch, broadleaf.
const vec3 FOLIAGE_EXTINCTION=vec3(15.,3.5,6.);
// Least width (m) of a crown's soft rim; further out it widens to a pixel.
const float FOLIAGE_RIM=.2;
// Size (km) of the noise tile for clumps of needles and leaves.
const float FOLIAGE_CLUMP_KM=.0014;
// Share of the extinction that shades foliage from its nearest surface inward.
const float FOLIAGE_SELF_SHADE=.35;
// Least step (km) through a crown, and the stride of the sun march inside one.
const float FOLIAGE_STEP=.0004, FOLIAGE_SUN_STEP=.0008;
// A ray stops once this little of the view behind the foliage shows through.
const float FOLIAGE_HIDDEN=.04;
// Optical depth toward the sun past which a point gets no sun through the foliage.
const float FOLIAGE_OPAQUE=10.;
#endif
const float LEAF_CLUMP_KM=.0075;
const int CANOPY_SHADOW_STEPS=4;
const float CANOPY_SHADOW_STEP=.0048, CANOPY_SHADOW_SOFTNESS=.0024;
const float FLOWER_TILE_KM=.045;
// Share of the grass blades that is lost to the shade of woods at full cover.
// How deep (m) the widest part of a trunk's flare lies below its foot.
const float TRUNK_FLARE_DEPTH=2.5;
const float FLOOR_BLADE_LOSS=.85;
// Share of the sky's light that reaches the floor of dense woods.
const float FLOOR_SHADE=.82;
// Micro relief and boulders fade out beyond this distance (km).
const float MICRO_FAR=.45;
const float BOULDER_CELL=.007;
/** Slope of the bank (rise over run) that the shore bands are scaled to. */
const float SHORE_BANK=.12;
// Grass blades resolve inside GRASS_NEAR (km); the blade layer is marched in GRASS_STEPS slices.
const float GRASS_NEAR=.12, BLADE_TILE_KM=.0011;
const int GRASS_STEPS=12;
// Thickness of one rock bed (km).
const float STRATA_KM=.011;
const int BED_MIP=1;
const vec3 FLOWER_GOLD=vec3(.52,.40,.07), FLOWER_CLOVER=vec3(.34,.21,.24), FLOWER_WHITE=vec3(.58,.57,.50), FLOWER_BLUE=vec3(.16,.24,.42);
`;var JE=`
// Extinction per km at ground density (molecules, aerosols) and its falloff per km of height.
const vec3 RAYLEIGH=vec3(.011,.023,.05);
const float MIE=.03;
const float RAYLEIGH_FALLOFF=.36, MIE_FALLOFF=.85;
// Water, per km (so 450 is .45 per metre): absorption of clear lake water, red first and blue last, and the rate at
// which in-scattered light overtakes the bed. A landscape's own absorption sets its turbidity relative to this clear
// water, and that one number scales absorption-driven murk and scattering together.
const vec3 WATER_CLEAR_ABSORB=vec3(450.,120.,50.);
const float WATER_CLEAR_SCATTER_RATE=90.;
// Ground colour at the bottom of a lake: silt and algae, brown with a green cast.
const vec3 LAKE_BED_TINT=vec3(.95,.9,.55);
`;var xE=`
// Extinction per km at density 1 and Fog 1 (about 870 m of sight); the share of it that grows linearly with Fog,
// the rest grows with its square, so thin fog is a light mist and Fog 3 is about 160 m of sight.
const float FOG_EXTINCTION=4.5, FOG_LINEAR_SHARE=.6;
// The fog top over the floor, as shares of the Fog top setting: lowest and highest lumps, and the gain of the most
// sheltered valley.
const float FOG_TOP_LOW=.55, FOG_TOP_HIGH=1.35, FOG_SHELTER_GAIN=1.15;
// The mip of the heightfield (3 km texels) that gives a valley's sides; the height of sides (km) at which a valley
// is fully sheltered; the run (km) its slope is read over, and how far up (share of the Fog top) wind pushes the fog
// on a wall that faces it.
const float FOG_TERRAIN_MIP=6., FOG_SHELTER_KM=.6, FOG_SLOPE_KM=3., FOG_UPSLOPE=.8;
// Wind (fogWeather.y) from which the fog starts to climb windward walls, and where it climbs fully.
const float FOG_UPSLOPE_FROM=.15, FOG_UPSLOPE_FULL=.4;
// The shore: ground counts as land, warmer than the water by day, from this height (km) above the water.
const float FOG_SHORE_KM=.04;
// Depth (km) of the soft top in calm air; its gain when the sun has burnt it ragged; its largest share of the Fog top.
const float FOG_SOFT_KM=.06, FOG_SOFT_BURNT_GAIN=2., FOG_SOFT_MAX_SHARE=.6;
// Density falls with height above the surface over this scale (km) to this share of its value at the surface.
const float FOG_DECAY_KM=.2, FOG_DECAY_FLOOR=.5;
// Noise scales (km): the lumps of the top, the billows that make it soft and uneven, the gaps.
const float FOG_BANK_KM=3.1, FOG_BILLOW_KM=.55, FOG_GAP_KM=2.2;
// How far (share of the soft top's depth) a billow lifts or sinks the top.
const float FOG_BILLOW_LIFT=.7;
// Share of the plan the fog covers in still, mild weather; how much a strong wind draws its gaps out along itself.
const float FOG_COVER=.75, FOG_STREAK_STRETCH=.35;
// Share of the fog over land that a full sun burns off.
const float FOG_LAND_BURN=.8;
// Fog drifts with the cloud wind at this share of its speed.
const float FOG_DRIFT=.3;
// Steam off the water: height (km) of its wisps, their noise scale (km), how fast they rise (km per radian of
// fogPhase), and their density.
const float FOG_STEAM_KM=.04, FOG_STEAM_WISP_KM=.18, FOG_STEAM_RISE=.02, FOG_STEAM_DENSITY=1.2;
// Depth of the fog's breathing: the share its density swings by.
const float FOG_BREATH=.12;
// The march: points that search a ray for fog, and how much (share of their spacing) each stretch they find is
// widened; steps through the fog (fewer while the camera moves), and the march's reach (km).
const int FOG_SCOUTS=6, FOG_STEPS=20, FOG_STEPS_MOTION=14;
const float FOG_SCOUT_PAD=.15;
// Share of a step's length that the fog's noise is filtered over.
const float FOG_STEP_FILTER=.5;
const float FOG_FAR=40.;
// The sun's path down through the fog to a point: the lowest sun slope it is taken at, its longest length (km),
// and the share of the point's own density the fog above it has on average.
const float FOG_SUN_SLANT_MIN=.12, FOG_SUN_PATH_MAX_KM=2., FOG_SELF_SHADE=.5;
// Trim of the fog's whole light.
const float FOG_LIGHT_SCALE=.92;
// Shadows in fog: the share of the beam that reaches fog in a ridge's shadow, and how far (of the distance to the ridge) its edge is smeared.
const float FOG_SHADOW_FLOOR=.12, FOG_SHADOW_SMEAR=.12;
// Least share of the beam that cloud shade leaves in fog: the shade of a cloud is soft, a dimming and not a cut.
const float FOG_CLOUD_SHADE=.45;
`;var tc=(o)=>o.toFixed(3),gE=`
// Physical water-cloud extinction (1/km): balanced for rich contrast without per-pixel speckling in dark rain decks.
const float CLOUD_EXTINCTION=44.;
const float CLOUD_SUN_DEPTH_CAP=18.;
const int CLOUD_SUN_STEPS=2;
// Far cloud trace reach (km) in atmospheric views; aerial haze early-outs before this near ground, while high views reach the curved horizon.
const float CLOUD_FAR_KM=420.;
// Low/vertical cloud macro, billow, wisp and micro scales (km) in world-fixed spherical coordinates.
const float CLOUD_SHAPE_KM=10.5, CLOUD_SHAPE_ALT_KM=15.4, CLOUD_BILLOW_KM=1.55, CLOUD_WISP_KM=.48;
// Downwind lean of cumulus turrets and wide upper-level spreading of a cumulonimbus anvil (km).
const float CLOUD_WIND_SHEAR_KM=.65, CLOUD_ANVIL_SHEAR_KM=14.0;
// Half-width (km) of Earth's curved shadow edge on clouds at twilight.
const float CLOUD_EARTH_SHADOW_SOFT_KM=1.4;
// Footprint (km/px) distance-merging windows so fine detail hands over smoothly to its mean without repeating lattices or speckle.
const float CLOUD_BILLOW_FADE_NEAR=.018, CLOUD_BILLOW_FADE_FAR=.095;
const float CLOUD_WISP_FADE_NEAR=.006, CLOUD_WISP_FADE_FAR=.038;
const float CLOUD_MICRO_KM=.19, CLOUD_MICRO_FADE_NEAR=.0025, CLOUD_MICRO_FADE_FAR=.011, CLOUD_EDGE_ERODE=.12;
// Soft precipitation virga scale beneath rain-bearing bases (Ns, Cb).
const float CLOUD_VIRGA_KM=.85;
// Smooth aerodynamic terrain lift and wide clearance so clouds never show hard vertical walls against mountain peaks.
const float CLOUD_RIDGE_REACH_KM=.85, CLOUD_RIDGE_LIFT=.32;
const float CLOUD_WALL_CLEARANCE_KM=.38, CLOUD_WALL_REACH_KM=.25, CLOUD_WALL_FOOTPRINT_KM=.04;
// Footprint (km) of a shadow sample.
const float CLOUD_SHADOW_FOOTPRINT_KM=.32;
// Cloud march step budget tuned for desktop and mobile frame budgets.
const int CLOUD_MAX_STEPS=48;
const float CLOUD_OPAQUE=.06, CLOUD_HAZED_OUT=.04;
const float CLOUD_MIN_STEP=.056, CLOUD_STEP_GROWTH=.036, CLOUD_EMPTY_STRIDE=3.4;
const float VOLUME_TEXELS=128.;
// Anvil vertical band inside a Cumulonimbus layer (fraction of Cb thickness).
const float CLOUD_ANVIL_FROM=.66, CLOUD_ANVIL_TO=.98;
// Base zenith optical depths of High and Mid genera (thin ice veils stay translucent; mid layers shade clearly).
const float CIRRUS_TAU=${tc(zt.cirrus.baseOpticalDepth)};
const float CIRROCUMULUS_TAU=${tc(zt.cirrocumulus.baseOpticalDepth)};
const float CIRROSTRATUS_TAU=${tc(zt.cirrostratus.baseOpticalDepth)};
const float ALTOCUMULUS_TAU=${tc(zt.altocumulus.baseOpticalDepth)};
const float ALTOSTRATUS_TAU=${tc(zt.altostratus.baseOpticalDepth)};
// Balanced scattering gain of thin ice layers (avoids glowing opaque peach slabs) and sun-disc extinction.
const float ICE_SCATTER=1.65, SUN_DISC_EXTINCTION=2.6;
// Irrational 3D orthogonal rotation to break axis alignment across stacked noise octaves.
const mat3 CLOUD_ROT3=mat3(
   .36, .48,-.80,
  -.80, .60, .00,
   .48, .64, .60
);
`;var XE=`
float pixelAngle;
// Random per pixel and sample, so that stepped marches and trilinear creases
// average out across the accumulated samples: a [0,1) offset for the grass
// slices, a sub-voxel shift for cloud noise and a [0,1) light-march start.
float jitterGlobal;
vec3 voxelDither;
float lightJitter;

float hg(float mu,float g){float d=1.+g*g-2.*g*mu;return (1.-g*g)/(d*sqrt(d));}
float cloudStep(float t,float scale){return max(CLOUD_MIN_STEP,t*CLOUD_STEP_GROWTH)*scale;}

/**
 * Noise lattice coordinates (in tiles) for a ground point. One tileable volume is read at every scale, so a
 * plain xz/tile repeats exactly every tile along both axes. Each layer is turned by its own angle, so layers
 * do not share axes, and the plan is domain-warped by two sines at unrelated wavelengths (about 10 and 12 tiles)
 * whose amplitude is most of a tile: a copy one tile over is shifted half a tile, so no blob lines up with its
 * twin. The warp's Jacobian stays above .7, so the noise is stretched at most about half, never folded.
 * Phases depend on the layer only, so two reads of one tile and layer still agree.
 */
vec2 lattice(vec2 xz,float tileKm,float layer){
  float a=layer*8.17+.6;
  vec2 u=mat2(cos(a),sin(a),-sin(a),cos(a))*xz/tileKm;
  vec2 ph=vec2(layer*23.1+1.7,layer*37.3+4.1);
  return u+.85*vec2(sin(u.y*.61+ph.x),sin(u.x*.53+ph.y));
}
vec4 planarNoise(vec2 xz,float tileKm,float layer,float footprint){
  return textureLod(noiseTex,vec3(xz/tileKm,layer),log2(max(footprint*VOLUME_TEXELS/tileKm,1.)));
}
/** Planar noise for what is seen close up and repeats in view, turned and warped. Landmarks (woods, weather, lakes) keep planarNoise, so a shared scene keeps its layout. */
vec4 detailNoise(vec2 xz,float tileKm,float layer,float footprint){
  return textureLod(noiseTex,vec3(lattice(xz,tileKm,layer),layer),log2(max(footprint*VOLUME_TEXELS/tileKm,1.)));
}
/** Volume noise for rock, scree and snow: turned and warped like the planar layers, so cliffs show no lattice either. */
vec4 solidNoise(vec3 p,float tileKm,float footprint){
  float a=tileKm*173.+.9;
  vec3 q=vec3(cos(a)*p.x+sin(a)*p.z,p.y,-sin(a)*p.x+cos(a)*p.z)/tileKm;
  q+=.8*vec3(sin(q.y*.57+a),sin(q.z*.49+a*2.),sin(q.x*.67+a*3.));
  return textureLod(noiseTex,q,log2(max(footprint*VOLUME_TEXELS/tileKm,1.)));
}
vec4 volumeNoise(vec3 p,float tileKm,float footprint){
  return textureLod(noiseTex,p/tileKm,log2(max(footprint*VOLUME_TEXELS/tileKm,1.)));
}
/**
 * Volume noise shifted by up to a voxel, differently for every sample: the
 * accumulated average blurs the creases of trilinear filtering, which a flat
 * cloud base seen edge-on would otherwise show as fine ripples.
 */
vec4 ditheredNoise(vec3 p,float tileKm,float footprint){
  return volumeNoise(p+voxelDither*(tileKm/VOLUME_TEXELS),tileKm,footprint);
}
`;var ME=`
// ---------------------------------------------------------------- terrain
float baseHeight(vec2 xz){return textureLod(heightTex,xz/tileSize,0.).r;}
vec4 surfaceAt(vec2 xz){return textureLod(surfaceTex,xz/tileSize,0.);}
vec3 bakedNormal(vec4 s){return vec3(s.x,sqrt(max(1.-dot(s.xy,s.xy),0.)),s.y);}
float detailFade(float t){return 1.-smoothstep(DETAIL_NEAR,DETAIL_FAR,t);}
float canopyFade(float t){return 1.-smoothstep(CANOPY_RANGE.x,CANOPY_RANGE.y,t);}

/** Height (x) and drainage (y): cubic near the camera, where bilinear texels show as facets. */
vec2 groundSample(vec2 xz,float t){
  vec2 uv=xz/tileSize;
  if(t>=CUBIC_RANGE.y)return textureLod(heightTex,uv,0.).rg;
  vec2 filtered=cubicSample(heightTex,uv).rg;
  if(t<=CUBIC_RANGE.x)return filtered;
  return mix(filtered,textureLod(heightTex,uv,0.).rg,smoothstep(CUBIC_RANGE.x,CUBIC_RANGE.y,t));
}
float groundHeight(vec2 xz,float t){return groundSample(xz,t).x;}

/** Normal of the filtered ground at the scale of the pixel footprint. */
vec3 groundNormal(vec2 xz,float t,float fp,vec3 baked){
  if(t>=CUBIC_RANGE.y)return baked;
  float texel=tileSize/float(textureSize(heightTex,0).x);
  float e=max(texel*.5,fp);
  float dx=groundHeight(xz+vec2(e,0),t)-groundHeight(xz-vec2(e,0),t);
  float dz=groundHeight(xz+vec2(0,e),t)-groundHeight(xz-vec2(0,e),t);
  vec3 filtered=normalize(vec3(-dx,2.*e,-dz));
  return normalize(mix(filtered,baked,smoothstep(CUBIC_RANGE.x,CUBIC_RANGE.y,t)));
}
`;var qE=`
// ---------------------------------------------------------------- land cover
const float DISTRICT_KM=1.45;
const float PARCEL_ROW_KM=.24;
const float PARCEL_COL_KM=.32;

/** World-fixed plan coordinates (km) anchored to Earth location and seed so fields never slide or repeat. */
vec2 landWorldKm(vec2 xz){
  return xz+cloudOriginFrac.xz*48.+cloudSeed.xy*11.3;
}

/** Share of terrain that carries lowland fields, pastures, hedgerows and rural tracks (0 on alpine/steep/arid/glacier). */
float lowlandSuitability(float ground,float upness){
  float gentle=smoothstep(.88,.972,upness);
  float aboveW=smoothstep(waterLevel+.004,waterLevel+.024,ground);
  float lowElev=1.-smoothstep(max(treeLine*.42,.18),max(treeLine*.82,.56),ground-waterLevel);
  float climate=(1.-smoothstep(.34,.74,aridity))*(1.-glacier)*(1.-duneStrength);
  return gentle*aboveW*lowElev*climate;
}

/** Shared curved parcel-grid sample: zero loops and reuses macro/mid noise so march and shading stay fast and aligned. */
struct ParcelGrid{
  vec3 blockH;
  vec3 rowH;
  vec3 cellH;
  vec2 local;
  float colScale;
  float colIdx;
  float rowIdx;
  float colX;
  float rowY;
  float majorEdgeKm;
  float roadKm;
  float edgeHasHedge;
};

ParcelGrid evaluateParcelGrid(vec2 w,vec4 macroW,vec4 midW){
  ParcelGrid g;
  // Gently curve parcel lines around hills and valleys using the already-fetched macro and mid noise.
  vec2 warped=w+(macroW.rg-.5)*.52+(midW.gb-.5)*.09;
  // Turn by an irrational angle so parcels never line up with compass or heightmap axes.
  vec2 base=mat2(.838,-.545,.545,.838)*warped;

  // Curved ~1.45 km farm districts bounded by rural tracks; each district picks its own field orientation.
  vec2 dCoord=base/DISTRICT_KM;
  vec2 dCell=floor(dCoord);
  vec2 dFrac=fract(dCoord);
  g.blockH=hashCell(ivec3(ivec2(dCell)+ivec2(1<<19),19),419u);
  g.roadKm=min(min(dFrac.x,1.-dFrac.x),min(dFrac.y,1.-dFrac.y))*DISTRICT_KM;

  // Within each district, rotate fields cleanly to 0, 90, or +/-28 deg (transitions sit cleanly on district roads).
  float mode=g.blockH.z;
  vec2 local=mode<.34?base:(mode<.67?vec2(base.y,-base.x):mat2(.883,-.469,.469,.883)*base);
  g.local=local;

  g.rowIdx=floor(local.y/PARCEL_ROW_KM);
  g.rowH=hashCell(ivec3(int(g.rowIdx)+(1<<19),int(g.blockH.x*4096.),23),431u);
  g.rowY=fract(local.y/PARCEL_ROW_KM);
  g.colScale=PARCEL_COL_KM*(.68+.72*g.rowH.x);
  float xShift=local.x+g.rowH.y*g.colScale;
  g.colIdx=floor(xShift/g.colScale);
  g.colX=fract(xShift/g.colScale);
  g.cellH=hashCell(ivec3(int(g.colIdx)+(1<<19),int(g.rowIdx)+(1<<19),int(g.blockH.y*1024.)),449u);
  g.majorEdgeKm=min(min(g.colX,1.-g.colX)*g.colScale,min(g.rowY,1.-g.rowY)*PARCEL_ROW_KM);
  g.edgeHasHedge=step(.48,fract(g.rowH.z*7.3+g.cellH.y*3.1));
  return g;
}

/** Per-parcel land use readout at a lowland point (called once per shaded terrain hit). */
struct FieldParcel{
  float suitability;
  vec3 id;
  float districtMix;
  float edgeKm;
  float roadKm;
  float hedge;
  float riparian;
  float furrowCoord;
};

FieldParcel sampleFieldParcel(vec2 xz,float ground,float upness,float drainage,float fp){
  FieldParcel p;
  p.suitability=lowlandSuitability(ground,upness);
  p.id=vec3(.5);
  p.districtMix=.5;
  p.edgeKm=1.;
  p.roadKm=1.;
  p.hedge=0.;
  p.riparian=0.;
  p.furrowCoord=0.;
  if(p.suitability<=.005)return p;

  vec2 w=landWorldKm(xz);
  vec2 wr=mat2(.838,-.545,.545,.838)*w;
  vec4 macroW=planarNoise(wr,2.6,.27,fp);
  vec4 midW=planarNoise(wr+(macroW.rg-.5)*.45,.58,.61,fp);
  ParcelGrid g=evaluateParcelGrid(w,macroW,midW);
  p.districtMix=g.blockH.x;
  p.roadKm=g.roadKm;

  // Split ~45% of parcels asymmetrically into sub-strips for varied countryside field proportions.
  float splitPos=.34+.32*g.cellH.z;
  float hasSplit=step(.55,g.cellH.x);
  float subEdgeX=min(g.colX,1.-g.colX)*g.colScale;
  float subId=0.;
  if(hasSplit>.5){
    float dSplit=abs(g.colX-splitPos)*g.colScale;
    subEdgeX=min(subEdgeX,dSplit);
    subId=g.colX>splitPos?1.:0.;
  }
  float subEdgeY=min(g.rowY,1.-g.rowY)*PARCEL_ROW_KM;
  p.edgeKm=min(subEdgeX,subEdgeY);
  p.id=hashCell(ivec3(int(g.colIdx)+(1<<19),int(g.rowIdx)+(1<<19),int(subId*17.+g.blockH.y*256.)),461u);
  p.furrowCoord=p.id.z>.5?g.local.x:g.local.y;

  // Riparian drainage corridors: wet draws and stream channels where plowing gives way to damp sedge & alder lines.
  float wetDrain=smoothstep(.34,.66,drainage);
  float nearBank=1.-smoothstep(.008,.045,max(ground-waterLevel,0.));
  p.riparian=sat(max(wetDrain,nearBank*.75)*p.suitability);

  // Hedgerows along parcel borders, rural lanes, and drainage lines.
  float gapNoise=midW.b;
  float breakGap=smoothstep(.26,.64,gapNoise);
  float marginBand=1.-smoothstep(.004,.013,g.majorEdgeKm);
  float roadVerge=smoothstep(.0035,.0065,p.roadKm)*(1.-smoothstep(.011,.021,p.roadKm));
  float streamBank=smoothstep(.38,.64,drainage)*(1.-smoothstep(.76,.92,drainage));
  p.hedge=sat((marginBand*g.edgeHasHedge*.88+roadVerge*.72+streamBank*.75)*(.35+.65*breakGap))*p.suitability;
  return p;
}

/**
 * Ultra-lean roadside avenue and riparian tree-line cover for forestCover (zero structs, zero hashes).
 * Keeps traceTerrain register pressure identical to baseline so GPU occupancy never spills.
 */
float corridorTreeCover(vec2 xz,vec2 w,vec4 macroW,vec4 midW,float ground,float upness,float slack){
  float gap=midW.b;
  if(gap<.32-slack*4.)return 0.;
  float suit=lowlandSuitability(ground,upness);
  if(suit<=.02)return 0.;
  float drainage=textureLod(heightTex,xz/tileSize,0.).g;
  float riparian=smoothstep(.42-slack*5.,.66,drainage)*(1.-smoothstep(.78,.94,drainage))*smoothstep(.32-slack*4.,.68,gap)*.92;
  vec2 warped=w+(macroW.rg-.5)*.52+(midW.gb-.5)*.09;
  vec2 base=mat2(.838,-.545,.545,.838)*warped;
  vec2 dFrac=fract(base/DISTRICT_KM);
  float roadKm=min(min(dFrac.x,1.-dFrac.x),min(dFrac.y,1.-dFrac.y))*DISTRICT_KM;
  float roadTrees=smoothstep(.0035-slack*.3,.0065,roadKm)*(1.-smoothstep(.011+slack,.020+slack,roadKm))*smoothstep(.38-slack*4.,.70,gap)*.58;
  return sat(max(riparian,roadTrees))*suit;
}
`;var NE=`
/**
 * Forest stands: woods are planted, burnt and felled in blocks, so each block has one species mix and age.
 * Returns a colour factor per block some 100 m across: dark old conifer, yellow-olive larch and birch, or the
 * common green, so woods read as a patchwork and not as one green. Averages near 1, so woods keep their brightness.
 */
vec3 standTint(vec2 xz){
  vec4 n=detailNoise(xz,.38,.45,0.);
  float warm=smoothstep(.54,.76,n.g);
  float cool=smoothstep(.44,.26,n.b)*(1.-warm);
  vec3 tint=mix(vec3(1.),vec3(1.32,1.22,.74),warm*.65);
  return tint*mix(vec3(1.),vec3(.88,.94,.96),cool*.55)*mix(1.,.94,warm);
}

/**
 * Share of ground under forest. Slack (km) loosens every edge, so that a
 * point can tell whether any tree within reach of it might stand.
 */
float forestCover(vec2 xz,float ground,float upness,float slack){
  if(forest<=0.)return 0.;
  float above=smoothstep(waterLevel+.004,waterLevel+.018,ground+slack);
  float under=1.-smoothstep(treeLine-.14,treeLine,ground-slack);
  if(above*under<=0.)return 0.;
  float steepness=upness+slack*8.;
  float level=smoothstep(.78,.92,steepness);
  // Multi-scale rotated & warped woodland blocks with natural bays, peninsulas and internal glades (zero sin/cos overhead).
  vec2 w=landWorldKm(xz);
  vec2 wr=mat2(.838,-.545,.545,.838)*w;
  vec4 macroW=planarNoise(wr,2.6,.27,0.);
  vec4 midW=planarNoise(wr+(macroW.rg-.5)*.45,.58,.61,0.);
  float glade=smoothstep(.64,.86,midW.b)*.20;
  float woodsField=macroW.g*.56+midW.r*.28+midW.g*.16-glade;
  float threshold=.80-min(forest,1.45)*.20-slack*6.;
  // Coherent irregular woodland blocks with feathered ecotone edges and clearings (never dark strips or lone lollipops).
  float broad=smoothstep(threshold-.07,threshold+.11,woodsField)*level;
  // The flanks of a valley or fjord carry woods on slopes of 25 to 50 degrees, in stands a few hundred metres across,
  // however the broad patches fall; only the lowest few hundred metres above the water, where soil and moisture
  // gather. Higher up the face is rock and scree.
  float flank=smoothstep(.68,.76,steepness)*(1.-smoothstep(.88,.95,steepness))*(1.-smoothstep(.12,.34,ground-slack-waterLevel));
  if(flank>0.){
    float stands=detailNoise(w,.9,.35,0.).g*.65+detailNoise(w,.3,.52,0.).b*.35;
    // The steeper the face, the sparser the stand: on 40 degrees and more only a few trees hold on.
    float standEdge=.64-forest*.2-slack*8.+FLANK_SPARSE*(1.-smoothstep(.72,.84,steepness));
    broad=max(broad,flank*smoothstep(standEdge-.07,standEdge+.09,stands));
  }
  // Lowland hedgerows, roadside avenues, and riparian tree lines reuse macroW/midW with zero extra noise fetches.
  if(broad<.85){
    float corridor=corridorTreeCover(xz,w,macroW,midW,ground,upness,slack)*sat(forest*1.05);
    broad=max(broad,corridor);
  }
  // Along the water's edge the soil is wet and the shore is exposed: the trees there stand wide apart.
  float shore=mix(SHORE_DENSITY,1.,smoothstep(.012,SHORE_WOODS_KM,ground+slack-waterLevel));
  return broad*above*under*shore;
}
float forestDensity(vec2 xz,float ground,float upness){return forestCover(xz,ground,upness,0.);}

/** Forest cover loosened to the reach of a crown, where trees are modelled (near the eye); 0 farther out. */
float modelledWoods(vec3 p,float ground,float upness){
  return distance(p,eye)<TREE_MODEL_RANGE.y+TREE_CELL*2.?forestCover(p.xz,ground,upness,.012):0.;
}

/** Scale of tree density at a ground point: groves of close trees with glades between, fuller in hollows than on ribs. */
float groveFactor(vec2 xz){
  float noise=planarNoise(xz,GROVE_KM,.33,0.).g;
  float convexity=surfaceAt(xz).w;
  return mix(GROVE_DENSITY.x,GROVE_DENSITY.y,smoothstep(.3,.7,noise-convexity*.12));
}

/** Height (km) of a tree from its random, edge presence and elevation: younger saplings at edges, varied canopy heights inside. */
float treeHeight(float random,float presence,float ground){
  float age=mix(.36,1.,smoothstep(0.,.78,presence));
  return TREE_HEIGHT*(.50+.92*random)*age*mix(1.,TREELINE_STUNT,smoothstep(treeLine-.3,treeLine-.02,ground));
}

vec3 treeHash(vec2 cell){return hashCell(ivec3(ivec2(cell)+ivec2(1<<20),3),71u);}
vec2 trunkPosition(vec2 cell,vec3 r){return (cell+.1+.8*r.xy)*TREE_CELL;}

/** Randoms of a tree beyond its size: model switch (x), clearing (y), dead snag and crown shape (z). */
vec3 treeTraits(vec2 cell){return hashCell(ivec3(ivec2(cell)+ivec2(1<<20),5),173u);}

bool clearedForCamera(vec2 trunk,vec3 traits){return distance(trunk,eye.xz)<TREE_CLEARING*(.6+.8*traits.y);}

/** Whether a tree standing at foot is drawn as a 3D model rather than as crown height. */
bool drawnAsModel(vec3 foot,vec3 traits){
  return traits.x>=smoothstep(TREE_MODEL_RANGE.x,TREE_MODEL_RANGE.y,distance(foot,eye));
}

const float SPRUCE=0., BROADLEAF=1., LARCH=2.;

/** Broadleaf share of the woods: valley floors and lowlands are deciduous, high slopes are conifer. */
float broadleafShare(float ground){
  return .74*(1.-smoothstep(waterLevel+.08,waterLevel+.55,ground));
}

/**
 * Farthest (km) a tree's crown can reach from its trunk, from its height random: broadleaf lobes spread wide, conifer
 * crowns stay narrow, and a trunk leans. The species is read at the lowest ground a foot can stand on near the point.
 */
float crownReach(vec3 r,float ground){
  float height=TREE_HEIGHT*(.6+.8*r.x);
  bool broadleaf=r.y<broadleafShare(ground-.015);
  return height*(broadleaf?BROADLEAF_REACH:CONIFER_REACH)+.002;
}

/** Species from a per-tree random: broadleaf low down, larch among the spruce and commonest toward the tree line. */
float treeSpecies(float pick,float ground){
  float broadleaf=broadleafShare(ground);
  if(pick<broadleaf)return BROADLEAF;
  float larch=.25+.3*smoothstep(treeLine-.45,treeLine-.05,ground);
  return pick<broadleaf+(1.-broadleaf)*larch?LARCH:SPRUCE;
}

bool deadSnag(float species,vec3 traits){return species==SPRUCE&&traits.z<SNAG_SHARE;}

/** Foliage colour of a species as heightfield crowns and distant woods draw it: varied spruce/pine, larch/birch, and olive-green broadleaf. */
vec3 foliageColour(float species,float tone){
  if(species==LARCH){
    float autumn=1.-smoothstep(.38,.88,greenery);
    return mix(vec3(.058,.082,.030),vec3(.24,.155,.036),autumn)*(.8+.4*tone);
  }
  if(species==BROADLEAF){
    vec3 oak=vec3(.044,.066,.028);
    vec3 birch=vec3(.068,.086,.035);
    return mix(oak,birch,smoothstep(.2,.85,tone))*(.82+.36*tone);
  }
  return mix(vec3(.024,.040,.024),vec3(.036,.050,.026),tone)*(.82+.36*tone);
}

/**
 * Albedo of a modelled crown. The tree's own random (tone) sets its hue as well as its brightness, so no two
 * trees match, and larch turns gold tree by tree as greenery falls. Tips is the share of fresh growth at the
 * surface (0 deep among the branches, 1 on the outer tufts): lighter and yellower than the old, shaded needles.
 */
vec3 crownColour(float species,float tone,float tips){
  float hue=smoothstep(.1,.9,tone);
  vec3 old,fresh;
  if(species==LARCH){
    float turned=sat((1.-smoothstep(.38,.88,greenery))*(.75+.6*hue));
    old=mix(vec3(.042,.062,.026),vec3(.17,.108,.028),turned);
    fresh=mix(vec3(.080,.104,.034),vec3(.26,.182,.040),turned);
  }else if(species==BROADLEAF){
    old=mix(vec3(.040,.058,.029),vec3(.058,.072,.028),hue);
    fresh=mix(vec3(.072,.094,.034),vec3(.092,.106,.040),hue);
  }else{
    old=mix(vec3(.022,.036,.028),vec3(.032,.042,.024),hue);
    fresh=vec3(.054,.074,.030);
  }
  return mix(old,fresh,tips)*(.85+.3*tone);
}

/**
 * Crown height above ground (x), species (y) and a per-tree random (z) of the
 * tallest crown drawn as height. Site is the ground point under the sample.
 */
vec3 treeCanopy(vec3 site,float density){
  if(density<.28||distance(site,eye)<TREE_MODEL_RANGE.x-TREE_CELL*2.)return vec3(0);
  float standMask=smoothstep(.28,.58,density);
  density*=groveFactor(site.xz);
  vec2 i=floor(site.xz/TREE_CELL);
  vec3 top=vec3(0);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 cell=i+vec2(x,y);
    vec3 r=treeHash(cell);
    // Density is sampled at the shading point, not the trunk: a hard cut would
    // slice crowns along its contours, so trees shrink smoothly instead.
    float presence=sat((density-r.z)*6.);
    if(presence<=0.)continue;
    vec2 trunk=trunkPosition(cell,r);
    vec2 d=trunk-site.xz;
    float d2=dot(d,d);
    if(d2>=.00028)continue;
    float height=treeHeight(r.x,presence,site.y);
    float species=treeSpecies(r.y,site.y);
    float leafy=species==BROADLEAF?1.:0.;
    // Wider, lower-aspect heightfield domes read as rounded leafy canopies rather than steep vertical haystacks.
    float radius=height*(species==BROADLEAF?.55:species==LARCH?.28:.24);
    if(d2>=radius*radius)continue;
    float q=sqrt(d2)/radius;
    vec3 traits=treeTraits(cell);
    if(deadSnag(species,traits)||clearedForCamera(trunk,traits)||drawnAsModel(vec3(trunk.x,site.y,trunk.y),traits))continue;
    // Conifer outline: branch tips reach out unevenly around the trunk, with gaps between whorls.
    float ang=atan(d.y,d.x);
    float tips=sin(ang*7.+r.x*40.)*q*.16;
    float whorls=(.5+.5*sin(q*24.+r.y*9.))*q*.05;
    float conifer=max(pow(1.-q,1.15)*(1.+tips)-whorls,0.)*.82;
    // Broadleaf outline: broad rounded multi-lobed crown profile (no steep vertical skirt or flat top).
    float bLobes=.92+.14*sin(ang*3.+r.x*31.)+.09*sin(ang*5.+r.y*23.);
    float qb=sat(q/bLobes);
    float dome=pow(max(1.-qb*qb,0.),.78)*mix(.56,.78,r.x);
    float crown=height*mix(conifer,dome,leafy)*standMask;
    if(crown>top.x)top=vec3(crown,species,r.z);
  }
  return top;
}
`;var vE=`
/** Outcrops and knolls below the heightfield's 23 m texel, strongest on steep ground. */
float rockDetail(vec2 xz,float upness,float t){
  float steep=1.-smoothstep(.72,.95,upness);
  // On flat plains past CANOPY_RANGE.y, sub-metre knolls are sub-pixel; keep full outcrops on steeper slopes to DETAIL_FAR.
  if(steep<.02&&t>CANOPY_RANGE.y)return 0.;
  float ridged=1.-abs(detailNoise(xz,.42,.13,0.).r*2.-1.);
  float knolls=detailNoise(xz,.13,.37,0.).g;
  float grit=(steep>.05||t<MICRO_FAR)?(detailNoise(xz,.045,.61,0.).b-.5)*.0018:0.;
  return ((ridged-.62)*.011+(knolls-.5)*.006+grit)*(.3+.7*steep);
}

float nearFade(float t){return 1.-smoothstep(MICRO_FAR*.5,MICRO_FAR,t);}

/** Knolls, tussocks and clods a walker sees: relief from metres down to a hand's width (km). */
float microRelief(vec2 xz,float upness,float fp){
  float rough=1.-smoothstep(.75,.95,upness);
  vec4 knolls=detailNoise(xz,.026,.21,fp);
  vec4 tussocks=detailNoise(xz,.0065,.43,fp);
  vec4 clods=detailNoise(xz,.0017,.59,fp);
  float soft=(knolls.r-.55)*.0012+(tussocks.g-.48)*.00045+(clods.b-.5)*.00009;
  float broken=(1.-abs(knolls.g*2.-1.)-.6)*.0016;
  return soft+broken*rough;
}

/** Share of ground cells that hold a boulder: stony slopes, alpine moraine/scree, and rocky banks, never flat lowland lawns. */
float boulderDensity(vec2 xz,float ground,float upness){
  float steep=1.-smoothstep(.66,.84,upness);
  float alpine=smoothstep(treeLine-.15,treeLine+.1,ground);
  float rockyBank=(1.-smoothstep(.002,.009,ground-waterLevel))*(1.-smoothstep(.80,.92,upness));
  float geology=sat(steep*.55+alpine*.30+rockyBank*.35);
  if(geology<=.02)return 0.;
  float patches=detailNoise(xz,.38,.83,0.).g;
  float dry=smoothstep(waterLevel+.002,waterLevel+.01,ground);
  float woods=forestDensity(xz,ground,upness);
  return sat(geology*smoothstep(.42,.82,patches))*dry*(1.-woods)*(1.-smoothstep(snowLine-.05,snowLine+.1,ground));
}

/** Height above the ground of the tallest boulder (x) and its random tone (y). */
vec2 boulderField(vec2 xz,float density){
  if(density<.01)return vec2(0);
  vec2 g=xz/BOULDER_CELL;
  vec2 i=floor(g),f=g-i;
  vec2 top=vec2(0);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 o=vec2(x,y);
    vec3 r=hashCell(ivec3(ivec2(i+o)+ivec2(1<<20),9),131u);
    if(r.z>density)continue;
    float angle=r.x*TAU*7.;
    vec2 d=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*((o+.25+.5*r.xy-f)*BOULDER_CELL);
    d.y*=1.+r.y*.9;
    // Most stones are small; a few are blocks the size of a hut.
    float radius=BOULDER_CELL*(.04+.34*r.y*r.y*r.x);
    // Broken outline: a few lobes and flat sides around the stone.
    float a=atan(d.y,d.x);
    float outline=1.+.16*sin(3.*a+r.x*31.)+.09*sin(5.*a+r.y*17.)+.05*sin(9.*a+r.z*41.);
    float q=length(d)/(radius*outline);
    if(q>=1.)continue;
    // A flat-topped block, half buried in the turf, with a tilted top face.
    float slab=1.+dot(d/radius,vec2(r.y-.5,r.x-.5))*.5;
    float h=radius*mix(.35,.75,r.x)*slab*(min(pow(1.-q*q,.3)*1.25,1.)-.3)/.7;
    if(h>top.x)top=vec2(h,r.y);
  }
  return top;
}

float boulderHeight(vec2 xz,float ground,float upness,float fp){
  vec2 stone=boulderField(xz,boulderDensity(xz,ground,upness));
  if(stone.x<=0.)return 0.;
  // Facets and cracks on the stone surface.
  float facets=detailNoise(xz,.0045,.67,fp).g;
  return stone.x*(.8+.4*facets);
}

/** Position within the rock bed (fract) for the ground height: beds are tilted and warped. */
float bedCoordinate(vec2 xz,float ground){
  float warp=planarNoise(xz,.8,.9,0.).r;
  // Beds follow the height smoothed over several texels (the heightmap's second mip, cubic): the raw height holds
  // texel-scale ripple that an 11 m sawtooth turns into regular bricks with a joint at every texel.
  float bed=cubicSampleLod(heightTex,xz/tileSize,BED_MIP).r;
  return (bed+dot(xz,vec2(.11,-.06))+(warp-.5)*.05)/STRATA_KM;
}

/**
 * How far one bed weathers back (0 to 1). Beds differ: some are hard and stand out as a ledge, most barely mark the
 * face, and a ledge fades out along its length where the rock changes, so no two beds repeat and the face does not
 * read as a staircase of equal steps.
 */
float bedResistance(vec2 xz,float bed){
  vec3 r=hashCell(ivec3(int(bed),7,3),5u);
  float along=detailNoise(xz,.19,fract(r.y*7.3)*.9+.05,0.).g;
  return smoothstep(.25,.85,r.x*.55+along*.7-.12);
}

/**
 * Steep rock breaks into ledges along its beds: each bed weathers back to a
 * sloping tread under a short vertical riser.
 */
float rockLedges(vec2 xz,float ground,float upness){
  float steep=1.-smoothstep(.55,.85,upness);
  if(steep<=0.)return 0.;
  float s=bedCoordinate(xz,ground);
  float f=fract(s);
  return (smoothstep(.78,1.,f)-f)*STRATA_KM*.65*steep*bedResistance(xz,floor(s));
}

/** Relief of bare ground below the heightfield texel: outcrops, ledges, hummocks and boulders. */
float groundDetail(vec2 xz,float ground,float upness,float t){
  float h=rockDetail(xz,upness,t)+rockLedges(xz,ground,upness);
  float near=nearFade(t);
  if(near>0.){
    float fp=t*pixelAngle;
    h+=(microRelief(xz,upness,fp)+boulderHeight(xz,ground,upness,fp))*near;
  }
  return h;
}

float detailHeight(vec2 xz,float ground,vec3 nBase,float cover,float t){
  float cFade=canopyFade(t);
  float canopy=(cFade>0.&&cover>=.02)?treeCanopy(vec3(xz.x,ground,xz.y),cover).x:0.;
  if(canopy>0.)canopy*=(1.+(planarNoise(xz,LEAF_CLUMP_KM,.5,0.).r-.5)*.42)*cFade;
  return groundDetail(xz,ground,nBase.y,t)*detailFade(t)+canopy;
}
`;var YE=`
// ---------------------------------------------------------------- vegetation models
/** Widest cylinder (km) that bounds any tree, whatever its species. */
const float MAX_BOUND_GIRTH=TALLEST_TREE*BROADLEAF_REACH+.0015;
/** A tree or shrub in its own frame: metres from its foot, its height (m), randoms, and the world point (km). */
struct Plant{vec3 local;float height;vec3 seed;vec3 world;};

/**
 * The ground under a point: height (km), baked normal and, where trees are modelled, the forest cover loosened to
 * the reach of a crown (modelledWoods; 0 where no modelled tree can stand) and the exact forest cover (forestDensity).
 */
struct Plot{float ground;vec3 normal;float woods;float cover;};

Plot plotAt(vec2 xz,float t){return Plot(groundHeight(xz,t),bakedNormal(surfaceAt(xz)),0.,0.);}
/** Ground height (km) at a plant's foot, set a little into the soil so it never floats on the smoother rendered ground. */
float rootHeight(vec2 at){return baseHeight(at)-.0005;}
float footprintAt(vec3 p){return distance(p,eye)*pixelAngle;}

/**
 * Trunk radius (m) at height y of a tree of height h: before the species' taper, flared at the root. The widest part of the
 * flare is in the soil (TRUNK_FLARE_DEPTH below the foot), so the ground meets the trunk where it starts to narrow.
 */
float trunkBase(float h,float y){return (.09+h*.011)*(1.+.8*exp(-(max(y,0.)+TRUNK_FLARE_DEPTH)*1.1));}

/**
 * How far (m) the wind bends a tree at its relative height u: gusts travel downwind across the woods, each tree
 * sways a little out of step, the foot stays put and the tip moves most.
 */
vec2 windSway(Plant tree,float u){
  float gust=sin(windPhase-dot(tree.world.xz,WIND_DIRECTION)*GUST_RAD_PER_KM+tree.seed.x*1.5)+.5*sin(windPhase*2.3+tree.seed.z*TAU);
  return WIND_DIRECTION*gust*WIND_SWAY*tree.height*u*u;
}

/** How far (m) a trunk strays from plumb at its height: a lean, and a bow that bends the upper trunk. */
vec2 trunkSway(Plant tree){
  float a=tree.seed.x*TAU*11.,b=tree.seed.y*TAU*7.;
  float y=max(tree.local.y,0.),u=y/tree.height;
  return vec2(cos(a),sin(a))*(tree.seed.z-.5)*.07*y+vec2(cos(b),sin(b))*.035*tree.height*u*u*(tree.seed.y-.3)+windSway(tree,u);
}

/** How a conifer grows (m): branch droop per metre of reach, crown base, width, whorl spacing, foliage fill at trunk and tips, tuft depth. */
struct ConiferForm{float droop;float base;float width;float spacing;vec2 fill;float tufts;};

/** Subalpine spruce: a narrow spire of dense whorls whose branches hang like skirts. */
ConiferForm spruceForm(Plant tree){
  float h=tree.height;
  return ConiferForm(SPRUCE_DROOP,h*mix(.04,.25,tree.seed.y),h*mix(.13,.18,tree.seed.z),mix(.75,1.2,tree.seed.x),vec2(.92,.5),.45);
}
/** Larch: a looser, feathery cone of lifting branches, the trunk showing through. */
ConiferForm larchForm(Plant tree){
  float h=tree.height;
  return ConiferForm(LARCH_DROOP,h*mix(.15,.35,tree.seed.y),h*mix(.16,.21,tree.seed.z),mix(1.,1.6,tree.seed.x),vec2(.65,.28),.75);
}

/**
 * Position along the stack of whorls (tier index plus fraction). Branches
 * droop with reach, and whorls are unevenly spaced up the trunk.
 */
float whorlCoordinate(Plant tree,ConiferForm form){
  vec3 q=tree.local;
  float radial=length(q.xz);
  // A branch leaves the trunk level and bends down toward its tip; the young branches at the top hang less.
  float bend=radial*(.45+.55*sat(radial/(form.width*.9)));
  float droop=form.droop*mix(1.,.35,smoothstep(.55,1.,q.y/tree.height));
  float along=(q.y+droop*bend-form.base)/form.spacing;
  return along+.22*sin(q.y*.9+tree.seed.z*40.)+.12*sin(q.y*2.3+tree.seed.x*17.);
}

/**
 * Distance (m) to one whorl's branches (x) and how shaded the point lies among
 * them (y: 0 at the tips and on top, toward 1 at the trunk and below).
 */
vec2 whorl(Plant tree,ConiferForm form,float tier){
  if(tier<0.)return vec2(1e3,0);
  vec3 q=tree.local;
  float radial=length(q.xz);
  float along=whorlCoordinate(tree,form);
  float attach=form.base+(tier+1.)*form.spacing;
  float rise=sat((tree.height-attach)/(tree.height-form.base));
  vec3 w=hashCell(ivec3(int(tier),ivec2(tree.seed.xz*65536.)),59u);
  // Five to seven branches per whorl, each tier turned and sized on its own,
  // and each branch its own length: some broken short, a few reaching out.
  float branches=5.+floor(w.z*3.);
  float sector=(atan(q.z,q.x)/TAU+.5)*branches+w.x;
  float lobe=pow(.5+.5*cos(sector*TAU),BRANCH_SHARPNESS);
  float limb=hashCell(ivec3(int(tier),int(mod(floor(sector+.5),branches)),int(tree.seed.x*65536.)),67u).x;
  float limbLength=mix(.55,1.15,limb)*(limb<.12?.5:1.);
  float reach=form.width*pow(rise,.9)*(.8+.3*w.y)*mix(BRANCH_GAP,1.,lobe)*limbLength+.2*sat(rise*4.);
  float within=sat(radial/reach);
  float fill=mix(form.fill.x,form.fill.y,within);
  // The uneven spacing steepens the tiers, so the plate distance is scaled down to stay safe.
  float plate=(abs(along-tier-.5)-fill*.5)*form.spacing*.6;
  // The underside of a tier lies in the shade of its own branches.
  float underside=sat(.5-(along-tier-.5)/max(fill,.1));
  return vec2(max(plate,(radial-reach)*.8),sat(1.-within+.3*underside));
}

#ifndef FOLIAGE_VOLUME
/** A conifer: distance (m), material, depth in the crown and tone. Each sample tests its own whorl and the nearest one. */
vec4 conifer(Plant tree,ConiferForm form,float material){
#else
/**
 * A conifer in metres: distance to the foliage of its crown (x, negative
 * inside), shade among the branches (y, as whorl() gives it) and distance to
 * the trunk (z). Each sample tests its own whorl and the nearest one.
 */
vec3 conifer(Plant tree,ConiferForm form){
#endif
  vec3 q=tree.local;
  float radial=length(q.xz);
  float along=whorlCoordinate(tree,form);
  float tier=floor(along);
  float neighbour=along-tier<.5?-1.:1.;
  vec2 crown=vec2(1e3,0);
  for(int k=0;k<2;k++){
    vec2 branches=whorl(tree,form,tier+float(k)*neighbour);
    if(branches.x<crown.x)crown=branches;
  }
  // The crown ends in a point, not a flat top.
  crown.x=max(crown.x,(q.y-tree.height+radial*2.5)*.4);
  if(crown.x<1.){
    float fp=footprintAt(tree.world);
    // The leader at the top is a bare spike: tufts fade out up there.
    float tuftScale=mix(1.,.3,smoothstep(.78,1.,q.y/tree.height));
    // Sprays of needles along each branch, in tufts a hand or two across.
    vec4 n=volumeNoise(tree.world,.003,fp);
    vec4 spray=volumeNoise(tree.world,.0011,fp);
    crown.x+=(.5-(n.g*.6+n.b*.4))*form.tufts*2.*tuftScale+(.5-spray.g)*form.tufts*.9*tuftScale;
    // Thin foliage at the tips and the lower edge of a tier lets the sky through in small holes.
    float thin=smoothstep(.35,.8,1.-crown.y);
    crown.x=max(crown.x,(spray.r-SKY_HOLE_LEVEL)*SKY_HOLE_DEPTH*thin*smoothstep(-.5*SKY_HOLE_DEPTH,-.1,crown.x));
    // Holes make the distance an over-estimate: step a little short.
    crown.x*=.85;
  }
  // The trunk tapers to the leader's tip inside the top whorls, so no cut end shows above the needles.
  float top=tree.height*CONIFER_TRUNK_TOP;
  float bark=trunkBase(tree.height,q.y)*pow(sat(1.-q.y/top),.7);
  float trunk=max(radial-bark,q.y-top);
#ifndef FOLIAGE_VOLUME
  return crown.x<trunk?vec4(crown.x,material,crown.y,tree.seed.y):vec4(trunk,MAT_BARK,0,tree.seed.y);
#else
  return vec3(crown,trunk);
#endif
}

/** A dead spruce: a silver trunk with a broken top and the stubs of its branches. */
vec4 snag(Plant tree){
  vec3 q=tree.local;
  float h=tree.height*mix(.6,.9,tree.seed.y);
  float radial=length(q.xz);
  float bark=trunkBase(tree.height,q.y)*.8*(1.-.6*sat(q.y/h));
  float trunk=max(radial-bark,q.y-h);
  float along=(q.y+.3*radial)/.7;
  float tier=floor(along);
  vec3 w=hashCell(ivec3(int(tier),ivec2(tree.seed.xz*65536.)),61u);
  float spikes=pow(.5+.5*cos(5.*atan(q.z,q.x)+w.x*TAU),6.);
  float reach=mix(1.6,.3,sat(q.y/h))*spikes*w.y;
  float stub=max(max(abs(along-tier-.5)*.7-.035,radial-reach)*.7,q.y-h);
  return vec4(min(trunk,stub),MAT_DEADWOOD,0,tree.seed.y);
}

/** Distance (m) to the three limbs that fork from a broadleaf trunk and climb into its crown, seen through the thin underside of the foliage. */
float broadleafLimbs(Plant tree,float base,float crownCentre){
  vec3 origin=vec3(0,base*.6,0);
  float reach=(crownCentre-origin.y)/LIMB_CLIMB*.5;
  float turn=fract(tree.seed.x*9.1)*TAU;
  float nearest=1e3;
  for(int k=0;k<3;k++){
    float a=turn+float(k)*2.1+.5*sin(float(k)*5.+tree.seed.y*30.);
    vec3 dir=normalize(vec3(cos(a)*.75,LIMB_CLIMB,sin(a)*.75));
    vec3 rel=tree.local-origin;
    float along=clamp(dot(rel,dir),0.,reach);
    float radius=trunkBase(tree.height,origin.y)*.5*(1.-.7*along/reach);
    nearest=min(nearest,distance(rel,dir*along)-radius);
  }
  return nearest;
}

#ifndef FOLIAGE_VOLUME
/** A broadleaf tree: a dome of leaf clumps over a bare lower trunk. */
vec4 broadleaf(Plant tree){
#else
/** A broadleaf tree, a dome of leaf clumps over a bare lower trunk, in the parts of conifer(). */
vec3 broadleaf(Plant tree){
#endif
  vec3 q=tree.local;
  float h=tree.height;
  float base=h*mix(.2,.4,tree.seed.y);
  float width=h*mix(.24,.34,tree.seed.z);
  // Not a ball: the crown is a few lobes that swell and recede with height, off-centre over the trunk.
  float ang=atan(q.z,q.x);
  float lobes=1.+.26*sin(3.*ang+tree.seed.x*40.+q.y*.22)+.16*sin(5.*ang+tree.seed.z*30.-q.y*.31);
  // One side of the crown is fuller, as the tree grows toward the light and away from its neighbours.
  lobes*=1.+BROADLEAF_LOPSIDE*cos(ang-fract(tree.seed.z*13.7)*TAU);
  vec3 radii=vec3(width*lobes,(h-base)*.5,width*lobes);
  vec2 offset=vec2(cos(tree.seed.x*TAU*5.),sin(tree.seed.x*TAU*5.))*width*.3;
  vec3 centre=vec3(offset.x,h-radii.y,offset.y);
  float shell=length((q-centre)/radii);
  float crown=(shell-1.)*min(width,radii.y);
  if(crown<width*.6){
    float fp=footprintAt(tree.world);
    // Big lobes of foliage with sky between them, then the smaller clumps on each.
    vec4 lobeNoise=volumeNoise(tree.world,.018,fp);
    vec4 n=volumeNoise(tree.world,.008,fp);
    crown+=((.5-lobeNoise.g)*.5+(.55-(n.g*.65+n.b*.35))*.45)*width;
    // Thin foliage near the rim lets the sky through in holes a hand or two wide.
    // The underside is the thinner: more holes there.
    float lowerHalf=1.-smoothstep(base,centre.y,q.y);
    crown=max(crown,(n.r-mix(.78,.64,lowerHalf))*width*1.2*smoothstep(-.4*width,-.1*width,crown));
  }
  // The deeper pits make the distance an over-estimate: step a little short.
  crown*=.85;
  float bark=trunkBase(h,q.y)*(1.-.55*sat(q.y/h));
  float trunk=max(length(q.xz)-bark,q.y-centre.y);
  if(q.y<centre.y&&dot(q.xz,q.xz)<width*width*2.)trunk=min(trunk,broadleafLimbs(tree,base,centre.y));
#ifndef FOLIAGE_VOLUME
  return crown<trunk?vec4(crown,MAT_LEAVES,sat(1.-shell),tree.seed.y):vec4(trunk,MAT_BARK,0,tree.seed.y);
#else
  return vec3(crown,sat(1.-shell),trunk);
#endif
}

/**
 * A shrub (dwarf pine, alder, juniper, heather): a lobed cushion of its own proportions and heading,
 * sunk into the turf, its canopy pitted by dark gaps between the sprays.
 */
vec4 shrub(Plant bush){
  float size=bush.height;
  float turn=fract(bush.seed.x*13.7)*TAU;
  vec3 l=bush.local;
  l.xz=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*l.xz;
  float lobes=1.+.22*sin(3.*atan(l.z,l.x)+bush.seed.z*40.)+.12*sin(5.*atan(l.z,l.x)+bush.seed.y*23.);
  vec3 radii=size*vec3(mix(.85,1.5,fract(bush.seed.x*7.3))*lobes,mix(.5,.9,bush.seed.x),mix(.6,1.05,bush.seed.y)*lobes);
  // Three habits: about a third stand tall, narrow and open (juniper, willow), a few spread as flat mats (heather),
  // the rest are cushions. Widths stay inside SHRUB_SPAN and heights inside SHRUB_REACH.
  float upright=smoothstep(.6,.78,fract(bush.seed.y*5.3+bush.seed.x*3.1));
  float mat=1.-smoothstep(.0,.16,fract(bush.seed.z*7.9+.37))*(1.-upright);
  mat*=1.-upright;
  radii.y*=mix(mix(1.,1.55,upright),.55,mat);
  radii.xz*=mix(mix(1.,.62,upright),1.12,mat);
  float shell=length((l-vec3(0,radii.y*.25,0))/radii);
  float d=(shell-1.)*min(radii.y,radii.z*.9);
  if(d<.6){
    vec4 n=volumeNoise(bush.world,.0024,footprintAt(bush.world));
    d+=(.5-(n.g*.6+n.b*.4))*size*.5;
    // Pits between the sprays, where the canopy is open and shows the dark inside.
    d=max(d,(n.b-mix(.64,.5,upright))*size*.4);
  }
  return vec4(d,MAT_SHRUB,sat(1.-shell),bush.seed.z);
}

/** Shrub cover: feathered forest edges, hedgerows, tree-line krummholz, and upland moor scrub (never isolated lawn blobs). */
float shrubDensity(vec2 xz,float ground,float upness,float woods){
  float edge=sat(woods*3.4)*(1.-smoothstep(.42,.86,woods));
  float krummholz=smoothstep(treeLine-.14,treeLine-.04,ground)*(1.-smoothstep(treeLine+.06,treeLine+.18,ground));
  float level=smoothstep(.7,.85,upness);
  float dry=smoothstep(waterLevel+.003,waterLevel+.012,ground);
  float bare=1.-smoothstep(snowLine-.1,snowLine,ground);
  float thicket=smoothstep(.44,.68,detailNoise(xz,.075,.97,0.).b);
  float lowland=lowlandSuitability(ground,upness);
  float uplandScatter=smoothstep(.48,.82,detailNoise(xz,.32,.91,0.).g)*(1.-lowland);
  return sat(edge*.95*(.32+.68*thicket)+krummholz*uplandScatter*.9+uplandScatter*(.02+.55*thicket*thicket))*level*dry*bare*sat(forest*1.4);
}

/** Share of shrubs drawn as a tint of the ground rather than modelled, at a distance from the eye. */
float shrubsAsTint(float fromEye){return smoothstep(SHRUB_RANGE*.6,SHRUB_RANGE,fromEye);}

#ifndef FOLIAGE_VOLUME
`;var GE=`
vec4 nearestTree(vec3 p,Plot plot,vec4 best){
#else
/**
 * The modelled plants at a point. Solid: the nearest trunk, snag or shrub
 * (distance km, material, depth in its crown, tone). Foliage: a volume like
 * cloud (extinction per km summed over the crowns there, then the material,
 * exposure and tone of the densest; exposure is how open the needles there
 * are to light, low deep in a clump or near the trunk). CrownGap: distance
 * (km) to the nearest crown's soft rim, 0 inside it.
 */
struct PlantSample{vec4 solid;vec4 foliage;float crownGap;};

/** No plant nearer than gap (km). */
PlantSample noPlantSample(float gap){return PlantSample(vec4(gap,0,0,0),vec4(0),gap);}

/** Extinction (per km) of a crown's foliage: dense spruce needles, airy larch, leaves between. */
float foliageExtinction(float material){
  float perMetre=material==MAT_LARCH?FOLIAGE_EXTINCTION.y:material==MAT_LEAVES?FOLIAGE_EXTINCTION.z:FOLIAGE_EXTINCTION.x;
  return perMetre*1000.;
}
float foliageSpecies(float material){return material==MAT_LARCH?LARCH:material==MAT_LEAVES?BROADLEAF:SPRUCE;}

/**
 * Adds a crown (parts in metres, as conifer() gives them) to the sample. Its
 * rim fades over a pixel at least, so that a crown far away blurs instead of
 * flickering, as a cloud edge does.
 */
void addCrown(inout PlantSample plants,vec3 parts,float material,float tone,float rim){
  float trunk=parts.z*.001;
  if(trunk<plants.solid.x)plants.solid=vec4(trunk,MAT_BARK,0,tone);
  plants.crownGap=min(plants.crownGap,max(parts.x-rim,0.)*.001);
  float extinction=foliageExtinction(material);
  float density=extinction*smoothstep(rim,-rim,parts.x);
  if(density<=0.)return;
  plants.foliage.x+=density;
  // Light reaches into the foliage from its nearest surface, and less of it toward the trunk.
  float exposure=exp(-max(-parts.x,0.)*extinction*FOLIAGE_SELF_SHADE)*(1.-.6*parts.y);
  if(density*2.>=plants.foliage.x)plants.foliage.yzw=vec3(material,exposure,tone);
}

void addTrees(vec3 p,Plot plot,inout PlantSample plants){
#endif
  vec2 i=floor(p.xz/TREE_CELL);
#ifdef FOLIAGE_VOLUME
  float rim=max(FOLIAGE_RIM,footprintAt(p)*1000.);
#endif
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 cell=i+vec2(x,y);
    vec3 r=treeHash(cell);
    // plot.woods is the loosened forest cover ceiling and groveFactor <= 1, so r.z >= plot.woods guarantees presence == 0.
    if(r.z>=plot.woods)continue;
    vec2 trunk=trunkPosition(cell,r);
#ifndef FOLIAGE_VOLUME
    if(distance(p.xz,trunk)-crownReach(r,plot.ground)>=best.x)continue;
#else
    if(distance(p.xz,trunk)-crownReach(r,plot.ground)-rim*.001>=min(plants.solid.x,plants.crownGap))continue;
#endif
    vec3 traits=treeTraits(cell);
    vec3 foot=vec3(trunk.x,rootHeight(trunk),trunk.y);
    if(clearedForCamera(trunk,traits)||!drawnAsModel(foot,traits))continue;
    float presence=sat((forestDensity(trunk,foot.y,plot.normal.y)*groveFactor(trunk)-r.z)*6.);
    if(presence<=0.)continue;
    vec3 seed=hashCell(ivec3(ivec2(cell)+ivec2(1<<20),7),211u);
    Plant tree=Plant((p-foot)*1000.,treeHeight(r.x,presence,foot.y)*1000.,seed,p);
    tree.local.xz-=trunkSway(tree);
    float species=treeSpecies(r.y,foot.y);
#ifndef FOLIAGE_VOLUME
    vec4 hit;
    if(species==BROADLEAF)hit=broadleaf(tree);
    else if(deadSnag(species,traits))hit=snag(tree);
#else
    if(deadSnag(species,traits)){
      vec4 dead=snag(tree);
      dead.x*=.001;
      if(dead.x<plants.solid.x)plants.solid=dead;
      continue;
    }
    vec3 parts;
    if(species==BROADLEAF)parts=broadleaf(tree);
#endif
    else{
      // GLSL ES has no ?: for structs.
      ConiferForm form=spruceForm(tree);
      if(species==LARCH)form=larchForm(tree);
#ifndef FOLIAGE_VOLUME
      hit=conifer(tree,form,species==LARCH?MAT_LARCH:MAT_NEEDLES);
#else
      parts=conifer(tree,form);
#endif
    }
#ifndef FOLIAGE_VOLUME
    hit.x*=.001;
    if(hit.x<best.x)best=hit;
#else
    float material=species==BROADLEAF?MAT_LEAVES:species==LARCH?MAT_LARCH:MAT_NEEDLES;
    addCrown(plants,parts,material,seed.y,rim);
#endif
  }
#ifndef FOLIAGE_VOLUME
  return best;
#endif /* ! FOLIAGE_VOLUME */
}

vec4 nearestShrub(vec3 p,Plot plot,vec4 best){
  vec2 i=floor(p.xz/SHRUB_CELL);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 cell=i+vec2(x,y);
    vec3 r=hashCell(ivec3(ivec2(cell)+ivec2(1<<20),11),251u);
    vec2 centre=(cell+.15+.7*r.xy)*SHRUB_CELL;
    if(distance(p.xz,centre)-shrubSize(r.x)*SHRUB_SPAN>=best.x)continue;
    if(fract(r.z*31.7)<shrubsAsTint(distance(centre,eye.xz)))continue;
    float foot=rootHeight(centre);
    if(r.z>=shrubDensity(centre,foot,plot.normal.y,plot.cover))continue;
    vec3 seed=hashCell(ivec3(ivec2(cell)+ivec2(1<<20),13),263u);
    Plant bush=Plant((p-vec3(centre.x,foot,centre.y))*1000.,shrubSize(r.x)*1000.,seed,p);
    vec4 hit=shrub(bush);
    hit.x*=.001;
    if(hit.x<best.x)best=hit;
  }
  return best;
}

#ifndef FOLIAGE_VOLUME
/** Nearest modelled tree or shrub: distance (km), material, depth inside its crown (0 at the rim) and tone. */
vec4 vegetation(vec3 p,Plot plot){
#else
/** The modelled trees and shrubs at a point; above the crowns, only the clearance to them. */
PlantSample vegetation(vec3 p,Plot plot){
#endif
  float above=p.y-plot.ground;
  // Trees uphill stand higher than the ground under the point.
  float slope=length(plot.normal.xz)/plot.normal.y;
  float clearance=above-TALLEST_TREE-TALLEST_TREE*.4*slope-.002;
#ifndef FOLIAGE_VOLUME
  if(clearance>0.)return vec4(clearance,0,0,0);
  vec4 best=vec4(1e3,0,0,0);
#else
  if(clearance>0.)return noPlantSample(clearance);
  PlantSample plants=noPlantSample(1e3);
#endif
  float fromEye=distance(p,eye);
#ifndef FOLIAGE_VOLUME
  if(plot.woods>0.)best=nearestTree(p,plot,best);
  if(above<SHRUB_REACH&&fromEye<SHRUB_RANGE+SHRUB_CELL*2.&&(plot.woods>0.||lowlandSuitability(plot.ground,plot.normal.y)<.98))best=nearestShrub(p,plot,best);
  return best;
#else
  if(plot.woods>0.)addTrees(p,plot,plants);
  if(plants.foliage.x>0.){
    // Clumps of needles and leaves with sky between them; further out they blur to their mean.
    vec4 clumps=volumeNoise(p,FOLIAGE_CLUMP_KM,fromEye*pixelAngle);
    plants.foliage.x*=.55+.9*smoothstep(.3,.7,clumps.g);
    plants.foliage.z*=.5+clumps.b;
  }
  if(above<SHRUB_REACH&&fromEye<SHRUB_RANGE+SHRUB_CELL*2.&&(plot.woods>0.||lowlandSuitability(plot.ground,plot.normal.y)<.98))plants.solid=nearestShrub(p,plot,plants.solid);
  return plants;
#endif
}
`;var wE=`
/**
 * Distance (km) to upright cylinders that hold every modelled tree and shrub
 * near the point: a cheap lower bound of the distance to the plants. Sizes
 * use densities loosened to the point, so the cylinders are never too small.
 */
float plantBounds(vec3 p,Plot plot){
  float bound=1e3;
  float fromEye=distance(p,eye);
  if(plot.woods>0.){
    float slope=length(plot.normal.xz)/max(plot.normal.y,.2);
    float treeClearance=p.y-plot.ground-TALLEST_TREE*(1.08+.4*slope)-.003;
    if(treeClearance>0.){
      bound=min(bound,treeClearance);
    }else{
      vec2 i=floor(p.xz/TREE_CELL);
      for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
        vec2 cell=i+vec2(x,y);
        vec3 r=treeHash(cell);
        float presence=sat((plot.woods*GROVE_DENSITY.y-r.z)*6.);
        if(presence<=0.)continue;
        vec2 trunk=trunkPosition(cell,r);
        float radial=distance(p.xz,trunk);
        // A tree this far beyond the nearest bound so far cannot lower it.
        if((radial-MAX_BOUND_GIRTH)*.95>=bound)continue;
        vec3 traits=treeTraits(cell);
        vec3 foot=vec3(trunk.x,rootHeight(trunk),trunk.y);
        if(clearedForCamera(trunk,traits)||!drawnAsModel(foot,traits))continue;
        float height=treeHeight(r.x,presence,foot.y);
        float rise=p.y-foot.y;
        float species=treeSpecies(r.y,foot.y);
        // Conifers fit a cone, so rays skimming the spires stay outside their bounds.
        float girth=species==BROADLEAF?height*BROADLEAF_REACH+.0015:(height*(species==LARCH?.24:.21)+.0012)*sat(1.-rise/(height*1.06))+height*.07*sat(rise/height);
        bound=min(bound,max((radial-girth)*.95,rise-height*1.08-.001));
      }
    }
  }
  // Shrubs stand within SHRUB_REACH of the ground; skip completely on open flat farmland where shrubDensity is zero.
  if(fromEye<SHRUB_RANGE+SHRUB_CELL*2.&&p.y-plot.ground-SHRUB_REACH-.002<bound&&(plot.woods>0.||lowlandSuitability(plot.ground,plot.normal.y)<.98)){
    // The density is looked up once, and only for a cell near enough to matter.
    float density=-1.;
    vec2 i=floor(p.xz/SHRUB_CELL);
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
      vec2 cell=i+vec2(x,y);
      vec3 r=hashCell(ivec3(ivec2(cell)+ivec2(1<<20),11),251u);
      vec2 centre=(cell+.15+.7*r.xy)*SHRUB_CELL;
      float size=shrubSize(r.x);
      float sideways=distance(p.xz,centre)-size*SHRUB_SPAN;
      if(sideways>=bound)continue;
      if(density<0.)density=shrubDensity(p.xz,plot.ground,plot.normal.y,plot.cover)+.15;
      if(r.z>=density)continue;
      bound=min(bound,max(sideways,p.y-rootHeight(centre)-size*1.4));
    }
  }
  return bound;
}

/** Plants closer than this (km) to their bounds are measured exactly. */
const float PLANT_BOUND_MARGIN=.0005;
const int HIT_BISECTIONS=6;

/** A margin (km) wider than any bound: the plants are always measured exactly. */
const float ALWAYS_EXACT=1e3;

/** Whether a point at distance t (km) from the eye can show modelled plants. */
bool amongPlantModels(float t){return t<=TREE_MODEL_RANGE.y+TREE_CELL*3.;}

#ifndef FOLIAGE_VOLUME
/**
 * Gaps (km) from a point: above the ground with its relief and far crowns
 * (soil), to the nearest modelled plant (plant: distance, material, depth in
 * its crown, tone; exact within exactWithin of the plant bounds, else 1e3)
 * and to those bounds (bound).
 */
struct SceneGaps{float soil;vec4 plant;float bound;};
#else
struct SceneGaps{float soil;PlantSample plants;float bound;};
#endif

SceneGaps sceneGaps(vec3 p,float t,float exactWithin){
  float ground=groundHeight(p.xz,t);
#ifndef FOLIAGE_VOLUME
  SceneGaps gaps=SceneGaps(p.y-ground,vec4(1e3,0,0,0),1e3);
#else
  SceneGaps gaps=SceneGaps(p.y-ground,noPlantSample(1e3),1e3);
#endif
  if(detailFade(t)<=0.)return gaps;
  vec3 normal=bakedNormal(surfaceAt(p.xz));
  bool nearModels=amongPlantModels(t);
  float mWoods=nearModels?modelledWoods(p,ground,normal.y):0.;
  bool needCanopy=canopyFade(t)>0.;
  float cover=(!needCanopy||(nearModels&&mWoods<=0.))?0.:forestDensity(p.xz,ground,normal.y);
  Plot plot=Plot(ground,normal,mWoods,cover);
  float canopyCover=(exactWithin<1.&&gaps.soil>.044)?0.:plot.cover;
  gaps.soil-=detailHeight(p.xz,ground,plot.normal,canopyCover,t);
  if(!nearModels)return gaps;
  gaps.bound=plantBounds(p,plot);
#ifndef FOLIAGE_VOLUME
  if(gaps.bound<=exactWithin)gaps.plant=vegetation(p,plot);
#else
  if(gaps.bound<=exactWithin)gaps.plants=vegetation(p,plot);
#endif
  return gaps;
}

/**
 * Whether a solid plant gap measures a real plant (it has a material). Above
 * the crowns, vegetation() returns only the clearance to the tallest tree: a
 * lower bound for stepping, never a surface to hit or to cast shade.
 */
#ifndef FOLIAGE_VOLUME
bool isPlantSurface(vec4 plant){return plant.y>0.;}
#else
bool isPlantSurface(vec4 solid){return solid.y>0.;}
#endif

/** Gap (km) to a plant surface that a ray can hit; 1e3 where only a bound is known. */
#ifndef FOLIAGE_VOLUME
float plantSurface(SceneGaps gaps){return isPlantSurface(gaps.plant)?gaps.plant.x:1e3;}
#else
float plantSurface(SceneGaps gaps){return isPlantSurface(gaps.plants.solid)?gaps.plants.solid.x:1e3;}
`;var UE=`
// ---------------------------------------------------------------- foliage seen
/**
 * Light from the foliage a ray passes through, premultiplied by its opacity:
 * albedo to be lit by the sun (reflects) and from behind (glows), albedo open
 * to the sky (skyLit), the share of the view behind that shows through, and
 * the opacity-weighted distance (km) of the foliage.
 */
struct FoliageView{vec3 reflects;vec3 glows;vec3 skyLit;float transmittance;float distanceSum;};

FoliageView clearView(){return FoliageView(vec3(0),vec3(0),vec3(0),1.,0.);}
bool foliageSeen(FoliageView view){return view.transmittance<1.;}
float foliageDistance(FoliageView view){return view.distanceSum/max(1.-view.transmittance,1e-6);}

/** Adds the foliage met over a step of ds (km) at distance t. Where it is less exposed, sky and sun reach less of it. */
void addFoliage(inout FoliageView view,vec4 foliage,float t,float ds,vec2 xz){
  float alpha=1.-exp(-foliage.x*ds);
  if(alpha<=0.)return;
  float weight=view.transmittance*alpha;
  float exposure=foliage.z;
  // A crown is lit from one side by a sun that is warm and a sky that is grey; a surface turns that into green by its
  // normal, a volume has none, so the leaves' own colour is pushed toward green here (needles and larch less).
  vec3 leafy=foliage.y==MAT_LEAVES?vec3(.92,1.3,.6):vec3(.95,1.15,.75);
  vec3 albedo=crownColour(foliageSpecies(foliage.y),foliage.w,smoothstep(.45,1.,exposure))*leafy*standTint(xz)*weight;
  float through=foliage.y==MAT_NEEDLES?.15:.6;
  view.reflects+=albedo*exposure;
  view.glows+=albedo*through*exposure;
  view.skyLit+=albedo*(.3+.7*exposure);
  view.distanceSum+=weight*t;
  view.transmittance*=1.-alpha;
}

/** Once almost nothing shows through, the foliage is taken as opaque, so the ray can stop. */
bool hideBehindFoliage(inout FoliageView view){
  if(view.transmittance>=FOLIAGE_HIDDEN)return false;
  float scale=1./(1.-view.transmittance);
  view.reflects*=scale;
  view.glows*=scale;
  view.skyLit*=scale;
  view.distanceSum*=scale;
  view.transmittance=0.;
  return true;
}

/** Step (km) through a crown: about a pixel, at random lengths so the samples average out. */
float foliageStep(float t,int i){return max(FOLIAGE_STEP,t*pixelAngle*2.5)*(.5+fract(lightJitter+float(i)*.618));}
#endif
`;var OE=`
// ---------------------------------------------------------------- plant probes
/**
 * The modelled plants a camera ray met, for shading: whether it ends on a
 * plant surface, that plant, its normal and the sun light left after the
 * plants. While probing, shade is the darkest soft-shadow ratio of solid
 * plants so far, and sunReach how far (km) toward the sun the shadow march has
 * got. With volume crowns, also the foliage in front (view), the optical depth
 * of foliage the shadow march crossed (sunDepth) and where it started (sunFrom).
 */
#ifndef FOLIAGE_VOLUME
struct PlantProbe{bool struck;vec4 hit;vec3 normal;float shade;float sunReach;};
#else
struct PlantProbe{bool struck;vec4 hit;vec3 normal;FoliageView view;float shade;float sunDepth;vec3 sunFrom;float sunReach;};
#endif

const int NORMAL_TAPS=4;
/** Probe steps after a hit: the hit itself, the normal taps, then the shadow march. */
#ifndef FOLIAGE_VOLUME
const int PLANT_PROBES=1+NORMAL_TAPS+MODEL_SHADOW_STEPS;
#else
const int FIRST_SHADOW_STEP=1+NORMAL_TAPS;
const int PLANT_PROBES=FIRST_SHADOW_STEP+MODEL_SHADOW_STEPS;
#endif

#ifndef FOLIAGE_VOLUME
PlantProbe noPlants(){return PlantProbe(false,vec4(1e3,0,0,0),vec3(0),1.,.0006);}
#else
PlantProbe noPlants(){return PlantProbe(false,vec4(1e3,0,0,0),vec3(0),clearView(),1.,0.,vec3(0),.0006);}

/**
 * First probe step for a ray that ended at hi (km; negative without a hit).
 * The one shadow march starts from the foliage when that hides most of the
 * view behind it, else from the hit.
 */
int beginProbe(inout PlantProbe plants,vec3 ro,vec3 rd,float hi){
  bool fromFoliage=hi<0.||plants.view.transmittance<=.5;
  plants.sunFrom=ro+rd*(fromFoliage?foliageDistance(plants.view):hi);
  return hi<0.?FIRST_SHADOW_STEP:0;
}
#endif

/** Plants nearer than this (km) to the shadow march darken it, so within it they are measured exactly. */
float shadowExactWithin(PlantProbe probe){return max(PLANT_BOUND_MARGIN,probe.sunReach/MODEL_SHADOW_SHARPNESS);}

bool isNormalTap(int step){return step>=1&&step<=NORMAL_TAPS;}
bool isShadowStep(int step){return step>NORMAL_TAPS;}
/** Corners of a tetrahedron, for central differences in four taps. */
vec3 tetraCorner(int i){return vec3((i+3)>>1&1,i>>1&1,i&1)*2.-1.;}

/**
 * Where a probe step samples: the hit, a normal tap around it, or a point of
 * the shadow march, which starts a little way out so a surface facing the sun
 * does not shade itself.
 */
vec3 probePoint(PlantProbe probe,int step,vec3 hit){
  if(isNormalTap(step))return hit+tetraCorner(step-1)*max(.00004,footprintAt(hit)*.5);
#ifndef FOLIAGE_VOLUME
  if(isShadowStep(step))return hit+sunDir*probe.sunReach;
#else
  if(isShadowStep(step))return probe.sunFrom+sunDir*probe.sunReach;
#endif
  return hit;
}

/** Adds the gaps measured at a probe step; false once the shadow march is done. */
bool addProbeSample(inout PlantProbe probe,int step,SceneGaps gaps){
#ifdef FOLIAGE_VOLUME
  vec4 solid=gaps.plants.solid;
#endif
  if(step==0){
#ifndef FOLIAGE_VOLUME
    probe.hit=gaps.plant;
#else
    probe.hit=solid;
#endif
    probe.struck=plantSurface(gaps)<gaps.soil;
  }else if(isNormalTap(step)){
#ifndef FOLIAGE_VOLUME
    probe.normal+=tetraCorner(step-1)*gaps.plant.x;
#else
    probe.normal+=tetraCorner(step-1)*solid.x;
#endif
  }else{
    // Only a measured plant (a material) darkens. A bound is just a lower limit, and its cones
    // also stand where the density leaves no tree: their shade would be of trees that are not there.
#ifndef FOLIAGE_VOLUME
    bool measured=isPlantSurface(gaps.plant);
    if(measured)probe.shade=min(probe.shade,MODEL_SHADOW_SHARPNESS*gaps.plant.x/probe.sunReach);
    if(probe.shade<.01||probe.sunReach>MODEL_SHADOW_REACH)return false;
    probe.sunReach+=clamp(measured?gaps.plant.x:gaps.bound,.0003,.005);
#else
    bool measured=isPlantSurface(solid);
    if(measured)probe.shade=min(probe.shade,MODEL_SHADOW_SHARPNESS*solid.x/probe.sunReach);
    float crown=gaps.plants.crownGap>0.?gaps.plants.crownGap:FOLIAGE_SUN_STEP;
    float stride=clamp(min(measured?solid.x:gaps.bound,crown),.0003,.005);
    probe.sunDepth+=gaps.plants.foliage.x*stride;
    if(probe.shade<.01||probe.sunDepth>FOLIAGE_OPAQUE||probe.sunReach>MODEL_SHADOW_REACH)return false;
    probe.sunReach+=stride;
#endif
  }
  return true;
}

#ifdef FOLIAGE_VOLUME
/** Sun light let through by foliage of this optical depth; light scattered on among the needles lifts the deep shade. */
float foliageTransmit(float depth){return exp(-depth)*.75+exp(-depth*.25)*.25;}

#endif
void finishProbe(inout PlantProbe probe){
  // Equal taps cancel out; normalize(0) is NaN, which prints as a white speck.
  if(probe.struck)probe.normal=dot(probe.normal,probe.normal)>0.?normalize(probe.normal):vec3(0,1,0);
#ifndef FOLIAGE_VOLUME
  probe.shade=sunDir.y>0.?smoothstep(0.,1.,sat(probe.shade)):1.;
#else
  probe.shade=sunDir.y>0.?smoothstep(0.,1.,sat(probe.shade))*foliageTransmit(probe.sunDepth):1.;
#endif
}
`;var zE=`
// ---------------------------------------------------------------- march
/**
 * Distance to the terrain along a ray, or -1. A detailed march includes the
 * relief and plants, and near hits probe the plants for shading (plants).
 * Volume crowns are gathered as the ray passes them (plants.view), and the
 * ray stops where they hide the rest. D3D inlines every call, so the scene is
 * sampled at one place only: the same loop marches, bisects a bracketed hit,
 * then probes the plants.
 */
float traceTerrain(vec3 ro,vec3 rd,float tMax,int maxSteps,bool detailed,out PlantProbe plants){
  plants=noPlants();
  float top=maxHeight+TREE_HEIGHT*1.6+.01;
  float t=0.;
  if(ro.y>top){
    if(rd.y>=0.)return -1.;
    t=(top-ro.y)/rd.y;
  }
  if(rd.y>0.)tMax=min(tMax,(top-ro.y)/rd.y);
  float previous=t;
  float lastGap=1e9;
  float lo=0.,hi=0.;
  int bisections=0;
  // Probe step after the hit at hi; -1 while marching.
  int probe=-1;
  for(int i=0;i<720+HIT_BISECTIONS+PLANT_PROBES;i++){
    bool probing=probe>=0;
    if(!probing&&bisections==0){
#ifndef FOLIAGE_VOLUME
      if(t>tMax)return -1.;
      // Out of steps: only accept a hit when actually grazing terrain, never in open air (e.g. upward water reflections).
      if(i>=maxSteps){
        if(lastGap>.004*t+.004)return -1.;
        if(!detailed||!amongPlantModels(t))return t;
        hi=t;probe=0;probing=true;
#else
      if(t>tMax){
        // Past the end with foliage seen: only its shade is left to find.
        if(!foliageSeen(plants.view))return -1.;
        hi=-1.;probe=beginProbe(plants,ro,rd,hi);probing=true;
      }else if(i>=maxSteps){
        if(lastGap>.004*t+.004){
          if(!foliageSeen(plants.view))return -1.;
          hi=-1.;probe=beginProbe(plants,ro,rd,hi);probing=true;
        }else if(!detailed||!amongPlantModels(t)&&!foliageSeen(plants.view)){
          return t;
        }else{
          hi=t;probe=beginProbe(plants,ro,rd,hi);probing=true;
        }
#endif
      }
    }
    if(probing){
      if(probe>=PLANT_PROBES||(isShadowStep(probe)&&sunDir.y<=0.))break;
      if(isNormalTap(probe)&&!plants.struck){probe++;continue;}
    }
    float s=bisections>0?.5*(lo+hi):probing?hi:t;
    vec3 p=probing?probePoint(plants,probe,ro+rd*hi):ro+rd*s;
    // Lift from the curved (0, -EARTH_RADIUS, 0) sphere back to ASL so terrain, plants, water, and globe share one surface.
    vec3 pFlat=vec3(p.x,p.y+earthDrop(length(p.xz)),p.z);
#ifndef FOLIAGE_VOLUME
    SceneGaps gaps=SceneGaps(pFlat.y-baseHeight(pFlat.xz),vec4(1e3,0,0,0),1e3);
#else
    SceneGaps gaps=SceneGaps(pFlat.y-baseHeight(pFlat.xz),noPlantSample(1e3),1e3);
#endif
    if(detailed){
      // The hit and its normal taps measure the plants exactly, as their surface
      // must be continuous; the march and the shadow trust the bounds when far.
      bool shadowStep=probing&&isShadowStep(probe);
      float exactWithin=!probing?PLANT_BOUND_MARGIN:shadowStep?shadowExactWithin(plants):ALWAYS_EXACT;
      gaps=sceneGaps(pFlat,shadowStep?0.:s,exactWithin);
    }
    if(probing){
      if(!addProbeSample(plants,probe,gaps))break;
      probe++;
      continue;
    }
    float gap=min(gaps.soil,plantSurface(gaps));
    if(bisections>0){
      if(gap<0.)hi=s;else lo=s;
      if(--bisections>0)continue;
#ifndef FOLIAGE_VOLUME
      if(!detailed||!amongPlantModels(hi))return hi;
      probe=0;
#else
      if(!detailed||!amongPlantModels(hi)&&!foliageSeen(plants.view))return hi;
      probe=beginProbe(plants,ro,rd,hi);
#endif
      continue;
    }
    if(gap<.00022*t+.00003){
      lo=previous;hi=t;bisections=HIT_BISECTIONS;
      continue;
    }
    // Beyond CANOPY_RANGE.y, if terrain clearance is steady (flat plain/valley, not a rising cliff), step faster safely.
    float soilRate=(t>CANOPY_RANGE.y&&gaps.soil>.012&&gaps.soil>=lastGap*.86)?.74:.42;
    previous=t;
    lastGap=gap;
    // The heightfield and the plant bounds allow long strides; inside the bounds,
#ifndef FOLIAGE_VOLUME
    // plants are true distances, crossed in safe steps down to a pixel.
#else
    // solid plants are true distances, crossed in safe steps down to a pixel,
    // and crowns are crossed in pixel steps that gather their foliage.
#endif
    float stride=.0004+t*.0016;
#ifndef FOLIAGE_VOLUME
    float near=gaps.bound>PLANT_BOUND_MARGIN?max(gaps.bound*.9,stride):max(gaps.plant.x*.7,.00003+t*pixelAngle);
    t+=min(max(gaps.soil*soilRate,stride),near);
#else
    PlantSample near=gaps.plants;
    float pixel=.00003+t*pixelAngle;
    float crown=near.crownGap>0.?max(near.crownGap*.7,pixel):foliageStep(t,i);
    float reach=gaps.bound>PLANT_BOUND_MARGIN?max(gaps.bound*.9,stride):min(max(near.solid.x*.7,pixel),crown);
    float ds=min(max(gaps.soil*soilRate,stride),reach);
    addFoliage(plants.view,near.foliage,t,ds,(ro+rd*t).xz);
    if(hideBehindFoliage(plants.view)){
      hi=-1.;probe=beginProbe(plants,ro,rd,hi);
      continue;
    }
    t+=ds;
#endif
  }
  if(probe<0)return t<tMax&&lastGap<=.004*t+.004?t:-1.;
  finishProbe(plants);
  return hi;
}

vec3 terrainNormal(vec2 xz,float t,vec3 nBase,float ground){
  if(detailFade(t)<=0.)return nBase;
  // Differences at the pixel footprint, but no finer than the smallest relief.
  float e=max(.00003,t*pixelAngle);
  bool hasCanopy=canopyFade(t)>0.;
  float d0=detailHeight(xz,ground,nBase,hasCanopy?forestDensity(xz,ground,nBase.y):0.,t);
  float dx=detailHeight(xz+vec2(e,0),ground,nBase,hasCanopy?forestDensity(xz+vec2(e,0),ground,nBase.y):0.,t);
  float dz=detailHeight(xz+vec2(0,e),ground,nBase,hasCanopy?forestDensity(xz+vec2(0,e),ground,nBase.y):0.,t);
  vec3 g=nBase/nBase.y;
  return normalize(vec3(g.x-(dx-d0)/e,1.,g.z-(dz-d0)/e));
}
`;var KE=`
// ---------------------------------------------------------------- weather
const vec3 EARTH_CENTER=vec3(0.,-EARTH_RADIUS,0.);

/** Cancellation-free ray-sphere intersection, accurate at R = 6371 km even near ground level. */
vec2 sphereHit(vec3 ro,vec3 rd,vec3 center,float radius){
  vec3 oc=ro-center;
  float b=dot(oc,rd);
  vec3 closest=oc-rd*b;
  float dist=length(closest);
  if(dist>=radius)return vec2(1e9,-1e9);
  float s=sqrt(max((radius-dist)*(radius+dist),0.));
  return vec2(-b-s,-b+s);
}

vec3 localDirToEcef(vec3 uLocal){
  return uLocal.x*earthEast+uLocal.y*earthUp+uLocal.z*earthNorth;
}

vec2 ecefToEarthUv(vec3 ecef){
  float lat=asin(clamp(ecef.y,-1.,1.));
  float lon=atan(ecef.z,ecef.x);
  return vec2(lon/TAU+.5,.5-lat/PI);
}

/** Continuous, pole-safe orthonormal tangent basis on the unit sphere (no discontinuity near poles). */
void sphereTangents(vec3 n,out vec3 t1,out vec3 t2){
  float s=n.z>=0.?1.:-1.;
  float a=-1./(s+n.z);
  float b=n.x*n.y*a;
  t1=vec3(1.+s*n.x*n.x*a,s*b,-s*n.x);
  t2=vec3(b,s+n.y*n.y*a,-n.y);
}

/** Cancellation-free spherical altitude (km ASL) for any local-space point p, from ground to deep orbit. */
float pointAltitudeKm(vec3 p){
  float r=length(p-EARTH_CENTER);
  return (dot(p,p)+2.*EARTH_RADIUS*p.y)/(r+EARTH_RADIUS);
}

vec3 pointEcef(vec3 p){
  return localDirToEcef(normalize(p-EARTH_CENTER));
}

/** 3D spherical fractal noise in ECEF space (seamless across poles and antimeridian). */
float sphereNoise(vec3 ecef,float freq){
  vec3 p=ecef*freq;
  float n1=textureLod(noiseTex,p,0.).r;
  float n2=textureLod(noiseTex,p*2.3+vec3(.31,.17,.53),0.).g;
  return n1*.65+n2*.35;
}

float globeLonDelta(float lon,float center){
  return mod(lon-center+540.,360.)-180.;
}

float globeLatBand(float lat,float lo,float hi,float f){
  return smoothstep(lo-f,lo+f,lat)*(1.-smoothstep(hi-f,hi+f,lat));
}

float globeGeoRegion(float lat,float lon,float minLat,float maxLat,float minLon,float maxLon,float f){
  float cLon=.5*(minLon+maxLon);
  float hLon=.5*(maxLon-minLon);
  float lonMask=1.-smoothstep(hLon-f,hLon+f,abs(globeLonDelta(lon,cLon)));
  return globeLatBand(lat,minLat,maxLat,f)*lonMask;
}

/** Unified climate aridity matching src/engine/earthBiome.ts (dateline-safe, altitude-aware, riparian-aware). */
float globeAridity(vec3 ecef,float latDeg,float lonDeg,float elevKm,float inlandWater){
  float namib=globeGeoRegion(latDeg,lonDeg,-30.,-16.,11.,25.,3.5);
  float swUs=globeGeoRegion(latDeg,lonDeg,26.,40.5,-119.,-104.,3.5);
  float sahara=globeGeoRegion(latDeg,lonDeg,14.,33.,-18.,60.,4.5);
  float cAsia=globeGeoRegion(latDeg,lonDeg,36.,46.,54.,106.,4.);
  float outback=globeGeoRegion(latDeg,lonDeg,-31.,-18.,114.,144.,4.);
  float atacama=globeGeoRegion(latDeg,lonDeg,-29.,-15.,-73.,-66.,2.5);
  float regionalDry=max(max(namib,swUs),max(max(sahara,cAsia),max(outback,atacama)));
  float riverSig=smoothstep(.18,.55,inlandWater)*(1.-smoothstep(.76,.92,inlandWater));
  float riparian=riverSig*(1.-smoothstep(.15,.8,max(elevKm,0.)));
  float dryNoise=.84+.32*sphereNoise(ecef,3.2);
  float baseArid=sat(regionalDry*dryNoise*(1.-smoothstep(3.2,5.2,elevKm))*(1.-riparian*.72));
  return baseArid*(1.-max(0.,greenerySetting-1.)*.65);
}

/** Rotate an ECEF unit vector around the Earth's polar axis (+Y) by angle radians. */
vec3 spinY(vec3 v,float angle){
  float c=cos(angle),s=sin(angle);
  return vec3(v.x*c-v.z*s,v.y,v.x*s+v.z*c);
}

/** Remaps noiseTex.g (worleyFbm centered near 0.48) cleanly into a balanced 0..1 field. */
float normWorley(float g){return sat((g-.22)/.50);}

/**
 * C-infinity analytic Rossby wave pressure potential (-1..+1) and its exact tangent gradient on the unit sphere.
 * Zero texture taps and zero trilinear derivative discontinuities; negative values are cyclonic lows, positive are highs.
 */
float rossbyPressure(vec3 ecef,out vec3 gradTan){
  vec3 k1=vec3(2.8,3.2,2.2),k2=vec3(-3.6,2.5,4.1),k3=vec3(5.2,-4.0,2.7),k4=vec3(-2.3,-5.6,-4.4);
  vec3 ph=cloudSeed*TAU;
  float a1=dot(ecef,k1)+ph.x;
  float a2=dot(ecef,k2)+ph.y+1.3;
  float a3=dot(ecef,k3)+ph.z+2.7;
  float a4=dot(ecef,k4)+ph.x*1.7+.9;
  float p=.38*sin(a1)+.28*sin(a2)+.20*sin(a3)+.14*sin(a4);
  vec3 g=.38*cos(a1)*k1+.28*cos(a2)*k2+.20*cos(a3)*k3+.14*cos(a4)*k4;
  gradTan=g-ecef*dot(g,ecef);
  return p;
}

/**
 * Planetary weather envelope used smoothly above 24 km altitude (high flight -> orbital globe view).
 * Near ground (orbitMix == 0) it returns neutral 1.0 cover multiplier and zero swirl so the 10 editable
 * cloud layers behave with exact predictability and zero redundant DEM lookups.
 */
struct OrbitalWeather{
  float coverMod;
  vec3 swirlOffset;
};

OrbitalWeather sampleOrbitalWeather(vec3 ecef){
  OrbitalWeather ow;
  ow.coverMod=1.;
  ow.swirlOffset=vec3(0);
  float orbitMix=smoothstep(24.,120.,cameraAltitudeKm);
  if(orbitMix<=.005)return ow;

  float sinLat=clamp(ecef.y,-1.,1.);
  float latRad=asin(sinLat);
  float latDeg=latRad*(180./PI);
  float absLat=abs(latDeg);
  float lonRad=atan(ecef.z,ecef.x);
  float lonDeg=lonRad*(180./PI);
  vec2 demUv=vec2(lonRad/TAU+.5,.5-latRad/PI);
  vec2 demHere=textureLod(earthDemTex,demUv,0.).rg;
  float isSea=1.-smoothstep(-.02,.05,demHere.x);

  float itcz=exp(-pow((latDeg-3.5*sin(lonRad*2.+.4))/8.5,2.));
  float stormTrack=exp(-pow((absLat-50.)/16.,2.));
  float coriolis=sign(sinLat)*smoothstep(3.,20.,absLat);

  float subtropDry=exp(-pow((absLat-26.)/9.0,2.));
  float arid=globeAridity(ecef,latDeg,lonDeg,demHere.x,demHere.y)*(1.-isSea);

  float zonalSpeed=mix(-.45,1.,smoothstep(18.,38.,absLat));
  vec3 drifted=spinY(ecef,-cloudTime*.000018*zonalSpeed);
  vec3 gradP;
  float pWave=rossbyPressure(drifted,gradP);
  float gradMag=length(gradP);
  vec3 geoFlow=coriolis*cross(gradP,drifted);
  float cyclonic=smoothstep(.25,-.55,pWave)*(.35+.65*stormTrack);
  float swirlAmp=(.042+.078*stormTrack)*(1.-.55*itcz);
  vec3 macroSwirl=-geoFlow*swirlAmp-gradP*(.016*cyclonic);
  vec3 qEcef=normalize(drifted+macroSwirl);

  float sysA=normWorley(textureLod(noiseTex,qEcef*2.4+cloudSeed*.23,0.).g);
  float sysB=normWorley(textureLod(noiseTex,CLOUD_ROT3*(qEcef*6.4+vec3(.41,.17,.63))+cloudSeed*.37,0.).g);
  float frontRibbon=smoothstep(1.0,2.5,gradMag)*smoothstep(.18,.72,sysA*.6+sysB*.4)*(.48+.52*stormTrack);
  float lowPress=smoothstep(.35,-.52,pWave)*smoothstep(.20,.74,sysA*.62+sysB*.38);
  float cycloneBands=sat(lowPress*.85+frontRibbon*.95);
  float itczBands=itcz*smoothstep(.22,.72,sysA*.5+sysB*.5)*.95;
  float drySuppress=(1.-.78*subtropDry)*(1.-.88*arid);
  float planetField=sat(max(itczBands,cycloneBands*(.56+.44*stormTrack)*drySuppress));

  ow.coverMod=mix(1.,planetField*1.45,orbitMix);
  ow.swirlOffset=macroSwirl*orbitMix*.85;
  return ow;
}
`;var jE=`
// ---------------------------------------------------------------- sky
vec3 localDirToCelestial(vec3 rd){
  return normalize(rd.x*celestialEast+rd.y*celestialUp+rd.z*celestialNorth);
}

/** Fallback procedural star field locked to celestial direction, used only while the NASA map loads or if loading fails. */
vec3 fallbackStars(vec3 cDir,float coneAngle){
  vec3 g=cDir*260.;
  vec3 h=hashCell(ivec3(floor(g))+ivec3(1<<16),97u);
  vec3 d=fract(g)-(.25+.5*h.zxy);
  float width=max(.08,coneAngle*260.*.55);
  float core=exp(-dot(d,d)/(width*width));
  vec3 tint=mix(vec3(1.,.86,.72),vec3(.78,.88,1.),h.z);
  return tint*step(.978,h.x)*core*pow(h.y,4.)*4.5;
}

/**
 * Samples the NASA Deep Star Maps 2020 cube map in ICRF / J2000 celestial coordinates with
 * footprint-matched linear mipmaps so stars stay locked to the sky without swimming or shimmering.
 */
vec3 sampleStarMap(vec3 rd,float coneAngle){
  vec3 cDir=localDirToCelestial(rd);
  if(starMapFaceSize<=0.)return fallbackStars(cDir,coneAngle);
  float faceAxis=max(abs(cDir.x),max(abs(cDir.y),abs(cDir.z)));
  float texelAngle=(2./starMapFaceSize)*faceAxis;
  float lodBias=quality==0?0.:.25;
  float lod=max(0.,log2(max(coneAngle/texelAngle,1e-4))-lodBias);
  vec3 sampleRgb=textureLod(starMapTex,cDir,lod).rgb;
  if(starMapEncoded>.5){
    vec3 linearRgb=max(sampleRgb*sampleRgb*sampleRgb-vec3(.00016),vec3(0));
    float luma=dot(linearRgb,vec3(.2126,.7152,.0722));
    float boost=1.+3.2*pow(max(luma-.04,0.),.75);
    return linearRgb*boost;
  }
  return sampleRgb;
}

/**
 * Atmospheric night sky star layer: fades stars and Milky Way with twilight, moonlight glare,
 * horizon airmass and haze extinction, while clouds, fog and terrain occlude them downstream.
 */
vec3 starField(vec3 rd,float mu,vec3 skyBg,float coneAngle){
  vec3 raw=sampleStarMap(rd,coneAngle);
  float horizonFade=smoothstep(0.,.055,rd.y);
  float airmass=1./(max(rd.y,0.)+.085);
  vec3 extinction=exp(-vec3(.12,.17,.28)*max(haze,.15)*max(airmass-1.,0.))*horizonFade;
  float bgLuma=dot(skyBg,vec3(.2126,.7152,.0722));
  float a=max(0.,1.-mu);
  float moonGlare=halo*(.35*exp(-8.*a)+.85*exp(-55.*a));
  float wash=bgLuma+moonGlare*.08;
  float starVis=stars*exp(-wash*8.);
  float milkyVis=smoothstep(.35,.95,stars)*exp(-wash*32.);
  vec3 diffuse=min(raw,vec3(.05));
  vec3 bright=max(raw-diffuse,vec3(0));
  return (diffuse*milkyVis+bright*starVis)*extinction*2.2;
}

/** Smooth sun color transition from atmospheric lighting preset to clean orbital sunlight while preserving night/dusk moods. */
vec3 orbitalSunColor(){
  float spaceBlend=smoothstep(18.,95.,cameraAltitudeKm);
  float sunLuma=dot(sunColor,vec3(.2126,.7152,.0722));
  vec3 spaceWhite=vec3(3.1,2.95,2.75)*clamp(sunLuma/2.1,.18,1.15);
  return mix(sunColor,spaceWhite,spaceBlend);
}

/**
 * Direct sunlight reaching a cloud at altitudeKm and local solar elevation sunElev:
 * lower air reddens and dims a low sun more than high air, and once the sun dips below the horizon
 * Earth's curved shadow rises from the ground upward while high clouds stay lit.
 */
vec3 cloudSunAtElev(float altitudeKm,float sunElev){
  float low=1.-smoothstep(.04,.26,sunElev);
  float dip=sunElev<0.?.5*EARTH_RADIUS*sunElev*sunElev:0.;
  float earthShadow=smoothstep(-CLOUD_EARTH_SHADOW_SOFT_KM,CLOUD_EARTH_SHADOW_SOFT_KM,altitudeKm-dip);
  float dAlt=clamp((altitudeKm-2.)*.22,-.35,1.);
  vec3 tint=mix(vec3(1),max(vec3(.45),vec3(1.+.10*dAlt,1.+.22*dAlt,1.+.34*dAlt)),low*.65);
  float termWarm=exp(-pow((sunElev-.01)/.13,2.))*.5*smoothstep(12.,60.,cameraAltitudeKm);
  vec3 base=mix(orbitalSunColor(),orbitalSunColor()*vec3(1.22,.56,.26),termWarm);
  return base*tint*earthShadow;
}

vec3 cloudSunAt(float altitudeKm){
  return cloudSunAtElev(altitudeKm,sunDir.y);
}

/** Pure clear-sky Rayleigh/Mie gradient, stars and solar disc. Multi-layer clouds composite cleanly in clouds.ts. */
vec3 skyRadiance(vec3 rd,float mu,float coneAngle,out vec3 air){
  float y=rd.y+.035;
  float fall=sqrt(.0009+y*y);
  vec3 high=mix(zenith,horizon,exp(-9.1*fall));
  vec3 low=mix(below,horizon,exp(-6.5*fall));
  vec3 color=mix(low,high,smoothstep(-.09,.06,y));
  float a=max(0.,1.-mu);
  float sunClear=1.-cloudSunDiffusion*.86;
  vec3 glow=sunColor*halo*sunClear;
  color+=glow*(.028*exp(-4.9*a)+.152*exp(-30.*a));
  air=color;
  if(stars>0.&&rd.y>0.)color+=starField(rd,mu,color,coneAngle);
  float disk=smoothstep(.99996,.999985,mu);
  vec3 sun=glow*(.34*exp(-170.*a)+1.5*exp(-1470.*a)+7.*exp(-14500.*a))+sunColor*40.*disk*sunClear;
  return color+sun;
}

/** Air mass along the ray (km at ground density) for a density that falls off with height. */
float airPath(vec3 ro,vec3 rd,float t,float falloff){
  // Clamp the endpoint height to sea level (with Earth curvature) so downward rays from high altitude never explode underground.
  float endY=max(pointAltitudeKm(ro+rd*t),0.);
  float startY=max(pointAltitudeKm(ro),0.);
  float dy=(endY-startY)/max(t,1e-4);
  float k=dy*falloff;
  float path=abs(k)>1e-4?(1.-exp(-t*k))/k:t;
  return exp(-startY*falloff)*path;
}

/** Transmittance and in-scattered light of the air between the eye and a point. */
struct AirLayer{vec3 transmit;vec3 glow;};

// Samples along a view ray that test whether the air there is in the sun or in a mountain's shadow.
const int AIR_STEPS=6;
// Forward scatter of the sun in haze: a bright sun low behind a ridge must lift the air, not drown the ridge in a blob.
const float SUN_HAZE_GLOW=.016;

/** How much of the sun's disc is above the horizon: 0 once it has set, 1 when it is clearly up. */
float sunRise(){
  return smoothstep(-.06,.04,sunDir.y);
}

/** Distances (km) toward the sun at which a far range can still stand in front of a low sun. */
const float FAR_RIDGE_NEAR_KM=11.,FAR_RIDGE_FAR_KM=24.;

/**
 * Whether ranges far toward the sun leave it visible from a point: near taps stop at a few km, but a low sun
 * sits behind a range tens of km off, and the air and fog in front of that range are then in its shadow.
 * The shadow's edge widens with distance, as the sun's disc does.
 */
float farRidgeVisibility(vec3 p){
  if(length(p.xz)>LOCAL_PATCH_LIMIT_KM||p.y+sunDir.y*FAR_RIDGE_NEAR_KM>maxHeight+.04*FAR_RIDGE_NEAR_KM)return 1.;
  float vis=1.;
  for(int i=0;i<2;i++){
    float reach=i==0?FAR_RIDGE_NEAR_KM:FAR_RIDGE_FAR_KM;
    vec3 q=p+sunDir*reach;
    if(q.y>maxHeight+.04*reach||length(q.xz)>LOCAL_PATCH_LIMIT_KM)continue;
    vis*=smoothstep(-.02*reach,.04*reach,q.y-baseHeight(q.xz));
  }
  return vis;
}

float airSunShare(vec3 ro,vec3 rd,float t){
  if(sunRise()<=0.)return 1.;
  // When even the lowest point along the ray clears maxHeight along the shortest sun tap, the whole ray is sunlit.
  float minEndY=min(ro.y,ro.y+rd.y*t);
  if(minEndY+sunDir.y*.3>maxHeight+.15)return 1.;
  float lit=0.,total=0.;
  for(int i=0;i<AIR_STEPS;i++){
    float f=(float(i)+fract(lightJitter+float(i)*.618))/float(AIR_STEPS);
    // Nearer samples are denser in the sum, since the air there is thicker in effect.
    float s=t*f*f;
    vec3 p=ro+rd*s;
    float weight=exp(-max(p.y,0.)*MIE_FALLOFF)*f*exp(-s*.035);
    float vis=1.;
    if(length(p.xz)<=LOCAL_PATCH_LIMIT_KM&&p.y+sunDir.y*.3<=maxHeight+.15){
      for(int j=0;j<3;j++){
        vec3 q=p+sunDir*(j==0?.3:j==1?1.3:4.5);
        if(q.y<=maxHeight+.15&&length(q.xz)<=LOCAL_PATCH_LIMIT_KM){
          vis*=smoothstep(-.05,.12,q.y-baseHeight(q.xz));
        }
      }
      vis*=farRidgeVisibility(p);
    }
    lit+=weight*vis;total+=weight;
  }
  return total>1e-5?lit/total:1.;
}

/**
 * Molecules scatter blue most and thin out slowly with height; aerosols scatter
 * all colours, mostly forward, and stay in the valleys. Distant ranges turn
 * blue first, then pale, and the haze brightens toward the sun where the sun reaches it.
 */
AirLayer airBetween(vec3 ro,vec3 rd,float t,vec3 air){
  vec3 tauR=RAYLEIGH*haze*airPath(ro,rd,t,RAYLEIGH_FALLOFF);
  float tauM=MIE*haze*airPath(ro,rd,t,MIE_FALLOFF);
  // Grazing rays through the low surface boundary layer accumulate extra humidity/aerosol airmass,
  // softening the distant plain and dissolving the horizon gently into pale horizon air instead of a hard edge.
  float baseFloor=max(waterLevel,0.);
  float startY=max(pointAltitudeKm(ro)-baseFloor,0.);
  float endY=max(pointAltitudeKm(ro+rd*t)-baseFloor,0.);
  float lowLayer=exp(-min(startY,endY)*2.0)*exp(-max(endY-startY,0.)*1.4);
  float nearGroundCam=1.-smoothstep(2.,8.,cameraAltitudeKm);
  float grazing=(1.-smoothstep(.003,.055,abs(rd.y)))*smoothstep(4.,23.,t)*lowLayer*nearGroundCam;
  float horizonRim=(1.-smoothstep(.001,.020,abs(rd.y)))*smoothstep(10.,27.,t)*lowLayer*nearGroundCam;
  float blTau=(grazing*3.8+horizonRim*3.2)*(.65+.35*sat(haze));
  tauR+=RAYLEIGH*blTau*3.6;
  tauM+=blTau;
  vec3 transmit=exp(-tauR-tauM);
  float sunUp=sunRise();
  float share=airSunShare(ro,rd,t);
  float sunClear=1.-cloudSunDiffusion*.82;
  vec3 grey=vec3(dot(air,vec3(.2126,.7152,.0722)));
  // In shadow only skylight scatters: the air is dimmer, and bluer, than in the beam.
  vec3 shade=mix(vec3(.64,.75,.98),vec3(1),share);
  vec3 aerosol=mix(air,grey,.38)*.92*mix(vec3(.58,.66,.86),vec3(1),share)
    +sunColor*(hg(dot(rd,sunDir),.76)*SUN_HAZE_GLOW+.005)*sunUp*share*sunClear;
  vec3 scatter=(air*shade*tauR+aerosol*tauM)/max(tauR+tauM,vec3(1e-6));
  // Match the pale misty horizon sky right at the geometric horizon so land dissolves into air with zero dark rim.
  vec3 horizonAir=mix(air,horizon*(1.-cloudAmbientCut*.36),sat(grazing*.65+horizonRim*.35));
  float horizonMerge=sat(max(smoothstep(15.,60.,t),max(grazing*.92,horizonRim)));
  scatter=mix(scatter,horizonAir,horizonMerge);
  return AirLayer(transmit,scatter*(1.-transmit));
}

vec3 aerialPerspective(vec3 color,vec3 ro,vec3 rd,float t,vec3 air){
  AirLayer a=airBetween(ro,rd,t,air);
  return color*a.transmit+a.glow;
}

/** Light of a volume (premultiplied, transmittance in a), such as cloud or fog, seen through the air in front of it. */
vec3 hazedVolume(vec4 volume,vec3 ro,vec3 rd,float depth,vec3 air){
  AirLayer a=airBetween(ro,rd,depth,air);
  return volume.rgb*a.transmit+a.glow*(1.-volume.a);
}

/**
 * What shows through cloud of this transmittance. The march stops at 1 % and that residue times the sun's 40x
 * disc would still glow through a dense deck, so the disc itself is taken out of the sky first, fully where the
 * cloud is dense and only gradually where it thins.
 */
vec3 veiledBySky(vec3 sky,vec3 rd,float a){
  float disk=smoothstep(.99996,.999985,dot(rd,sunDir));
  vec3 beam=sunColor*40.*disk*(1.-smoothstep(.01,.25,a));
  return max(sky-beam,vec3(0))*a;
}

/** How wet the air is (0..1): high Haze and Fog lower and soften the condensation level and thicken the aerosol glow. */
float cloudHumidity(){return sat(max(haze-1.,0.)*.5+fog*.6);}

/**
 * Height (km) of a cloud point above the highest ground within reach of its walls, and how far a ridge below pushes
 * the layer up (0..1). Near the eye the walls are read on three more points, so cloud stays off the cliffs it stands beside.
 */
float cloudClearance(vec3 p,float altKm,float footprint,out float ridge){
  if(length(p.xz)>LOCAL_PATCH_LIMIT_KM||altKm>maxHeight+CLOUD_RIDGE_REACH_KM+.5){
    ridge=0.;
    return 10.;
  }
  vec2 at=p.xz;
  float ground=baseHeight(at);
  if(footprint<CLOUD_WALL_FOOTPRINT_KM){
    vec2 reach=vec2(CLOUD_WALL_REACH_KM,0);
    ground=max(ground,max(baseHeight(at+reach),max(baseHeight(at+reach*vec2(-.5,.866)),baseHeight(at+reach*vec2(-.5,-.866)))));
  }
  ridge=smoothstep(cloudBase-CLOUD_RIDGE_REACH_KM,cloudBase+.3,ground);
  return altKm-ground;
}
`;var VE=`
// ---------------------------------------------------------------- clouds
/** World-fixed 3D coordinate on the sphere for cloud noise at physical scale tileKm. */
vec3 sphereCloudCoord(vec3 ecef,float altKm,float tileKm){
  return ecef*((EARTH_RADIUS+altKm)/tileKm);
}

/** High-precision local world-fixed coordinate modulo 48 km for fine near-camera micro detail. */
vec3 localFineCoord(vec3 p,float tileKm){
  vec3 dispEcef=p.x*earthEast+p.y*earthUp+p.z*earthNorth;
  return (cloudOriginFrac*48.+dispEcef)/tileKm;
}

/** Decorrelated, zero-mean isotropic 3D warp vector from independent rotated noise samples. */
vec3 isotropicWarp(float a,float b,float c){
  return vec3(a-.50,b-.50,c-.50);
}

/** World-fixed ECEF coordinate rotated into a layer's wind frame (x = along wind, y = across wind, z = radial). */
vec3 windAlignedCoord(vec3 ecef,float altKm,float tileKm,vec2 windDir,float driftKm){
  vec3 windEcef=windDir.x*earthEast+windDir.y*earthNorth;
  vec3 crossEcef=-windDir.y*earthEast+windDir.x*earthNorth;
  vec3 drifted=normalize(ecef-windEcef*(driftKm/EARTH_RADIUS));
  float scale=(EARTH_RADIUS+altKm)/tileKm;
  return vec3(dot(drifted,windEcef),dot(drifted,crossEcef),dot(drifted,earthUp))*scale;
}

/** Intersects ray (ro, rd) with a thin spherical cloud shell at altKm ASL, valid from below, above, or orbit. */
float hitCloudShell(vec3 ro,vec3 rd,float altKm,float tEnd){
  if(altKm<=0.)return -1.;
  vec2 hit=sphereHit(ro,rd,EARTH_CENTER,EARTH_RADIUS+altKm);
  if(hit.y<=0.)return -1.;
  float eyeAlt=pointAltitudeKm(ro);
  float t=eyeAlt<altKm?hit.y:hit.x;
  if(t<=0.||t>=tEnd)return -1.;
  return t;
}

/**
 * Calibrated coverage mask: maps cover in [0, 1] smoothly from 0% to 100% sky coverage for every genus,
 * with cover = 0.5 sitting right at the noise median (~50% sky coverage) and cover = 0.01 fading gently.
 */
float cloudCoverMask(float field,float cover,float feather){
  if(cover<=.004)return 0.;
  float edge=mix(.88,.14,pow(cover,.96));
  float mask=smoothstep(edge-feather,edge+feather,field);
  float onset=smoothstep(.004,.07,cover);
  return mix(mask*onset,1.,smoothstep(.93,1.,cover));
}

// ---------------------------------------------------------------- high ice layers (Ci, Cc, Cs)
float evalCirrusTau(vec3 ecef,float altKm,float fp,vec4 cfg,vec2 windDir){
  float cover=cfg.x;
  if(cover<=.004)return 0.;
  float dens=cfg.z,scl=max(cfg.w,.35);
  float drift=cloudTime*.055;
  vec3 p=windAlignedCoord(ecef,altKm,22.*scl,windDir,drift)+cloudSeed*3.1;
  float lodW=log2(max(fp*VOLUME_TEXELS/(26.*scl),1.));
  float w1=textureLod(noiseTex,p*vec3(.30,.45,.45)+vec3(.17,.43,.29),lodW).r;
  float w2=textureLod(noiseTex,CLOUD_ROT3*p*vec3(.34,.50,.45)+vec3(.59,.13,.71),lodW).r;
  // Gentle curved mare's-tail filaments stretched along upper-level wind (never folded into marbled swirls).
  vec3 stretched=p*vec3(.42,2.15,.65)+vec3((w1-.5)*.28,(w2-.5)*.48,0.);
  float group=textureLod(noiseTex,p*vec3(.34,.62,.5)+vec3(.41,.19,.63),lodW).r;
  float lodF=log2(max(fp*VOLUME_TEXELS/(9.*scl),1.));
  float fineKeep=1.-smoothstep(.04,.35,fp);
  float streakA=textureLod(noiseTex,stretched+vec3(.23,.61,.11),lodF).r;
  float streakB=fineKeep>.01
    ?mix(.50,textureLod(noiseTex,stretched*vec3(1.9,2.4,1.2)+vec3(.71,.29,.53),lodF+1.).g,fineKeep)
    :.50;
  float wisps=sat((streakA-.32)/.52)*.64+normWorley(streakB)*.36;
  float field=sat(sat((group-.34)/.52)*.48+wisps*.52);
  float mask=cloudCoverMask(field,cover,.22);
  float feathery=smoothstep(.22,.82,wisps)*(.50+.50*smoothstep(.24,.82,streakA));
  return mask*feathery*CIRRUS_TAU*dens*1.25;
}

float evalCirrocumulusTau(vec3 ecef,float altKm,float fp,vec4 cfg,vec2 windDir){
  float cover=cfg.x;
  if(cover<=.004)return 0.;
  float dens=cfg.z,scl=max(cfg.w,.35);
  float drift=cloudTime*.048;
  vec3 p=windAlignedCoord(ecef,altKm,15.*scl,windDir,drift)+cloudSeed*4.7+vec3(2.3,1.1,0.);
  float lodP=log2(max(fp*VOLUME_TEXELS/(18.*scl),1.));
  float patchField=sat((textureLod(noiseTex,p*vec3(.48,.68,.6),lodP).r-.34)/.52);
  float w1=textureLod(noiseTex,p*vec3(.32,.42,.5)+vec3(.31,.67,.19),lodP).r;
  vec3 q=p*vec3(3.2,6.8,1.8)+vec3((w1-.5)*.38,(w1-.5)*.28,0.);
  float lodR=log2(max(fp*VOLUME_TEXELS/(2.8*scl),1.));
  float fineKeep=1.-smoothstep(.018,.16,fp);
  // Delicate rippled mackerel-sky wavelets aligned across the upper wind.
  float wavelets=fineKeep>.01
    ?mix(.50,normWorley(textureLod(noiseTex,q+vec3(.19,.47,.83),lodR).g)*.60
       +normWorley(textureLod(noiseTex,q*1.85+vec3(.61,.23,.37),lodR+1.).b)*.40,fineKeep)
    :.52;
  float mask=cloudCoverMask(patchField*.65+wavelets*.35,cover,.18);
  float cells=mix(.62,smoothstep(.32,.76,wavelets),fineKeep);
  return mask*cells*CIRROCUMULUS_TAU*dens*1.40;
}

float evalCirrostratusTau(vec3 ecef,float altKm,float fp,vec4 cfg,vec2 windDir){
  float cover=cfg.x;
  if(cover<=.004)return 0.;
  float dens=cfg.z,scl=max(cfg.w,.35);
  float drift=cloudTime*.050;
  vec3 p=windAlignedCoord(ecef,altKm,28.*scl,windDir,drift)+cloudSeed*2.3+vec3(5.1,3.7,0.);
  float lodE=log2(max(fp*VOLUME_TEXELS/(32.*scl),1.));
  float extent=normWorley(textureLod(noiseTex,p*vec3(.45,.58,.5),lodE).g);
  float lodF=log2(max(fp*VOLUME_TEXELS/(9.*scl),1.));
  float fibre=normWorley(textureLod(noiseTex,p*vec3(.8,3.6,1.)+vec3(.37,.11,.73),lodF).g);
  float mask=cloudCoverMask(extent*.75+fibre*.25,cover,.16);
  return mask*(.68+.32*fibre)*CIRROSTRATUS_TAU*dens*1.15;
}

vec4 shadeHighShell(vec3 ro,vec3 rd,float t,float altKm,float tau,float csWeight,bool orbitalMode,out float sunSeen){
  sunSeen=1.;
  vec3 p=ro+rd*t;
  vec3 u=normalize(p-EARTH_CENTER);
  float cosInc=abs(dot(u,rd));
  float slant=1./(.42+.58*cosInc);
  float farAtten=orbitalMode?1.:(1.-smoothstep(155.,295.,t));
  float horizonSoft=smoothstep(.022,.11,cosInc)*farAtten;
  float effTau=min(tau*slant*horizonSoft,1.15);
  if(effTau<=.001)return vec4(0,0,0,1);

  float sunElev=mix(sunDir.y,dot(u,sunDir),smoothstep(18.,80.,t+cameraAltitudeKm));
  float sunLit=smoothstep(-.10,.14,sunElev);
  float lowSun=1.-smoothstep(.06,.45,sunElev);
  vec3 highSun=cloudSunAtElev(altKm,sunElev);
  float a=max(0.,1.-dot(rd,sunDir));
  vec3 beam=highSun*sunLit*(.08+.26*exp(-6.5*a))*mix(1.,1.12,lowSun);

  vec3 localAmbient=skyLight*mix(vec3(.46,.60,.88),vec3(.56,.62,.76),sunLit);
  vec3 spaceAmbient=mix(vec3(.004,.008,.018),skyLight*.36,smoothstep(-.10,.18,sunElev));
  vec3 fill=mix(localAmbient,spaceAmbient,orbitalMode?1.:smoothstep(12.,35.,cameraAltitudeKm));

  vec3 haloCol=vec3(0);
  if(csWeight>.02&&!orbitalMode){
    vec3 haloRing=vec3(
      exp(-pow((a-.0685)/.009,2.)),
      exp(-pow((a-.0728)/.011,2.)),
      exp(-pow((a-.0775)/.013,2.))
    )*sunLit*csWeight;
    haloCol=highSun*haloRing*.26;
  }

  float iceGain=mix(ICE_SCATTER,1.55,orbitalMode?1.:smoothstep(15.,60.,cameraAltitudeKm));
  vec3 lit=(beam+fill*.52+haloCol)*iceGain;
  float transmit=exp(-effTau);
  sunSeen=exp(-SUN_DISC_EXTINCTION*effTau);
  return vec4(lit*(1.-transmit),transmit);
}

/** Evaluates all enabled high ice genera (Ci, Cc, Cs) at their own altitudes, depth-composited cleanly. */
vec4 evalHighLayer(vec3 ro,vec3 rd,float tEnd,float cone,bool orbitalMode,out float tHigh,out float sunSeen){
  tHigh=-1.;
  sunSeen=1.;
  if(cloudCi.x<=.004&&cloudCc.x<=.004&&cloudCs.x<=.004)return vec4(0,0,0,1);

  vec3 accRgb=vec3(0);
  float accA=1.;
  float wSum=0.,wT=0.;

  for(int k=0;k<3;k++){
    vec4 cfg=k==0?cloudCi:(k==1?cloudCc:cloudCs);
    if(cfg.x<=.004)continue;
    vec2 windDir=k==0?cloudCiWind:(k==1?cloudCcWind:cloudCsWind);
    float altKm=cfg.y;
    float t=hitCloudShell(ro,rd,altKm,tEnd);
    if(t<=0.)continue;
    float nearFade=smoothstep(.4,2.8,t);
    vec3 p=ro+rd*t;
    vec3 ecef=pointEcef(p);
    OrbitalWeather ow=sampleOrbitalWeather(ecef);
    vec4 modCfg=vec4(sat(cfg.x*ow.coverMod),cfg.yzw);
    vec3 qEcef=normalize(ecef+ow.swirlOffset);
    float fp=max(t*cone,.012);
    float tau=k==0
      ?evalCirrusTau(qEcef,altKm,fp,modCfg,windDir)
      :(k==1?evalCirrocumulusTau(qEcef,altKm,fp,modCfg,windDir)
            :evalCirrostratusTau(qEcef,altKm,fp,modCfg,windDir));
    tau*=nearFade;
    if(tau<=.001)continue;
    float csW=k==2?sat(tau/(CIRROSTRATUS_TAU*.65)):0.;
    float layerSun;
    vec4 col=shadeHighShell(ro,rd,t,altKm,tau,csW,orbitalMode,layerSun);
    if(col.a<.999){
      accRgb+=accA*col.rgb;
      float opacity=accA*(1.-col.a);
      wSum+=opacity;
      wT+=opacity*t;
      accA*=col.a;
      sunSeen*=layerSun;
    }
  }
  if(wSum>1e-4)tHigh=wT/wSum;
  return vec4(accRgb,accA);
}

// ---------------------------------------------------------------- mid mixed layers (Ac, As)
float evalAltocumulusTau(vec3 ecef,float altKm,float fp,vec4 cfg,vec2 windDir){
  float cover=cfg.x;
  if(cover<=.004)return 0.;
  float dens=cfg.z,scl=max(cfg.w,.35);
  float drift=cloudTime*.034;
  vec3 p=windAlignedCoord(ecef,altKm,13.*scl,windDir,drift)+cloudSeed*2.7+vec3(1.9,4.3,0.);
  float lodBank=log2(max(fp*VOLUME_TEXELS/(16.*scl),1.));
  float cellKeep=1.-smoothstep(.02,.14,fp);
  float bank=sat((textureLod(noiseTex,p*vec3(.44,.70,.5)+vec3(.13,.61,.41),lodBank).r-.32)/.52);
  float cells=.52;
  if(cellKeep>.01){
    float lodW=log2(max(fp*VOLUME_TEXELS/(20.*scl),1.));
    float w1=textureLod(noiseTex,p*vec3(.32,.42,.5)+vec3(.27,.51,.13),lodW).r;
    float w2=textureLod(noiseTex,CLOUD_ROT3*p*vec3(.36,.46,.5)+vec3(.61,.17,.43),lodW).r;
    float lodCell=log2(max(fp*VOLUME_TEXELS/(3.6*scl),1.));
    // Shaded rounded cellular rolls/puffs organized across the mid-level flow (gentle warp AFTER scaling = zero marble swirls).
    vec3 cellCoord=p*vec3(1.7,3.0,1.4)+vec3((w1-.5)*.22,(w2-.5)*.22,0.);
    float cellsRaw=normWorley(textureLod(noiseTex,cellCoord+vec3(.47,.19,.83),lodCell).g)*.64
      +normWorley(textureLod(noiseTex,cellCoord*1.9+vec3(.21,.73,.11),lodCell+1.).b)*.36;
    cells=mix(.52,cellsRaw,cellKeep);
  }
  float field=sat(bank*.48+cells*.52);
  float mask=cloudCoverMask(field,cover,.16);
  float puffMod=mix(.70,smoothstep(.24,.78,cells)*(.52+.48*smoothstep(.36,.86,cells)),cellKeep);
  return mask*puffMod*ALTOCUMULUS_TAU*dens*1.20;
}

float evalAltostratusTau(vec3 ecef,float altKm,float fp,vec4 cfg,vec2 windDir){
  float cover=cfg.x;
  if(cover<=.004)return 0.;
  float dens=cfg.z,scl=max(cfg.w,.35);
  float drift=cloudTime*.030;
  vec3 p=windAlignedCoord(ecef,altKm,24.*scl,windDir,drift)+cloudSeed*1.9+vec3(4.1,2.7,0.);
  float lodS=log2(max(fp*VOLUME_TEXELS/(26.*scl),1.));
  float swell=normWorley(textureLod(noiseTex,p*vec3(.42,.55,.5)+vec3(.17,.61,.33),lodS).g);
  float lodF=log2(max(fp*VOLUME_TEXELS/(10.*scl),1.));
  float streak=normWorley(textureLod(noiseTex,p*vec3(.75,1.8,.7)+vec3(.53,.29,.19),lodF).g);
  float field=sat(swell*.68+streak*.32);
  float mask=cloudCoverMask(field,cover,.16);
  return mask*(.56+.44*swell)*ALTOSTRATUS_TAU*dens*.95;
}

/** Sun transmittance through the high ice shells above world point p. */
float highLayerShadow(vec3 p){
  if(cloudCs.x<=.004&&cloudCi.x<=.004)return 1.;
  vec3 u=normalize(p-EARTH_CENTER);
  float sunElev=dot(u,sunDir);
  if(sunElev<=.01)return 1.;
  float alt=pointAltitudeKm(p);
  float slant=1./(.38+.62*sunElev);
  float vis=1.;
  if(cloudCs.x>.004&&alt<cloudCs.y-.05){
    float tHit=hitCloudShell(p,sunDir,cloudCs.y,1e6);
    if(tHit>0.){
      float tau=evalCirrostratusTau(pointEcef(p+sunDir*tHit),cloudCs.y,.25,cloudCs,cloudCsWind);
      vis*=exp(-tau*slant*.75);
    }
  }
  return vis;
}

/** Sun transmittance through the mid mixed shells (Ac/As) above world point p. */
float midLayerShadow(vec3 p){
  if(cloudAc.x<=.004&&cloudAs.x<=.004)return 1.;
  vec3 u=normalize(p-EARTH_CENTER);
  float sunElev=dot(u,sunDir);
  if(sunElev<=.01)return 1.;
  float alt=pointAltitudeKm(p);
  float slant=1./(.38+.62*sunElev);
  float vis=1.;
  if(cloudAc.x>.004&&alt<cloudAc.y-.05){
    float tHit=hitCloudShell(p,sunDir,cloudAc.y,1e6);
    if(tHit>0.){
      float tau=evalAltocumulusTau(pointEcef(p+sunDir*tHit),cloudAc.y,.22,cloudAc,cloudAcWind);
      vis*=exp(-tau*slant*.68);
    }
  }
  if(cloudAs.x>.004&&alt<cloudAs.y-.05){
    float tHit=hitCloudShell(p,sunDir,cloudAs.y,1e6);
    if(tHit>0.){
      float tau=evalAltostratusTau(pointEcef(p+sunDir*tHit),cloudAs.y,.25,cloudAs,cloudAsWind);
      vis*=exp(-tau*slant*.72);
    }
  }
  return vis;
}

vec4 shadeMidShell(vec3 ro,vec3 rd,float t,float altKm,float tau,float sunEdge,float asShare,bool orbitalMode){
  vec3 p=ro+rd*t;
  vec3 u=normalize(p-EARTH_CENTER);
  float cosInc=abs(dot(u,rd));
  float slant=1./(.44+.56*cosInc);
  float farAtten=orbitalMode?1.:(1.-smoothstep(165.,310.,t));
  float horizonSoft=smoothstep(.03,.15,cosInc)*farAtten;
  float effTau=tau*slant*horizonSoft;
  if(effTau<=.002)return vec4(0,0,0,1);

  float sunElev=mix(sunDir.y,dot(u,sunDir),smoothstep(18.,80.,t+cameraAltitudeKm));
  float sunLit=smoothstep(-.08,.16,sunElev);
  vec3 sunAtMid=cloudSunAtElev(altKm,sunElev);
  float highVis=highLayerShadow(p);
  float fromAbove=smoothstep(-.18,.18,dot(u,-rd));

  float mu=dot(rd,sunDir);
  float lowSun=1.-smoothstep(.08,.48,sunElev);
  float forwardLobe=hg(mu,.76)*(.035+.055*lowSun)*(1.-.65*fromAbove);
  float backLobe=.24+.18*max(mu,0.)+.32*sunEdge;
  float directGain=mix(.24+.62*sunEdge,.56+.62*sunEdge,fromAbove)*(1.-.38*asShare);
  float bellyShade=mix(exp(-tau*.42),mix(.78,1.,sunEdge),fromAbove);

  vec3 localAmbient=skyLight*mix(vec3(.46,.58,.86),vec3(.60,.66,.78),sunLit);
  vec3 spaceAmbient=mix(vec3(.004,.008,.018),skyLight*.38,smoothstep(-.10,.18,sunElev));
  vec3 fill=mix(localAmbient,spaceAmbient,orbitalMode?1.:smoothstep(12.,35.,cameraAltitudeKm));

  vec3 direct=sunAtMid*sunLit*highVis*(directGain*backLobe+forwardLobe)*bellyShade;
  vec3 ambient=fill*mix(.46+.24*bellyShade,.62+.32*bellyShade,fromAbove);
  vec3 moodTint=mix(vec3(1.),vec3(.86,.90,.98),asShare*.45*(1.-fromAbove*.5));
  vec3 lit=(direct+ambient)*moodTint;

  float transmit=exp(-effTau);
  return vec4(lit*(1.-transmit),transmit);
}

/** Evaluates all enabled mid mixed genera (Ac, As) at their own altitudes, depth-composited cleanly. */
vec4 evalMidLayer(vec3 ro,vec3 rd,float tEnd,float cone,bool orbitalMode,out float tMid){
  tMid=-1.;
  if(cloudAc.x<=.004&&cloudAs.x<=.004)return vec4(0,0,0,1);

  vec3 accRgb=vec3(0);
  float accA=1.;
  float wSum=0.,wT=0.;

  for(int k=0;k<2;k++){
    vec4 cfg=k==0?cloudAc:cloudAs;
    if(cfg.x<=.004)continue;
    vec2 windDir=k==0?cloudAcWind:cloudAsWind;
    float altKm=cfg.y;
    float t=hitCloudShell(ro,rd,altKm,tEnd);
    if(t<=0.)continue;
    float nearFade=smoothstep(.35,2.4,t);
    vec3 p=ro+rd*t;
    vec3 ecef=pointEcef(p);
    OrbitalWeather ow=sampleOrbitalWeather(ecef);
    vec4 modCfg=vec4(sat(cfg.x*ow.coverMod),cfg.yzw);
    vec3 qEcef=normalize(ecef+ow.swirlOffset);
    float fp=max(t*cone,.01);
    float tau=(k==0
      ?evalAltocumulusTau(qEcef,altKm,fp,modCfg,windDir)
      :evalAltostratusTau(qEcef,altKm,fp,modCfg,windDir))*nearFade;
    if(tau<=.002)continue;

    float sunEdge=.55;
    if(k==0&&tau>.03){
      float offsetKm=clamp(fp*10.,.45,6.);
      vec3 ecefSun=normalize(pointEcef(p+sunDir*offsetKm)+ow.swirlOffset);
      float tauSun=evalAltocumulusTau(ecefSun,altKm,fp,modCfg,windDir)*nearFade;
      sunEdge=sat(.55+(tau-tauSun)*1.35);
    }
    vec4 col=shadeMidShell(ro,rd,t,altKm,tau,sunEdge,k==1?1.:0.,orbitalMode);
    if(col.a<.999){
      accRgb+=accA*col.rgb;
      float opacity=accA*(1.-col.a);
      wSum+=opacity;
      wT+=opacity*t;
      accA*=col.a;
    }
  }
  if(wSum>1e-4)tMid=wT/wSum;
  return vec4(accRgb,accA);
}

// ---------------------------------------------------------------- low & vertical 3D volume layers (Cu, Sc, St, Ns, Cb)
struct LowBodySample{
  float density;
  float h;
  float rough;
  float darkness;
  float extScale;
  float iceTop;
  float detailScale;
  vec3 macroWarp;
};

/**
 * Evaluates all enabled Low & Vertical genera (Cu, Sc, St, Ns, Cb) at world point p in one unified pass.
 * Each genus respects its own base altitude, thickness, coverage, density, scale, and wind direction.
 */
LowBodySample cloudBody(vec3 p,vec3 ecefHere,float altKm,float footprint,OrbitalWeather ow){
  LowBodySample s;
  s.density=0.;s.h=0.;s.rough=1.;s.darkness=.25;s.extScale=1.;s.iceTop=0.;s.detailScale=1.;s.macroWarp=vec3(0);
  if(altKm<cloudBase-.25||altKm>cloudTop+.05)return s;

  vec3 qEcef=normalize(ecefHere+ow.swirlOffset);
  float lodMacro=log2(max(footprint*VOLUME_TEXELS/60.,1.));
  vec4 macroA=textureLod(noiseTex,qEcef*92.+cloudSeed*.71,lodMacro);
  vec4 macroB=textureLod(noiseTex,CLOUD_ROT3*(qEcef*165.+vec3(.31,.67,.19))+cloudSeed*.43,lodMacro);
  float nA=normWorley(macroA.g);
  float nB=normWorley(macroB.g);
  float nBb=normWorley(macroB.b);
  s.macroWarp=isotropicWarp(nA,nB,nBb);

  float ridge;
  float clearance=cloudClearance(p,altKm,footprint,ridge);
  // Smooth, wide terrain feathering prevents hard vertical cloud edges against mountain peaks.
  float wall=smoothstep(-.05,CLOUD_WALL_CLEARANCE_KM*(.7+.6*nB),clearance);
  if(wall<=.002)return s;

  float cellResolve=1.-smoothstep(.12,.68,footprint);
  float macroBody=sat(nA*.52+nB*.30+nBb*.18);
  float humid=cloudHumidity();
  float driftBase=cloudTime*.030;

  float bestD=0.;
  float sumD=0.;
  float sumH=0.,sumRough=0.,sumDark=0.,sumExt=0.,sumIce=0.,sumScale=0.;

  // 1. Cumulus (Cu): crisp flat condensation base, sunlit cauliflower domes, clean sky gaps.
  if(cloudCu.x>.004&&altKm>=cloudCu.y-.08&&altKm<=cloudCu.y+cloudCu.z+.05){
    float cov=sat(cloudCu.x*ow.coverMod);
    float h=(altKm-cloudCu.y)/max(cloudCu.z,.2);
    float baseLift=ridge*CLOUD_RIDGE_LIFT*.25+(nBb-.5)*.04;
    float base=max(.04+baseLift,0.);
    float puffTop=mix(.46,1.,sat((nA*.55+nB*.45-.22)/.58)*(.55+.45*cov));
    float grad=smoothstep(base,base+.08,h)*(1.-smoothstep(puffTop*.42,puffTop,h))*wall;
    if(grad>.002){
      float scl=max(cloudCuGeom.x,.35);
      vec2 wDir=cloudCuGeom.yz;
      float field=macroBody;
      if(cellResolve>.01){
        float shear=h*CLOUD_WIND_SHEAR_KM;
        vec3 cA=windAlignedCoord(qEcef,altKm+cloudEvolve,CLOUD_SHAPE_KM*scl,wDir,driftBase+shear)+s.macroWarp*.24;
        float lodA=log2(max(footprint*VOLUME_TEXELS/(CLOUD_SHAPE_KM*scl),1.));
        vec4 sA=textureLod(noiseTex,cA,lodA);
        float cells=normWorley(sA.g*.625+sA.b*.25+sA.a*.125)*.66+nB*.34;
        float lobes=sat((sA.r-.44)/.52)*.66+nA*.34;
        field=mix(macroBody,sat(lobes*.50+cells*.50),cellResolve);
      }
      float mask=cloudCoverMask(field,cov,.15);
      float d=sat(mask*(.55+.55*field))*grad;
      if(d>.002){
        bestD=max(bestD,d);
        sumD+=d;sumH+=d*h;sumRough+=d*1.0;sumDark+=d*.26;sumExt+=d*cloudCu.w;sumScale+=d*scl;
      }
    }
  }

  // 2. Stratocumulus (Sc): lumpy wind-aligned rolls and broad banks with narrow sky breaks.
  if(cloudSc.x>.004&&altKm>=cloudSc.y-.08&&altKm<=cloudSc.y+cloudSc.z+.05){
    float cov=sat(cloudSc.x*ow.coverMod);
    float h=(altKm-cloudSc.y)/max(cloudSc.z,.2);
    float base=max(.04+(nBb-.5)*.05+ridge*CLOUD_RIDGE_LIFT*.25,0.);
    float scTop=mix(.62,.96,nB*.6+nA*.4);
    float grad=smoothstep(base,base+.12,h)*(1.-smoothstep(scTop*.50,scTop,h))*wall;
    if(grad>.002){
      float scl=max(cloudScGeom.x,.35);
      vec2 wDir=cloudScGeom.yz;
      float field=macroBody;
      if(cellResolve>.01){
        vec3 cA=windAlignedCoord(qEcef,altKm+cloudEvolve*.8,12.*scl,wDir,driftBase)*vec3(.65,1.35,1.)+s.macroWarp*.20;
        float lodA=log2(max(footprint*VOLUME_TEXELS/(12.*scl),1.));
        float rA=normWorley(textureLod(noiseTex,cA,lodA).g);
        field=mix(macroBody,sat(rA*.66+macroBody*.34),cellResolve);
      }
      float mask=cloudCoverMask(field,cov,.16);
      float d=sat(mask*(.52+.52*field))*grad;
      if(d>.002){
        bestD=max(bestD,d);
        sumD+=d;sumH+=d*h;sumRough+=d*.62;sumDark+=d*.44;sumExt+=d*cloudSc.w*.92;sumScale+=d*scl;
      }
    }
  }

  // 3. Stratus (St): smooth, flat, soft low grey deck (no cauliflower towers, no speckle).
  if(cloudSt.x>.004&&altKm>=cloudSt.y-.08&&altKm<=cloudSt.y+cloudSt.z+.05){
    float cov=sat(cloudSt.x*ow.coverMod);
    float h=(altKm-cloudSt.y)/max(cloudSt.z,.2);
    float base=max(.04+(nA-.5)*.04,0.);
    float grad=smoothstep(base,base+.16,h)*(1.-smoothstep(.58,.96,h))*wall;
    if(grad>.002){
      float scl=max(cloudStGeom.x,.35);
      vec2 wDir=cloudStGeom.yz;
      vec3 cS=windAlignedCoord(qEcef,altKm,26.*scl,wDir,driftBase*.85)+s.macroWarp*.12;
      float lodS=log2(max(footprint*VOLUME_TEXELS/(26.*scl),1.));
      float swell=sat((textureLod(noiseTex,cS,lodS).r-.39)/.50)*.70+macroBody*.30;
      float mask=cloudCoverMask(swell,cov,.16);
      float d=sat(mask*(.55+.35*swell))*grad*.82;
      if(d>.002){
        bestD=max(bestD,d);
        sumD+=d;sumH+=d*h;sumRough+=d*.12;sumDark+=d*.54;sumExt+=d*cloudSt.w*.68;sumScale+=d*scl;
      }
    }
  }

  // 4. Nimbostratus (Ns): thick, dark brooding rain deck with sagging virga curtains and deep shade.
  if(cloudNs.x>.004&&altKm>=cloudNs.y-.22&&altKm<=cloudNs.y+cloudNs.z+.05){
    float cov=sat(cloudNs.x*ow.coverMod);
    float h=(altKm-cloudNs.y)/max(cloudNs.z,.3);
    float scl=max(cloudNsGeom.x,.35);
    vec2 wDir=cloudNsGeom.yz;
    vec3 cN=windAlignedCoord(qEcef,altKm,22.*scl,wDir,driftBase)+s.macroWarp*.14;
    float lodN=log2(max(footprint*VOLUME_TEXELS/(22.*scl),1.));
    float deck=sat((textureLod(noiseTex,cN,lodN).r-.39)/.50)*.65+macroBody*.35;
    float virga=0.;
    if(h<.14&&footprint<.06){
      float vLod=log2(max(footprint*VOLUME_TEXELS/CLOUD_VIRGA_KM,1.));
      float vTex=textureLod(noiseTex,sphereCloudCoord(qEcef,altKm*.18,CLOUD_VIRGA_KM),vLod).g;
      virga=smoothstep(.54,.86,vTex)*.45;
    }
    float lower=max(.04-virga*.10,-.07);
    float grad=smoothstep(lower,lower+.16+.10*virga,h)*(1.-smoothstep(.60,.97,h))*wall;
    if(grad>.002){
      float mask=cloudCoverMask(deck,cov,.16);
      float d=sat(mask*(.60+.40*deck))*grad;
      if(d>.002){
        bestD=max(bestD,d);
        sumD+=d;sumH+=d*sat(h);sumRough+=d*.22;sumDark+=d*.88;sumExt+=d*cloudNs.w*1.05;sumScale+=d*scl;
      }
    }
  }

  // 5. Cumulonimbus (Cb): massive towering storm cores with dark rain bases and wide downwind glaciated anvil.
  if(cloudCb.x>.004&&altKm>=cloudCb.y-.22&&altKm<=cloudCb.y+cloudCb.z+.05){
    float cov=sat(cloudCb.x*ow.coverMod);
    float h=(altKm-cloudCb.y)/max(cloudCb.z,.5);
    float scl=max(cloudCbGeom.x,.35);
    vec2 wDir=cloudCbGeom.yz;
    float towerShear=h*1.35;
    vec3 cCore=windAlignedCoord(qEcef,altKm*.35+cloudEvolve,15.*scl,wDir,driftBase+towerShear)+s.macroWarp*.22;
    float lodC=log2(max(footprint*VOLUME_TEXELS/(15.*scl),1.));
    vec4 sC=textureLod(noiseTex,cCore,lodC);
    float coreField=sat(normWorley(sC.g*.625+sC.b*.25+sC.a*.125)*.55+sat((sC.r-.42)/.54)*.45);
    float virga=0.;
    if(h<.10&&footprint<.06){
      float vLod=log2(max(footprint*VOLUME_TEXELS/CLOUD_VIRGA_KM,1.));
      virga=smoothstep(.56,.88,textureLod(noiseTex,sphereCloudCoord(qEcef,altKm*.15,CLOUD_VIRGA_KM),vLod).g)*.42;
    }
    float lower=max(.03-virga*.06,-.03);
    float towerGrad=smoothstep(lower,lower+.08+.04*virga,h)*(1.-smoothstep(.74,.92,h))*wall;
    float towerMask=cloudCoverMask(coreField,cov,.19);
    float towerD=sat(towerMask*(.62+.46*coreField))*towerGrad;

    float anvilD=0.;
    float icePart=0.;
    float anvilSlab=smoothstep(CLOUD_ANVIL_FROM-.04,CLOUD_ANVIL_FROM+.06,h)*(1.-smoothstep(CLOUD_ANVIL_TO-.08,CLOUD_ANVIL_TO,h));
    if(anvilSlab>.002){
      float anvilShear=towerShear+max(h-CLOUD_ANVIL_FROM+.06,0.)*CLOUD_ANVIL_SHEAR_KM;
      vec3 cAnv=windAlignedCoord(qEcef,altKm*.25,22.*scl,wDir,driftBase+anvilShear)*vec3(.48,1.15,1.)+s.macroWarp*.12;
      float lodAnv=log2(max(footprint*VOLUME_TEXELS/(22.*scl),1.));
      float anvNoise=sat((textureLod(noiseTex,cAnv,lodAnv).r-.32)/.52)*.62+coreField*.38;
      float anvilCover=sat(cov*1.45+.14*smoothstep(.05,.25,cov));
      float anvMask=cloudCoverMask(anvNoise,anvilCover,.16);
      anvilD=anvilSlab*anvMask*(.60+.40*anvNoise)*.92;
      icePart=smoothstep(CLOUD_ANVIL_FROM,CLOUD_ANVIL_FROM+.10,h);
    }

    float d=max(towerD,anvilD);
    if(d>.002){
      float cbRough=mix(.68,.18,icePart);
      bestD=max(bestD,d);
      sumD+=d;sumH+=d*sat(h);sumRough+=d*cbRough;sumDark+=d*mix(.90,.20,icePart);
      sumExt+=d*cloudCb.w*mix(1.08,.74,icePart);sumIce+=d*icePart;sumScale+=d*scl;
    }
  }

  if(sumD<=.002)return s;
  float inv=1./sumD;
  s.density=sat(bestD);
  s.h=sumH*inv;
  s.rough=sumRough*inv;
  s.darkness=sumDark*inv;
  s.extScale=sumExt*inv;
  s.iceTop=sumIce*inv;
  s.detailScale=sumScale*inv;
  return s;
}

/**
 * Multi-scale 3D billowing & turbulent detail with footprint-driven distance merging:
 * carves bold sunlit cauliflower turrets on Cu/Cb, chunky rolls on Sc, and keeps St/Ns silky and speckle-free.
 */
float cloudDetail(vec3 p,vec3 ecefHere,float altKm,LowBodySample body,float footprint,OrbitalWeather ow,out float cavity){
  float rough=body.rough;
  float scl=body.detailScale;
  float upper=smoothstep(.04,.30,body.h);
  float billowKeep=1.-smoothstep(CLOUD_BILLOW_FADE_NEAR,CLOUD_BILLOW_FADE_FAR,footprint);
  float carveWeight=mix(.24,.52,upper)*rough;

  vec3 warpedEcef=normalize(ecefHere+ow.swirlOffset);
  float billow=.56;
  vec3 bGba=vec3(.50);
  if(billowKeep>.01&&rough>.06){
    vec3 bCoord=CLOUD_ROT3*sphereCloudCoord(warpedEcef,altKm-body.h*.24+cloudEvolve*2.4,CLOUD_BILLOW_KM*scl)+body.macroWarp*1.05;
    float bLod=log2(max(footprint*VOLUME_TEXELS/(CLOUD_BILLOW_KM*scl),1.));
    vec4 b=textureLod(noiseTex,bCoord+voxelDither*(.55/VOLUME_TEXELS),bLod);
    float rawBillow=b.g*.625+b.b*.25+b.a*.125;
    billow=mix(.56,rawBillow,billowKeep);
    bGba=vec3(normWorley(b.g),normWorley(b.b),normWorley(b.a));
  }
  float carve=(1.-billow)*carveWeight;
  cavity=mix(.48,billow,smoothstep(.02,.22,body.h)*rough);
  float d=sat(remap(body.density,carve,1.,0.,1.));
  if(d<=0.)return 0.;

  float wispKeep=1.-smoothstep(CLOUD_WISP_FADE_NEAR,CLOUD_WISP_FADE_FAR,footprint);
  float wispCutWeight=mix(.08,.18,upper)*rough;
  float wisp=.54;
  vec3 wGba=vec3(.50);
  if(wispKeep>.01&&rough>.08){
    vec3 wCoord=sphereCloudCoord(warpedEcef,altKm+cloudEvolve*5.0,CLOUD_WISP_KM*scl)+isotropicWarp(bGba.x,bGba.y,bGba.z)*.32;
    float wLod=log2(max(footprint*VOLUME_TEXELS/(CLOUD_WISP_KM*scl),1.));
    vec4 wTex=textureLod(noiseTex,wCoord+voxelDither*(.55/VOLUME_TEXELS),wLod);
    wisp=mix(.54,wTex.g*.62+wTex.b*.38,wispKeep);
    wGba=vec3(normWorley(wTex.g),normWorley(wTex.b),normWorley(wTex.a));
  }
  float wispCut=(1.-wisp)*wispCutWeight;
  d=sat(remap(d,wispCut,1.,0.,1.));
  if(d<=0.)return 0.;
  cavity=sat(cavity+(wisp-.54)*.40*(.45+.55*upper)*rough);

  float finest=1.-smoothstep(CLOUD_MICRO_FADE_NEAR,CLOUD_MICRO_FADE_FAR,footprint);
  if(finest>.01&&rough>.12&&length(p.xz)<LOCAL_PATCH_LIMIT_KM){
    vec3 mCoord=CLOUD_ROT3*localFineCoord(p,CLOUD_MICRO_KM)+isotropicWarp(wGba.x,wGba.y,wGba.z)*.16+vec3(.37,.11,.61);
    float mLod=log2(max(footprint*VOLUME_TEXELS/CLOUD_MICRO_KM,1.));
    vec4 m=textureLod(noiseTex,mCoord+voxelDither*(.45/VOLUME_TEXELS),mLod);
    float micro=m.g*.6+m.b*.4;
    float rimBand=smoothstep(.02,.24,d)*(1.-smoothstep(.26,.68,d));
    float bite=(.55+.35*upper)*rough*finest;
    d-=CLOUD_EDGE_ERODE*bite*rimBand*sat((.56-micro)*2.2);
    cavity=sat(cavity+(micro-.5)*.38*finest*rough);
    if(d<=0.)return 0.;
  }
  return sat(pow(d,1.15)*mix(1.22,1.56,rough));
}

/**
 * Optical depth toward the sun through the low/vertical volume.
 * 4 smooth geometric steps with one cloudBody call site eliminate per-pixel speckling while keeping shader link fast.
 */
float sunOpticalDepth(vec3 p,float jitter,float distKm,int steps,OrbitalWeather ow){
  float depth=0.,len=.11*(.78+.44*jitter);
  vec3 q=p;
  for(int i=0;i<CLOUD_SUN_STEPS;i++){
    if(i>=steps)break;
    q+=sunDir*len;
    float qAlt=pointAltitudeKm(q);
    if(qAlt>cloudTop+.05)break;
    vec3 qEcef=pointEcef(q);
    float sampleFp=i==0?max(len,.22):max(len*2.6,.72);
    LowBodySample body=cloudBody(q,qEcef,qAlt,sampleFp,ow);
    if(body.density>0.){
      float carve=.18*body.rough;
      if(i==0&&steps>1&&distKm<22.&&body.rough>.22){
        float scl=body.detailScale;
        vec3 bCoord=CLOUD_ROT3*sphereCloudCoord(normalize(qEcef+ow.swirlOffset),qAlt-body.h*.24+cloudEvolve*2.4,CLOUD_BILLOW_KM*scl);
        vec4 b=textureLod(noiseTex,bCoord,log2(max(len*VOLUME_TEXELS/(CLOUD_BILLOW_KM*scl),1.)));
        float billow=b.g*.625+b.b*.25+b.a*.125;
        carve=(1.-billow)*mix(.20,.44,smoothstep(.04,.30,body.h))*body.rough;
      }
      float ext=CLOUD_EXTINCTION*body.extScale*1.48;
      depth+=pow(sat(remap(body.density,carve,1.,0.,1.)),1.12)*len*ext*(i==0?1.45:1.95);
      if(depth>CLOUD_SUN_DEPTH_CAP)break;
    }
    len*=2.75;
  }
  return depth;
}

vec3 overcastSky(float cover);

/**
 * Volumetric raymarch of all enabled Low & Vertical cloud layers (Cu, Sc, St, Ns, Cb).
 * Energy-conserving 4-order Mie-to-isotropic multiple scattering, cool blue-slate bases, warm sunlit tops.
 */
vec4 traceLowClouds(vec3 ro,vec3 rd,float tEnd,float jitter,float stepScale,float cone,bool orbitalMode,out float depth){
  depth=tEnd;
  if(cloudTop<=cloudBase+.01)return vec4(0,0,0,1);

  vec2 topHit=sphereHit(ro,rd,EARTH_CENTER,EARTH_RADIUS+cloudTop);
  if(topHit.y<=0.)return vec4(0,0,0,1);
  float t0=max(topHit.x,0.);
  float t1=min(topHit.y,tEnd);
  if(!orbitalMode)t1=min(t1,CLOUD_FAR_KM);

  float shellBottom=max(cloudBase-.22,0.);
  vec2 baseHit=sphereHit(ro,rd,EARTH_CENTER,EARTH_RADIUS+shellBottom);
  float eyeAlt=pointAltitudeKm(ro);
  if(eyeAlt<shellBottom){
    if(baseHit.y<=0.)return vec4(0,0,0,1);
    t0=max(t0,baseHit.y);
  }else if(baseHit.x>t0&&baseHit.x<t1){
    t1=baseHit.x;
  }
  if(t1<=t0)return vec4(0,0,0,1);

  float mu=dot(rd,sunDir);
  float humid=cloudHumidity();
  float phase0=.16+.34*hg(mu,.72)+.05*hg(mu,.90)+.15*hg(mu,-.28)+humid*.05*hg(mu,.80);
  float phase1=.25+.22*hg(mu,.40);
  float phase2=.24+.06*mu;
  float phase3=.095;
  float backlit=smoothstep(.03,.91,-mu);

  float orbitFactor=orbitalMode?1.:smoothstep(20.,60.,cameraAltitudeKm);
  float shellSpan=t1-t0;
  float orbitStep=max(shellSpan/9.,.14);

  vec3 slate=mix(skyLight,overcastSky(1.),.48)*vec3(.78,.93,1.18);
  float nearWater=1.-smoothstep(.2,1.6,cloudBase-waterLevel);
  vec3 groundLight=bounce*mix(vec3(1),vec3(.78,.94,1.16),.72*nearWater);

  float transmittance=1.;
  vec3 light=vec3(0);
  float weight=0.,weightedT=0.;

  float initBase=cloudStep(t0,stepScale);
  float initStep=orbitalMode?min(initBase,orbitStep):mix(initBase,min(initBase,orbitStep),orbitFactor);
  float emptyStride=mix(CLOUD_EMPTY_STRIDE,1.2,orbitFactor);
  float startJitter=fract(voxelDither.x+.5+jitter*.25);
  float t=t0+initStep*emptyStride*startJitter;

  float lastWeatherT=-1e9;
  OrbitalWeather cachedOw;
  cachedOw.coverMod=1.;
  cachedOw.swirlOffset=vec3(0);
  float cachedMidShadow=1.;
  float cachedMidT=-1e9;
  float lastTau=1.5;

  bool fastRefl=stepScale>1.35;
  int maxSteps=fastRefl?18:CLOUD_MAX_STEPS;
  int sunSteps=fastRefl?1:CLOUD_SUN_STEPS;

  for(int i=0;i<CLOUD_MAX_STEPS;i++){
    if(i>=maxSteps||t>=t1)break;
    float baseDs=cloudStep(t,stepScale);
    float ds=orbitalMode?min(baseDs,orbitStep):mix(baseDs,min(baseDs,orbitStep),orbitFactor);
    vec3 p=ro+rd*t;
    float altKm=pointAltitudeKm(p);

    float seen=1.;
    if(!orbitalMode){
      seen=exp(-(RAYLEIGH.g*airPath(ro,rd,t,RAYLEIGH_FALLOFF)+MIE*airPath(ro,rd,t,MIE_FALLOFF))*haze);
      if(seen<CLOUD_HAZED_OUT)break;
    }

    vec3 u=normalize(p-EARTH_CENTER);
    vec3 ecefHere=localDirToEcef(u);
    if(cameraAltitudeKm>20.&&t-lastWeatherT>max(shellSpan*.4,18.)){
      cachedOw=sampleOrbitalWeather(ecefHere);
      lastWeatherT=t;
    }

    float fp=max(t*cone,fastRefl?.045:ds*.04);
    LowBodySample body=cloudBody(p,ecefHere,altKm,fp,cachedOw);
    if(body.density<=0.){
      t+=ds*emptyStride;
      continue;
    }

    float cavity;
    float d=cloudDetail(p,ecefHere,altKm,body,fp,cachedOw,cavity);
    if(d>.002){
      float h=body.h;
      float under=1.-smoothstep(0.,.28,h);
      float farFade=orbitalMode?1.:(1.-smoothstep(CLOUD_FAR_KM*.38,CLOUD_FAR_KM*.78,t));
      float hazeMask=orbitalMode?1.:smoothstep(CLOUD_HAZED_OUT,.50,seen);
      float dark=body.darkness;
      float extScale=mix(1.,.26,orbitFactor);
      float sigma=d*CLOUD_EXTINCTION*body.extScale*extScale*hazeMask*farFade*(1.+.28*dark*under);

      if(!fastRefl&&(cloudAc.x>.004||cloudAs.x>.004)&&t<95.&&(t-cachedMidT>max(16.,t*.20))){
        cachedMidShadow=midLayerShadow(p);
        cachedMidT=t;
      }

      float tau=transmittance>.24?sunOpticalDepth(p,fract(lightJitter+float(i)*.618),t,sunSteps,cachedOw)*.86:lastTau;
      lastTau=tau;
      float sunElev=mix(sunDir.y,dot(u,sunDir),smoothstep(18.,80.,t+cameraAltitudeKm));
      float lowSun=1.-smoothstep(.08,.50,sunElev);
      vec3 localSun=cloudSunAtElev(altKm,sunElev)*cachedMidShadow;
      vec3 topSun=localSun*mix(vec3(1.),vec3(1.06,1.01,.93),lowSun*smoothstep(.25,.85,h));
      vec3 liningColour=localSun*mix(vec3(1),vec3(1.14,.88,.64),lowSun);
      float liningPhase=hg(mu,.91)*(.018+.048*lowSun);

      float open=sat(h*1.18);
      float powder=mix(1.,sat(1.-exp(-d*4.8)),.68*(1.-backlit)*(1.-.65*orbitFactor)*(.35+.65*body.rough));
      float single=phase0*exp(-tau)*powder;
      float multiple=phase1*exp(-tau*.38)+phase2*exp(-tau*.13)+phase3*exp(-tau*.038);

      vec3 multiNeutral=vec3(dot(localSun,vec3(.2126,.7152,.0722)));
      vec3 multipleColour=mix(localSun,multiNeutral*mix(vec3(.88,.94,1.08),vec3(.94,.98,1.08),body.iceTop),.46);
      float baseShade=1.-under*(.44+.36*dark);

      float dayFactor=smoothstep(-.10,.18,sunElev);
      vec3 localSky=mix(skyLight*vec3(.88,.96,1.14),mix(vec3(.004,.008,.018),skyLight*.44,dayFactor),orbitFactor);
      float skyOcc=exp(-d*(1.-h)*1.05)*(.58+.42*cavity);
      vec3 fill=localSky*(.05+.12*h+(.18+.42*h)*open)*skyOcc+groundLight*(.15+.18*(1.-h))*(1.-orbitFactor*.75);
      float shoulder=mix(1.,.54*mix(.46,1.,open)+.08,backlit);

      float billowKeep=1.-smoothstep(CLOUD_BILLOW_FADE_NEAR,CLOUD_BILLOW_FADE_FAR,fp);
      float cavityContrast=sat((cavity-.5)*1.45+.5);
      float lobe=mix(1.,.48+1.04*cavityContrast,smoothstep(.04,.30,h)*body.rough*billowKeep);

      vec3 coolFill=slate*under*(.13+.15*dark)*(1.-orbitFactor*.7);
      float rim=smoothstep(.02,.24,d)*(1.-smoothstep(.24,.74,d));
      vec3 lining=liningColour*liningPhase*rim*exp(-tau*.55)*(1.-orbitFactor*.65)*smoothstep(.35,.85,body.rough);

      vec3 atmoRad=(topSun*single+multipleColour*multiple*baseShade+fill+coolFill)*shoulder*lobe+lining;
      float orbitNdl=max(dot(u,sunDir),0.);
      vec3 orbitRad=vec3(.93,.95,.98)*(localSun*orbitNdl*(.30+.50*exp(-tau*.42))+localSky*.58);
      vec3 radiance=mix(atmoRad,orbitRad,orbitFactor*.74);

      float stepT=exp(-sigma*ds);
      float absorbed=transmittance*(1.-stepT);
      light+=radiance*absorbed;
      weight+=absorbed;weightedT+=absorbed*t;
      transmittance*=stepT;
      if(transmittance<CLOUD_OPAQUE)break;
    }
    t+=ds;
  }
  if(weight>0.)depth=weightedT/weight;
  return vec4(light,transmittance);
}

/**
 * Evaluates and depth-sorts all three spherical cloud altitude bands (low/vertical, mid, high)
 * into premultiplied hazed radiance (rgb) and combined transmittance (a).
 */
vec4 evaluateAllClouds(
  vec3 ro,vec3 rd,float tEnd,vec3 air,float jitter,float stepScale,float cone,
  bool applyHaze,bool orbitalMode,out float sunSeen
){
  sunSeen=1.;
  if(cloudGlobalCover<=.004)return vec4(0,0,0,1);

  bool belowLow=pointAltitudeKm(ro)<cloudBase;
  float tLow=tEnd;
  vec4 lowCol=traceLowClouds(ro,rd,tEnd,jitter,stepScale,cone,orbitalMode,tLow);
  float tMid=-1.;
  vec4 midCol=(belowLow&&lowCol.a<=CLOUD_OPAQUE)?vec4(0,0,0,1):evalMidLayer(ro,rd,tEnd,cone,orbitalMode,tMid);
  float tHigh=-1.,highSun=1.;
  vec4 highCol=(belowLow&&lowCol.a*midCol.a<=CLOUD_OPAQUE)?vec4(0,0,0,1):evalHighLayer(ro,rd,tEnd,cone,orbitalMode,tHigh,highSun);

  float totalTrans=lowCol.a*midCol.a*highCol.a;
  sunSeen=lowCol.a*midCol.a*highSun;
  if(totalTrans>.999)return vec4(0,0,0,1);

  vec4 c0=lowCol,c1=midCol,c2=highCol;
  float d0=lowCol.a<.999?tLow:-1.;
  float d1=midCol.a<.999?tMid:-1.;
  float d2=highCol.a<.999?tHigh:-1.;
  if(d0<d1){vec4 tc=c0;c0=c1;c1=tc;float td=d0;d0=d1;d1=td;}
  if(d1<d2){vec4 tc=c1;c1=c2;c2=tc;float td=d1;d1=d2;d2=td;}
  if(d0<d1){vec4 tc=c0;c0=c1;c1=tc;float td=d0;d0=d1;d1=td;}

  // Composite back-to-front (d0 >= d1 >= d2) and apply aerial perspective once at the opacity-weighted depth.
  vec3 light=vec3(0);
  float wSum=0.,wDepth=0.,remA=1.;
  if(d2>0.&&c2.a<.999){float op=remA*(1.-c2.a);wSum+=op;wDepth+=op*d2;remA*=c2.a;}
  if(d1>0.&&c1.a<.999){float op=remA*(1.-c1.a);wSum+=op;wDepth+=op*d1;remA*=c1.a;}
  if(d0>0.&&c0.a<.999){float op=remA*(1.-c0.a);wSum+=op;wDepth+=op*d0;remA*=c0.a;}

  if(d0>0.&&c0.a<.999)light=light*c0.a+c0.rgb;
  if(d1>0.&&c1.a<.999)light=light*c1.a+c1.rgb;
  if(d2>0.&&c2.a<.999)light=light*c2.a+c2.rgb;

  vec4 combined=vec4(light,totalTrans);
  if(!applyHaze||wSum<=1e-4)return combined;
  return vec4(hazedVolume(combined,ro,rd,wDepth/wSum,air),totalTrans);
}

/**
 * Water-reflection cloud helper preserving traceClouds signature so water.ts stays untouched
 * while still reflecting all three cloud bands accurately.
 */
vec4 traceClouds(vec3 ro,vec3 rd,float tEnd,float jitter,float stepScale,float cone,out float depth){
  float tLow=tEnd;
  vec4 low=traceLowClouds(ro,rd,tEnd,jitter,stepScale,cone,false,tLow);
  float reflCone=max(cone*2.5,.012);
  float tMid=-1.;
  vec4 mid=low.a<=.08?vec4(0,0,0,1):evalMidLayer(ro,rd,tEnd,reflCone,false,tMid);
  float tHigh=-1.,highSun=1.;
  vec4 high=low.a*mid.a<=.08?vec4(0,0,0,1):evalHighLayer(ro,rd,tEnd,reflCone,false,tHigh,highSun);
  vec3 rgb=low.rgb+low.a*(mid.rgb+mid.a*high.rgb);
  float a=low.a*mid.a*high.a;
  float wLow=1.-low.a,wMid=low.a*(1.-mid.a),wHigh=low.a*mid.a*(1.-high.a);
  float wSum=wLow+wMid+wHigh;
  depth=wSum>1e-4?(wLow*tLow+wMid*max(tMid,0.)+wHigh*max(tHigh,0.))/wSum:tEnd;
  return vec4(rgb,a);
}
`;var _E=`
// ---------------------------------------------------------------- fog
/*
 * Fog is a cloud touching the surface. Cold, damp air fills the low ground up to an inversion: over water it starts
 * at the water surface, on land at the ground, and its top lies about Fog top above the water, or above the valley
 * floor where no water lies below. Slopes and peaks rise out of it. The weather shapes it (fogWeather): the sun burns
 * it from the top and off the land first, wind breaks it into streaks and pushes it up the walls it blows against,
 * cold air raises steam off the water, and a calm clear night pools it in every hollow.
 */

/** Height (km) of a point above sea level on the curved Earth; the march works in the camera's flat frame. */
float fogAltitude(vec3 p){return p.y+earthDrop(length(p.xz));}

/** Floor (km) that the cold air pools on: the water, or the valley floor; on a calm clear night each hollow's floor. */
float fogBase(vec2 xz){
  vec2 floors=textureLod(valleyFloorTex,xz/tileSize,0.).rg;
  return max(waterLevel,mix(floors.x,floors.y,fogWeather.w));
}

/**
 * Depth (km) of the soft top, over which density fades to nothing: fixed, so that Fog top moves the top without
 * changing the density under it; deeper and more ragged where the sun burns it, and never most of a thin layer.
 */
float fogSoftTop(){return min(FOG_SOFT_KM*mix(1.,FOG_SOFT_BURNT_GAIN,fogWeather.x),fogHeight*FOG_SOFT_MAX_SHARE);}

/** Highest the fog top can rise over its floor (km), set once per ray by traceFog from fogReachInWeather. */
float fogReach;

/** The highest lump in the most sheltered valley, on a windward wall, with a billow on top. */
float fogReachInWeather(){
  float rise=FOG_TOP_HIGH*FOG_SHELTER_GAIN+fogWeather.y*(1.-.5*fogWeather.x)*FOG_UPSLOPE;
  return fogHeight*rise+FOG_BILLOW_LIFT*fogSoftTop();
}

/** Highest the fog can reach over a plan point (km): where a ray stays above it, it meets no fog. */
float fogCeiling(vec2 xz){return max(fogBase(xz)+fogReach,waterLevel+FOG_STEAM_KM*3.);}

/** Contrast about the middle of a noise value: the noise's narrow bell gives too little swing for tops and gaps. */
float fogContrast(float n){return sat((n-.5)*2.4+.5);}

/** The fog over one plan point. */
struct FogColumn{
  float ground;
  float top;
  float land;
  float shelter;
  float lumps;
};

/** A plan point drifted with the wind, for the fog's noise. */
vec2 fogDrift(vec2 xz){return xz+cloudShift*FOG_DRIFT;}

/**
 * The fog over a plan point above its floor (base, km): the surface under it (ground or water, km), the fog top
 * (km), how much it is land and not water or shore (0..1), how sheltered it is (0..1), and the plan noise of the top.
 * The top is uneven: lumps, thicker in sheltered valleys, lower where the sun and the wind work on it, and higher on
 * walls that face the wind.
 */
FogColumn fogColumn(vec2 xz,float base,float footprint){
  FogColumn c;
  vec2 uv=xz/tileSize,q=fogDrift(xz);
  float burn=fogWeather.x,wind=fogWeather.y;
  c.ground=max(baseHeight(xz),waterLevel);
  c.land=smoothstep(0.,FOG_SHORE_KM,c.ground-waterLevel);
  // The valley's sides, a few km wide: how high they stand tells the shelter, and their slope the upslope flow.
  float sides=textureLod(heightTex,uv,FOG_TERRAIN_MIP).r;
  c.shelter=smoothstep(0.,FOG_SHELTER_KM,sides-base);
  vec4 bank=planarNoise(q,FOG_BANK_KM,.63,footprint);
  c.lumps=fogContrast(bank.g*.6+bank.b*.4);
  float rise=mix(FOG_TOP_LOW,FOG_TOP_HIGH,c.lumps)*mix(.8,FOG_SHELTER_GAIN,c.shelter);
  rise*=1.-burn*(.2+.3*c.land);
  rise*=1.-.25*wind*(1.-c.shelter);
  // Light air barely lifts the fog: the slope is read only from a breeze up, and its effect fades in from there.
  float upslope=wind*(1.-.5*burn)*smoothstep(FOG_UPSLOPE_FROM,FOG_UPSLOPE_FULL,wind);
  if(upslope>0.){
    float e=FOG_SLOPE_KM/tileSize;
    vec2 grade=vec2(textureLod(heightTex,uv+vec2(e,0.),FOG_TERRAIN_MIP).r-sides,textureLod(heightTex,uv+vec2(0.,e),FOG_TERRAIN_MIP).r-sides)/FOG_SLOPE_KM;
    rise+=upslope*FOG_UPSLOPE*smoothstep(0.,.35,dot(grade,fogWind));
  }
  c.top=base+fogHeight*rise;
  return c;
}

/**
 * Fog at a point: density (x, 1 = the densest the Fog setting gives), height in the fog (y: 0 at the surface,
 * 1 at the top) and the depth of fog above the point (z, km), which the sun crosses to reach it.
 * Density is a smooth function of the height above the surface and below an uneven, billowing top:
 * no veils at fixed heights, no flat ceiling, so no bands or straight cut lines on slopes.
 */
vec3 fogDensity(vec3 p,float footprint){
  float y=fogAltitude(p);
  float base=fogBase(p.xz);
  bool steaming=fogWeather.z>0.&&y<waterLevel+FOG_STEAM_KM*3.;
  if(y>base+fogReach&&!steaming)return vec3(0);
  vec2 q=fogDrift(p.xz);
  FogColumn c=fogColumn(p.xz,base,footprint);
  float above=max(y-c.ground,0.);
  float soft=fogSoftTop();
  float below=c.top-y;
  float d=0.;
  if(below>-soft){
    // Billows in all three directions make the top soft and uneven, and keep the inside from being one even cream.
    vec4 billow=ditheredNoise(vec3(q.x,y,q.y),FOG_BILLOW_KM,footprint);
    below+=(billow.g-.5)*soft*FOG_BILLOW_LIFT*2.;
    d=smoothstep(0.,soft,below);
    // Densest near the surface and thinner above it, on a fixed scale: Fog top moves the top, not the density.
    d*=mix(FOG_DECAY_FLOOR,1.,exp(-above/FOG_DECAY_KM));
    d*=mix(.7,1.15,billow.r);
  }
  if(d>0.){
    float wind=fogWeather.y;
    // Gaps: still nights close the fog up and sheltered valleys keep it; wind tears it into streaks along itself,
    // and the sun opens it over the land first.
    vec2 across=vec2(-fogWind.y,fogWind.x);
    vec2 streak=vec2(dot(q,fogWind)*mix(1.,FOG_STREAK_STRETCH,wind),dot(q,across));
    float field=fogContrast(planarNoise(streak,FOG_GAP_KM,.27,footprint).g*.7+c.lumps*.3);
    float cover=FOG_COVER+.3*fogWeather.w+.15*c.shelter-.45*wind-.35*fogWeather.x*c.land;
    d*=smoothstep(-.25,.25,field-(1.-cover));
    d*=1.-FOG_LAND_BURN*fogWeather.x*c.land;
  }
  // Steam: where cold air lies over warmer water, wisps rise off the surface in thin columns.
  if(steaming&&c.land<1.){
    float rise=y-waterLevel;
    vec4 wisp=ditheredNoise(vec3(q.x,(rise-fogPhase*FOG_STEAM_RISE)*.35,q.y),FOG_STEAM_WISP_KM,footprint);
    d+=fogWeather.z*(1.-c.land)*exp(-max(rise,0.)/FOG_STEAM_KM)*smoothstep(.45,.75,wisp.g)*FOG_STEAM_DENSITY;
  }
  // Breathing: patches swell and thin in turn over tens of seconds, each at its own phase.
  d*=1.+FOG_BREATH*sin(fogPhase+c.lumps*6.2832);
  return vec3(d,sat(above/max(c.top-c.ground,soft)),max(c.top-y,0.));
}

/**
 * Share of the sun that reaches a point of the fog (its height above sea level in y): ridges shade it, which cuts shafts and shadows into the banks.
 * A ridge's shadow in fog is a soft glow-and-dim, never a wedge: the edge widens with the distance to the ridge,
 * is smeared sideways by a different jitter for every sample, and the shade is never black, since the fog around
 * it scatters light in.
 */
float fogSunlight(vec3 p){
  float up=sunRise();
  if(up<=0.)return 0.;
  float vis=1.;
  for(int i=0;i<3;i++){
    float reach=i==0?.2:i==1?.7:2.1;
    vec3 smear=vec3(fract(lightJitter*7.31+float(i)*.382)-.5,0.,fract(lightJitter*3.77+float(i)*.618)-.5)*reach*FOG_SHADOW_SMEAR;
    vec3 q=p+sunDir*reach+smear;
    vis*=smoothstep(-.04*reach,.1*reach,q.y-baseHeight(q.xz));
  }
  vis*=farRidgeVisibility(p);
  return mix(FOG_SHADOW_FLOOR,1.,vis)*up;
}

/**
 * Sky colour at the horizon toward a ray: warm around the sun, as the sky is. Fog is lit by the air around it,
 * so a ray that looks down at the water must not take the colour of the dark ground below the horizon.
 */
vec3 fogHorizonAir(vec3 rd){
  vec3 along=normalize(vec3(rd.x,0.,rd.z)+vec3(1e-4,0.,0.));
  float a=max(0.,1.-dot(along,sunDir));
  return horizon+sunColor*halo*(.028*exp(-4.9*a)+.152*exp(-30.*a));
}

/**
 * Light of the fog: the beam scattered all round and strongly forward, so that fog
 * glows toward the sun, over pale skylight that is bluer in shade. Its top sees more sky than its floor.
 */
vec3 fogLight(vec3 rd,vec3 air,float sunVis,float u){
  float mu=dot(rd,sunDir);
  vec3 beam=sunColor*sunVis*(.1+.15*hg(mu,.7)+.04*hg(mu,-.25));
  vec3 grey=vec3(dot(air,vec3(.2126,.7152,.0722)));
  vec3 ambient=mix(grey,air,.55)*.5+skyLight*.25+bounce*.25;
  return (beam+ambient*(.55+.45*u))*FOG_LIGHT_SCALE;
}

float cloudShadow(vec3 p);

/** Extinction (per km) at density 1: the Fog setting is how thick the fog is, which is how far one sees in it. */
float fogExtinction(){return FOG_EXTINCTION*fog*(FOG_LINEAR_SHARE+(1.-FOG_LINEAR_SHARE)*fog);}

/**
 * Fog in front of the eye up to tEnd: light (premultiplied) and transmittance, and its mean depth (km).
 * Scouts first find the stretches of the ray that lie under the fog ceiling (the crossings are interpolated
 * between them), and the steps go into those stretches only, so thin fog far away still gets its samples.
 * The scouts move with every sample, so a thin layer that falls between them in one sample is found in the next.
 * Steps grow with the square of the distance into the fog, so near wisps keep their shape and far banks are met.
 */
vec4 traceFog(vec3 ro,vec3 rd,float tEnd,vec3 air,out float depth){
  depth=tEnd;
  if(fog<=0.)return vec4(0,0,0,1);
  fogReach=fogReachInWeather();
  float tMax=min(tEnd,FOG_FAR);
  float scoutShift=fract(lightJitter*5.17+.61);
  float spanStart[FOG_SCOUTS+1],spanLength[FOG_SCOUTS+1];
  float inside=0.,tBefore=0.,gapBefore=0.;
  for(int i=0;i<=FOG_SCOUTS+1;i++){
    float u=i==0?0.:i>FOG_SCOUTS?1.:(float(i-1)+scoutShift)/float(FOG_SCOUTS);
    float t=tMax*u*u;
    vec3 p=ro+rd*t;
    float gap=fogAltitude(p)-fogCeiling(p.xz);
    if(i>0){
      // The part of this span under the ceiling, widened a little: the ceiling is not straight between scouts.
      float lo=tBefore,hi=t;
      bool clear=gap>=0.&&gapBefore>=0.;
      if(!clear&&(gapBefore<0.)!=(gap<0.)){
        float crossing=mix(tBefore,t,gapBefore/(gapBefore-gap));
        if(gapBefore<0.)hi=crossing;else lo=crossing;
      }
      float pad=(t-tBefore)*FOG_SCOUT_PAD;
      lo=max(tBefore,lo-pad);hi=clear?lo:min(t,hi+pad);
      spanStart[i-1]=lo;spanLength[i-1]=hi-lo;
      inside+=hi-lo;
    }
    tBefore=t;gapBefore=gap;
  }
  if(inside<=0.)return vec4(0,0,0,1);
  float start=fract(lightJitter*7.13+.29);
  float extinction=fogExtinction();
  float transmittance=1.,weight=0.,weightedT=0.;
  vec3 gathered=vec3(0);
  vec3 fogAir=mix(air,fogHorizonAir(rd),.7);
  float cloudShade=-1.;
  int span=0;
  float spanEnd=spanLength[0];
  // Fewer steps while the camera moves: the picture is rough anyway, and the fog is a costly layer.
  int steps=quality==0?FOG_STEPS_MOTION:FOG_STEPS;
  for(int i=0;i<FOG_STEPS;i++){
    if(i>=steps)break;
    float u=(float(i)+start)/float(steps);
    // Distance into the fog stretches, then the span it falls in and the distance along the ray.
    float s=inside*u*u;
    while(s>spanEnd&&span<FOG_SCOUTS){span++;spanEnd+=spanLength[span];}
    float t=spanStart[span]+spanLength[span]-(spanEnd-s);
    float ds=inside*2.*u/float(steps);
    vec3 p=ro+rd*t;
    // One sample stands for the whole step, so detail finer than the step is filtered out, not sampled.
    vec3 fogHere=fogDensity(p,max(t*pixelAngle,ds*FOG_STEP_FILTER));
    float d=fogHere.x;
    if(d<=.001)continue;
    float sigma=d*extinction;
    float stepT=exp(-sigma*ds);
    float absorbed=transmittance*(1.-stepT);
    float beam=0.;
    if(d>.02){
      // Cloud shade varies over kilometres, so it is read once per ray, at the first lit point of the fog.
      if(cloudShade<0.)cloudShade=mix(FOG_CLOUD_SHADE,1.,cloudShadow(p));
      // The sun reaches the point through the fog above it: the fog is bright at its top and dim deep down.
      float sunPath=min(fogHere.z/max(sunDir.y,FOG_SUN_SLANT_MIN),FOG_SUN_PATH_MAX_KM);
      beam=fogSunlight(vec3(p.x,fogAltitude(p),p.z))*exp(-sunPath*sigma*FOG_SELF_SHADE)*cloudShade;
    }
    gathered+=fogLight(rd,fogAir,beam,fogHere.y)*absorbed;
    weight+=absorbed;weightedT+=absorbed*t;
    transmittance*=stepT;
    if(transmittance<.01)break;
  }
  if(weight>0.)depth=weightedT/weight;
  return vec4(gathered,transmittance);
}
`;var ZE=`
/**
 * Skylight on a surface: under thick overcast decks the sky desaturates and dims realistically
 * (never brightening the terrain above clear sky).
 */
vec3 overcastSky(float cover){
  float overcast=max(cloudSunDiffusion,smoothstep(.55,.95,cloudGlobalCover)*cloudAmbientCut*1.4);
  float veil=sat(max(.22*(1.-cover),overcast*.85));
  vec3 lit=mix(skyLight,skyLight*.55+horizon*.55,veil);
  float lumLit=dot(lit,vec3(.2126,.7152,.0722)),lumSky=dot(skyLight,vec3(.2126,.7152,.0722));
  lit*=min(1.,1.15*lumSky/max(lumLit,1e-4));
  return mix(lit,vec3(dot(lit,vec3(.2126,.7152,.0722))),.68*veil)*(1.-cloudAmbientCut);
}

/**
 * Direct sun shadow from terrain or trees. Under diffusing sheets (As, St, Ns), shadows lose their crisp edge.
 */
float sunShadow(float shadow){return mix(shadow,1.,cloudSunDiffusion);}

/**
 * Density the sun's beam meets at a point inside the low/vertical cloud volume: uses the exact same
 * cloudBody as primary rays so every cloud casts a matching shadow directly onto terrain and water.
 */
float cloudShadowDensity(vec3 p,float altKm,float fp,OrbitalWeather ow){
  vec3 ecefHere=pointEcef(p);
  LowBodySample body=cloudBody(p,ecefHere,altKm,fp,ow);
  if(body.density<=0.)return 0.;
  float billowKeep=1.-smoothstep(CLOUD_BILLOW_FADE_NEAR,CLOUD_BILLOW_FADE_FAR,fp);
  float eroded=body.density;
  if(billowKeep>.02&&body.rough>.12){
    float scl=body.detailScale;
    vec3 bCoord=CLOUD_ROT3*sphereCloudCoord(normalize(ecefHere+ow.swirlOffset),altKm-body.h*.24+cloudEvolve*2.4,CLOUD_BILLOW_KM*scl);
    vec4 b=textureLod(noiseTex,bCoord,log2(max(fp*VOLUME_TEXELS/(CLOUD_BILLOW_KM*scl),1.)));
    float billow=b.g*.625+b.b*.25+b.a*.125;
    float edge=1.-smoothstep(0.,.6,body.density);
    eroded-=CLOUD_EDGE_ERODE*edge*sat((.62-billow)*2.4)*body.rough*billowKeep;
  }
  return sat(remap(eroded,.12,.88,0.,1.))*body.extScale;
}

/**
 * Share of the sun's beam the three cloud bands let through to world point p (1 = sunlit, ~0.06 = deep storm shade).
 */
float cloudShadow(vec3 p){
  if(cloudGlobalCover<=.004)return 1.;
  vec3 u=normalize(p-EARTH_CENTER);
  float sunElev=mix(sunDir.y,dot(u,sunDir),smoothstep(18.,80.,cameraAltitudeKm));
  if(sunElev<=.01)return 1.;

  float vis=highLayerShadow(p)*midLayerShadow(p);
  if(cloudTop<=cloudBase+.01)return vis;
  float pAlt=pointAltitudeKm(p);
  if(pAlt>=cloudTop)return vis;

  float thick=max(cloudTop-cloudBase,.25);
  float tRef=max(cloudBase+thick*.35-pAlt,0.)/max(sunElev,.14);
  OrbitalWeather ow=sampleOrbitalWeather(pointEcef(p+sunDir*tRef));

  float fp=max(CLOUD_SHADOW_FOOTPRINT_KM,cameraAltitudeKm*.012);
  bool fastOrbit=cameraAltitudeKm>25.;
  float d=0.;
  for(int i=0;i<2;i++){
    float frac=i==0?.24:.64;
    float targetAlt=cloudBase+thick*frac;
    float t=(targetAlt-pAlt)/max(sunElev,.12);
    if(t>0.)d+=cloudShadowDensity(p+sunDir*t,targetAlt,fp,ow);
  }
  return vis*mix(fastOrbit?.28:.06,1.,exp(-d*3.4));
}
`;var kE=`
// ---------------------------------------------------------------- shading
// Rock is textured in world space (3D noise), so cliffs do not stretch a ground projection.
const vec3 ROCK_DARK=vec3(.068,.065,.060), ROCK_LIGHT=vec3(.22,.21,.192);
const vec3 SCREE=vec3(.2,.195,.185);

/**
 * Sedimentary beds, the same ones the ledges follow. Returns the position
 * within the bed (x, 0 at its base) and the bed's own tone (y), both faded to
 * their mean once a pixel spans several beds.
 */
vec2 rockBeds(vec2 xz,float ground,float fp){
  float s=bedCoordinate(xz,ground);
  float tone=hashCell(ivec3(int(floor(s)),7,3),5u).x;
  float resolved=1.-smoothstep(.15,.6,fp/STRATA_KM);
  return mix(vec2(.5),vec2(fract(s),tone),resolved);
}

vec3 rockAlbedo(vec3 p,float fp,float drainage,vec2 beds){
  vec4 coarse=solidNoise(p,.6,fp);
  vec4 fine=solidNoise(p,.07,fp);
  vec4 grain=solidNoise(p,.006,fp);
  // Water stains run down the faces: noise squashed along the vertical.
  float stain=solidNoise(p*vec3(1,.2,1),.09,fp).g;
  float tone=coarse.r*.45+fine.g*.35+grain.b*.2;
  vec3 rock=mix(ROCK_DARK,ROCK_LIGHT,smoothstep(.3,.85,tone))*rockTint;
  rock*=mix(.7,1.25,beds.y);
  rock=mix(rock,rock*vec3(1.12,1.,.84),smoothstep(.55,.8,coarse.b)*.6);
  rock*=1.-.4*smoothstep(.55,.8,stain);
  // Crusts of lichen on the lower, damper rock.
  float lichen=smoothstep(.6,.8,fine.a)*(1.-smoothstep(treeLine,treeLine+.4,p.y));
  rock=mix(rock,vec3(.16,.15,.085),lichen*.45);
  return rock*mix(1.,.75,drainage);
}

/**
 * Lichen and moss that resolve only up close: pale grey-green crusts and
 * yellow-green map lichen in sharp-edged rosettes, orange crusts on the tops,
 * and moss on damp, upward faces below the tree line. Far away the rock keeps
 * its tone.
 */
vec3 weatheredRock(vec3 rock,vec3 p,vec3 n,float drainage){
  float fp=footprintAt(p);
  float resolved=1.-smoothstep(.0004,.004,fp);
  if(resolved<=0.)return rock;
  vec4 crust=solidNoise(p,.0018,fp);
  vec4 spread=solidNoise(p,.011,fp);
  float colonised=smoothstep(.35,.6,spread.g);
  float pale=smoothstep(.62,.68,crust.b)*colonised;
  float map=smoothstep(.7,.74,crust.a)*(1.-pale)*smoothstep(.3,.5,spread.b);
  float orange=smoothstep(.76,.8,crust.g)*smoothstep(.55,.85,n.y)*(1.-pale);
  float damp=sat(drainage*1.5+.2)*(1.-smoothstep(treeLine-.1,treeLine+.15,p.y));
  float moss=smoothstep(.5,.62,spread.r+n.y*.25-.1)*smoothstep(.35,.8,n.y)*damp;
  vec3 weathered=mix(rock,vec3(.34,.35,.3)*(.85+.3*crust.r),pale*.85);
  weathered=mix(weathered,vec3(.3,.33,.09),map*.8);
  weathered=mix(weathered,vec3(.42,.19,.04),orange*.75);
  weathered=mix(weathered,vec3(.04,.065,.018)*(.7+.6*crust.g),moss);
  return mix(rock,weathered,resolved);
}

/** Worley relief, rotated and mildly warped per octave so flat ground never shows a repeating lattice. */
vec4 noiseBump(vec3 p,vec3 n,float fp,float tile,float amp){
  vec3 slope=vec3(0);
  float cavity=0.;
  for(int i=0;i<6;i++){
    if(i>=3&&tile<fp*6.)break;
    float fade=1.-smoothstep(tile*.08,tile*.28,fp);
    if(fade>.005){
      float a=float(i)*1.17+tile*7.3;
      float c=cos(a),s=sin(a);
      vec3 q=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);
      vec2 u=q.xz/tile;
      q.xz+=tile*.48*vec2(sin(u.y*.61+a),sin(u.x*.53+a*1.7));
      float e=max(tile/VOLUME_TEXELS,fp);
      float lod=log2(max(fp*VOLUME_TEXELS/tile,1.));
      float h0=textureLod(noiseTex,q/tile,lod).g;
      vec3 dq=vec3(textureLod(noiseTex,(q+vec3(e,0,0))/tile,lod).g,
                   textureLod(noiseTex,(q+vec3(0,e,0))/tile,lod).g,
                   textureLod(noiseTex,(q+vec3(0,0,e))/tile,lod).g)-h0;
      vec3 g=vec3(c*dq.x-s*dq.z,dq.y,s*dq.x+c*dq.z);
      slope+=g/e*tile*amp*fade;
      if(i==0)cavity=(h0-.6)*fade;
    }
    tile*=.31;amp*=.8;
  }
  slope-=n*dot(slope,n);
  return vec4(normalize(n-slope),cavity);
}

// Joints in rock run mostly vertical, so the relief is stretched along the fall line.
vec4 rockBump(vec3 p,vec3 n,float fp){return noiseBump(p*vec3(1,.4,1),n,fp,.25,.13);}

// Foliage clumps a few metres across, deep enough to self-shade.
vec4 foliageBump(vec3 p,vec3 n,float fp){return noiseBump(p,n,fp,.022,.35);}

/** Sun light left after neighbouring crowns drawn as height: a short march toward the sun through the canopy. */
float canopyShadow(vec3 p,float density){
  if(sunDir.y<=0.||distance(p,eye)<TREE_MODEL_RANGE.x-.08)return 1.;
  float lit=1.;
  for(int i=1;i<=CANOPY_SHADOW_STEPS;i++){
    vec3 q=p+sunDir*(float(i)*CANOPY_SHADOW_STEP);
    float ground=baseHeight(q.xz);
    float top=ground+treeCanopy(vec3(q.x,ground,q.z),density).x;
    lit=min(lit,sat((q.y-top)/CANOPY_SHADOW_SOFTNESS+.5));
  }
  return lit;
}

#ifndef FOLIAGE_VOLUME
/** Albedo of a modelled plant by material and its own tone. */
#else
/** Albedo of a solid plant (wood or shrub) by material and its own tone. */
#endif
vec3 plantAlbedo(vec4 hit,vec3 p,float fp){
  float material=hit.y,tone=hit.w;
#ifndef FOLIAGE_VOLUME
  if(material==MAT_BARK||material==MAT_DEADWOOD){
    float furrows=solidNoise(p*vec3(1,.12,1),.0012,fp).g;
    vec3 bark=material==MAT_DEADWOOD?vec3(.2,.19,.175):vec3(.085,.07,.058);
    return bark*(.6+.6*furrows);
  }
  // Sprays of needles and leaves a hand or two across.
  float sprayNoise=solidNoise(p,.0011,fp).b;
  float spray=.75+.5*sprayNoise;
#endif /* ! FOLIAGE_VOLUME */
  if(material==MAT_SHRUB){
#ifndef FOLIAGE_VOLUME
    // Dark dwarf pine, brighter green alder, bluish juniper.
#else
    // Sprays of needles and leaves a hand or two across: dark dwarf pine, brighter green alder, bluish juniper.
    float spray=.75+.5*solidNoise(p,.0011,fp).b;
#endif
    // Hawthorn, willow-olive, grey juniper, russet heather; sunlit sprays blend naturally with meadow and forest edge.
    vec3 bush=tone<.35?vec3(.032,.048,.024):tone<.6?vec3(.048,.064,.028):tone<.82?vec3(.042,.054,.034):vec3(.062,.048,.034);
    return bush*spray*(.75+.5*sat(1.-hit.z));
  }
#ifndef FOLIAGE_VOLUME
  float species=material==MAT_LARCH?LARCH:material==MAT_LEAVES?BROADLEAF:SPRUCE;
  float tips=sat(smoothstep(.3,.75,sprayNoise)+.4*(1.-hit.z))*(1.-.7*hit.z);
  return crownColour(species,tone,tips)*spray*standTint(p.xz);
#else
  float furrows=solidNoise(p*vec3(1,.12,1),.0012,fp).g;
  vec3 bark=material==MAT_DEADWOOD?vec3(.2,.19,.175):vec3(.085,.07,.058);
  return bark*(.6+.6*furrows);
#endif
}

/**
 * A modelled tree or shrub hit as a surface (with volume crowns, only wood and
 * shrubs). Needles face every way, so the sun wraps around the crown; deep
 * inside it only sky light from the gaps arrives, and larch and leaves glow
 * when the sun is behind them.
 */
vec3 shadeVegetation(vec3 p,vec3 rd,Plot plot,PlantProbe plants){
  vec4 hit=plants.hit;
  vec3 n=plants.normal;
  vec3 albedo=plantAlbedo(hit,p,footprintAt(p));
  bool wood=hit.y==MAT_BARK||hit.y==MAT_DEADWOOD;
  float cover=cloudShadow(p);
  float sunVis=sunShadow(textureLod(shadowTex,p.xz/tileSize,0.).r)*cover*plants.shade;
  vec3 sky=overcastSky(cover);
  float lowness=1.-sat((p.y-plot.ground)/TREE_HEIGHT);
  float woods=forestDensity(p.xz,plot.ground,plot.normal.y);
  float occlusion=surfaceAt(p.xz).z*mix(1.,.3,hit.z)*mix(1.,.5,woods*lowness);
  float wrap=wood?0.:.2;
  float ndl=sat((dot(n,sunDir)+wrap)/(1.+wrap));
  vec3 light=sunColor*ndl*sunVis
    +sky*occlusion*(.62+.6*n.y)
    +bounce*occlusion*(.6-.4*n.y);
  vec3 color=albedo*light;
#ifndef FOLIAGE_VOLUME
  if(!wood){
    float through=hit.y==MAT_NEEDLES?.15:hit.y==MAT_SHRUB?.25:.6;
    color+=albedo*sunColor*sunVis*pow(sat(dot(rd,sunDir)),3.)*through*(1.-.5*hit.z);
  }
#else
  if(!wood)color+=albedo*sunColor*sunVis*pow(sat(dot(rd,sunDir)),3.)*.25*(1.-.5*hit.z);
#endif
  return color;
}

#ifdef FOLIAGE_VOLUME
/**
 * Light of the foliage a camera ray passed through, seen through the air in
 * front of it (premultiplied by the foliage opacity). The plants' shadow march
 * started in the foliage, so it holds the shade of the crown itself: the side
 * toward the sun is lit, and light glows through larch and leaves against it.
 */
vec3 foliageLight(vec3 ro,vec3 rd,PlantProbe plants,vec3 air){
  FoliageView view=plants.view;
  float d=foliageDistance(view);
  vec3 p=ro+rd*d;
  float ground=groundHeight(p.xz,d);
  // Same sky as the solid crowns and the ground: under cloud the whole overcast dome is the light, not the
  // clear zenith's skylight alone, which left volume crowns near-black against the lit slopes behind them.
  float cover=cloudShadow(p);
  float sunVis=sunShadow(textureLod(shadowTex,p.xz/tileSize,0.).r)*cover*plants.shade;
  vec3 sky=overcastSky(cover);
  float lowness=1.-sat((p.y-ground)/TREE_HEIGHT);
  float occlusion=surfaceAt(p.xz).z*mix(1.,.6,lowness);
  float mu=dot(rd,sunDir);
  vec3 light=sunColor*sunVis*(view.reflects*(1.25-.5*mu)+view.glows*pow(sat(mu),3.))
    +view.skyLit*occlusion*(sky*1.1+bounce*.4);
  AirLayer a=airBetween(ro,rd,d,air);
  return light*a.transmit+a.glow*(1.-view.transmittance);
}

#endif
`;var WE=`
/**
 * Where flowers grow (0..1): sunny meadow patches, damp hollows and field margins shaped by light and moisture.
 * Suppressed inside dense woods; the Flowers slider scales density and variety, never stain size.
 */
float flowerDrift(vec2 xz,float fp,vec4 broad,float ground,float drainage,float woods){
  if(flowers<=0.)return 0.;
  float openLight=1.-smoothstep(.22,.62,woods);
  float lowland=1.-smoothstep(treeLine-.1,treeLine+.1,ground);
  float moistPref=.45+.55*smoothstep(.08,.52,drainage+.25*broad.b);
  float colony=smoothstep(.42,.70,detailNoise(xz,.032,.51,fp).g);
  float clumps=smoothstep(.38,.68,detailNoise(xz,.009,.53,fp).b);
  float density=1.-exp(-flowers*.85);
  return sat(density*openLight*lowland*moistPref*(.18+.82*colony)*(.35+.65*clumps));
}

/**
 * Share of the ground under blossom: plant-scale heads and tiny clusters up close.
 * Beyond plant resolution the share falls to a subtle natural meadow mean (~2.5%), never painted colour stains.
 */
float flowerCover(vec2 xz,float fp,vec4 broad,float ground,float drainage,float woods){
  float drift=flowerDrift(xz,fp,broad,ground,drainage,woods);
  if(drift<=0.)return 0.;
  float heads=smoothstep(.54,.68,detailNoise(xz,.0013,.55,fp).a);
  float cluster=smoothstep(.44,.66,detailNoise(xz,.0055,.49,fp).g);
  float resolved=1.-smoothstep(.000018,.00009,fp);
  float nearBlossom=heads*(.45+.55*cluster)*min(flowers,1.8)*.58;
  float farMean=.022*min(flowers,1.6);
  return sat(drift*mix(farMean,nearBlossom,resolved));
}

/** Natural wildflower palette at plant-colony scale: mostly meadow white daisies and buttercup gold, muted rose-clover and rare blue accents. */
vec3 petalField(vec2 xz,float fp,vec4 fine){
  vec4 mixN=detailNoise(xz,.0085,.71,fp);
  vec4 micro=detailNoise(xz,.0022,.39,fp);
  float pick=fract(mixN.r*.75+micro.g*.45+fine.a*.25);
  float variety=smoothstep(.25,1.4,flowers);
  vec3 petal=mix(FLOWER_WHITE,FLOWER_GOLD,smoothstep(.42,.62,pick));
  float clover=smoothstep(.76-.10*variety,.86-.06*variety,mixN.b)*smoothstep(.45,.75,micro.r);
  petal=mix(petal,FLOWER_CLOVER,clover*.65);
  float blue=smoothstep(.88-.05*variety,.95-.03*variety,micro.a)*variety;
  return mix(petal,FLOWER_BLUE,blue*.55);
}

/**
 * Meadow structure at three scales, all from fields that already exist: patches of lush and
 * dry turf some tens of metres across (hollows hold the green), tussocks a few metres across with
 * bare soil between them (the same noise that raises them in microRelief), and the blades.
 */
struct Sward{float green;float density;float tall;float tone;float lit;};

Sward swardField(vec2 xz,float fp,float drainage,vec4 broad){
  float pasture=detailNoise(xz,2.4,.19,fp).g;
  float blotch=detailNoise(xz,.14,.05,fp).g;
  float tufts=detailNoise(xz,.012,.27,fp).g;
  float tussock=detailNoise(xz,.0065,.43,fp).g;
  // Greenery saturates gently so natural dry rises and moisture gradients always survive.
  float lush=1.-exp(-greenery*.72);
  Sward sw;
  float far=smoothstep(.00004,.0006,fp);
  sw.green=sat(.28+lush*.46+(broad.g*.5+pasture*.5-.48)*1.5*(1.-.3*far)+(blotch-.48)*1.4*(1.-.5*far)+drainage*.52*(1.-.3*far)+(tufts-.48)*.95*(1.-.85*far));
  float clump=smoothstep(.12,.38,tussock*.6+(tufts-.48)*.85+(blotch-.48)*.75+.2);
  sw.density=.62+.38*sat(clump*(.7+.3*sw.green)+.3*sw.green);
  sw.density=mix(.88,sw.density,1.-smoothstep(.00006,.00035,fp));
  sw.tall=(.5+.85*smoothstep(.36,.68,tussock))*(.75+.5*sw.green);
  sw.tone=mix(tufts,.48,far);
  float crowns=detailNoise(xz,.0023,.53,fp).g*.62+detailNoise(xz,.00373,.57,fp).g*.38;
  float resolved=1.-smoothstep(.000015,.00012,fp);
  float crown=smoothstep(.26,.64,crowns);
  float knoll=1.-smoothstep(.05,.5,drainage);
  sw.density*=mix(1.,.70+.38*crown,resolved);
  sw.green=sat(sw.green-(crowns-.5)*.32*resolved-knoll*.18*resolved);
  sw.tone=mix(sw.tone,.32+.52*crowns,resolved*.72);
  sw.tall*=mix(1.,.5+.9*crown,resolved);
  sw.lit=mix(.5,crown,resolved);
  return sw;
}

/** Physically balanced natural turf colour: olive-meadow lush, warm straw dry, upland olive; never neon. */
vec3 swardColour(float green,float alpine,float tone){
  vec3 lush=vec3(.062,.084,.036),dry=vec3(.145,.128,.072),high=vec3(.096,.090,.054);
  return mix(mix(dry,lush,green),high,alpine)*(.76+.48*tone);
}

const vec3 SOIL=vec3(.088,.072,.050);

/** Mean colour of the sward: turf over bare soil between the tussocks. */
vec3 swardAlbedo(Sward sw,float alpine,vec4 fine,vec4 broad){
  vec3 turf=swardColour(sw.green,alpine,sw.tone)*(.86+.28*fine.g*broad.a);
  return mix(SOIL,turf,smoothstep(.08,.5,sw.density));
}

vec3 grassAlbedo(Sward sw,vec2 xz,float fp,float ground,float drainage,float woods,float alpine,vec4 broad,vec4 fine){
  vec3 grass=swardAlbedo(sw,alpine,fine,broad);
  return mix(grass,petalField(xz,fp,fine),flowerCover(xz,fp,broad,ground,drainage,woods));
}

/**
 * Lowland countryside land-cover mosaic: crops, ripening grain, plowed fallow loam, hay meadows,
 * grazed pasture, riparian sedge along drainage lines, rural tracks, and hedgerow verges.
 * Returns rgb albedo and alpha = grass-blade allowance (0 on bare fallow/roads, 1 on turf/crops).
 */
vec4 lowlandLandCover(FieldParcel parcel,Sward sw,vec2 xz,float fp,float ground,float drainage,float convex,float woods,float alpine,vec4 broad,vec4 fine){
  vec3 wildGrass=grassAlbedo(sw,xz,fp,ground,drainage,woods,alpine,broad,fine);
  if(parcel.suitability<=.005)return vec4(wildGrass,1.);

  // Moisture, soil fertility, and subtle micro-variation inside every parcel so no field is a flat polygon.
  float wet=sat(drainage*1.35-convex*.65);
  float dryRise=sat(convex*1.25-drainage*.6);
  float interior=detailNoise(xz,.18,.31,fp).g*.6+fine.g*.4;
  float greenScale=sat(greenery*.62);

  // Fine-scale plow/crop row grain (~2.2 m spacing) strictly at close range so grass slopes never show contour moire.
  float rowResolve=1.-smoothstep(.000018,.00011,fp);
  float swath=sin(parcel.furrowCoord*TAU*420.+interior*.4)*.5+.5;
  float rowMod=mix(1.,.88+.24*swath,rowResolve*.75);

  // Choose land-use class per parcel (rich countryside mosaic modulated by district character and Greenery slider).
  float role=fract(parcel.id.x+parcel.districtMix*.25);
  float fallowCut=mix(.24,.12,greenScale);
  float grainCut=fallowCut+mix(.36,.24,greenScale);
  float hayCut=grainCut+.20;
  float cropCut=hayCut+.18;

  vec3 fieldCol;
  float blades=1.;
  float flowerBoost=1.;

  if(role<fallowCut){
    // Plowed / fallow loam soil: warm earthy brown-ochre (stays rich brown even under cool blue cloud shadows).
    vec3 dryLoam=vec3(.168,.120,.068);
    vec3 dampLoam=vec3(.088,.064,.038);
    fieldCol=mix(dryLoam,dampLoam,sat(wet*.85+parcel.id.y*.28))*(.84+.32*interior)*rowMod;
    blades=0.;
    flowerBoost=0.;
  }else if(role<grainCut){
    // Ripening cereal / harvested wheat & hay stubble: warm golden-ochre and dry straw contrasting with green pastures.
    vec3 ripeWheat=vec3(.232,.186,.082);
    vec3 paleStubble=vec3(.174,.156,.074);
    fieldCol=mix(paleStubble,ripeWheat,sat(parcel.id.y*.85+dryRise*.35-.20*greenScale))*(.88+.24*interior)*rowMod;
    blades=.72;
    flowerBoost=.12;
  }else if(role<hayCut){
    // Hay meadow / clover: sunlit yellow-olive meadow with moisture hollows and plant-scale wildflowers.
    vec3 hay=mix(vec3(.098,.116,.050),vec3(.136,.136,.064),parcel.id.y);
    fieldCol=mix(hay,vec3(.062,.086,.038),wet*.58)*(.86+.28*interior);
    blades=1.;
    flowerBoost=1.45;
  }else if(role<cropCut){
    // Young green crop (winter wheat / rye / clover): deeper muted blue-olive green.
    vec3 youngCrop=mix(vec3(.044,.072,.034),vec3(.062,.088,.040),parcel.id.y);
    fieldCol=mix(youngCrop,vec3(.084,.094,.048),dryRise*.45)*(.88+.24*interior)*rowMod;
    blades=.9;
    flowerBoost=.18;
  }else{
    // Grazed pasture: natural mottled sward following hollows and dry rises.
    vec3 pasture=swardAlbedo(sw,alpine,fine,broad);
    fieldCol=mix(pasture,pasture*vec3(1.12,1.05,.90),dryRise*.52);
    blades=1.;
    flowerBoost=.95;
  }

  // Natural field-margin grass verge and wildflower border along edges.
  float verge=1.-smoothstep(.003,.011,parcel.edgeKm);
  vec3 vergeCol=mix(vec3(.078,.094,.044),vec3(.112,.108,.058),dryRise)*(.85+.3*fine.g);
  fieldCol=mix(fieldCol,vergeCol,verge*.75);
  blades=mix(blades,1.,verge);
  flowerBoost=mix(flowerBoost,1.5,verge*.8);

  // Wet riparian meadow / sedge corridor along real drainage lines and stream hollows.
  vec3 sedgeCol=mix(vec3(.048,.070,.032),vec3(.068,.082,.038),interior);
  fieldCol=mix(fieldCol,sedgeCol,parcel.riparian*.78);
  blades=mix(blades,1.,parcel.riparian);
  flowerBoost=mix(flowerBoost,1.15,parcel.riparian*.6);

  // Plant-scale wildflowers in meadows, pastures, and sunny verges (never on fallow earth).
  if(flowerBoost>.05){
    float fCov=flowerCover(xz,fp,broad,ground,drainage,woods)*flowerBoost;
    fieldCol=mix(fieldCol,petalField(xz,fp,fine),sat(fCov));
  }

  // Rural gravel / earth farm track along selected district boundaries (breaks across wet draws).
  float track=(1.-smoothstep(.0016,.0038,parcel.roadKm))*(1.-parcel.riparian*.85)*(1.-smoothstep(.3,.7,woods));
  vec3 gravelTrack=mix(vec3(.155,.142,.118),vec3(.118,.108,.088),fine.g)*(.88+.24*interior);
  fieldCol=mix(fieldCol,gravelTrack,track*.88);
  blades*=1.-track*.95;

  // Hedgerow ground base: darker scrub shadow and leaf litter under field-edge bushes and tree lines.
  vec3 hedgeBase=vec3(.036,.050,.024)*(.8+.4*fine.g);
  fieldCol=mix(fieldCol,hedgeBase,parcel.hedge*.55*sat(forest*1.2));

  vec3 blended=mix(wildGrass,fieldCol,parcel.suitability);
  float blendedBlades=mix(1.,blades,parcel.suitability);
  return vec4(blended,blendedBlades);
}

/** Height of the sward (km): long in lush lowland meadows and tussock crowns, short on dry or alpine ground. */
float swardHeight(vec2 xz,float ground,float drainage,Sward sw){
  float lush=detailNoise(xz,.06,.15,0.).g;
  float alpine=smoothstep(treeLine-.1,treeLine+.25,ground);
  return mix(.0002,.0009,sat(lush*.8+drainage*.6))*mix(1.,.35,alpine)*sw.tall;
}

/**
 * Marches the grass layer above a ground hit, from its top back down to the
 * soil. Blades are thin worley cells that narrow toward the tip and lean with
 * the wind; where the sward is thin (density) they thin out to bare soil.
 * Returns the height fraction of the first blade struck (x, 0: the
 * ray reached the soil), the tone of its clump (y) and a random per blade (z).
 */
vec3 grassBlades(vec3 p,vec3 rd,vec3 n,float sward,float density){
  float slant=max(dot(-rd,n),.05);
  float span=sward/slant;
  vec2 lean=(detailNoise(p.xz,.018,.11,0.).rg-.5)*2.2;
  // The blade noise tiles every BLADE_TILE_KM; a random shift per few tiles keeps the repeats from lining up as stripes.
  vec2 shift=hashCell(ivec3(ivec2(floor(p.xz/(BLADE_TILE_KM*3.)))+ivec2(1<<20),2),311u).xy*BLADE_TILE_KM;
  // Healthy turf keeps the blade density it always had; only real gaps thin out.
  float gaps=max(.75-density,0.)*.4;
  for(int i=0;i<GRASS_STEPS;i++){
    float f=1.-(float(i)+jitterGlobal)/float(GRASS_STEPS);
    vec3 q=p-rd*(span*f);
    vec2 xz=q.xz-lean*(f*f*sward);
    vec4 cells=detailNoise(xz+shift,BLADE_TILE_KM,.37,0.);
    if(cells.a>mix(.6,.84,f*f)+gaps)return vec3(max(f,.01),cells.g,fract(cells.b*53.+cells.r*17.));
  }
  return vec3(0);
}
`;var em=`
// ---------------------------------------------------------------- hillside structure
/** Share of a noise feature that a pixel footprint still resolves: all of it until a pixel spans a twentieth of the tile, none past a fifth. */
float resolvedAt(float fp,float tile){return 1.-smoothstep(tile*.05,tile*.2,fp);}

/** Slope (d height / d xz) of one octave of ground relief with the given tile (km) and strength, at the pixel's own scale. */
vec2 reliefSlope(vec2 xz,float tile,float layer,float fp,float strength){
  float e=max(tile/VOLUME_TEXELS,fp);
  float lod=log2(max(fp*VOLUME_TEXELS/tile,1.));
  float h0=detailNoise(xz,tile,layer,fp).g;
  float hx=detailNoise(xz+vec2(e,0),tile,layer,fp).g;
  float hz=detailNoise(xz+vec2(0,e),tile,layer,fp).g;
  return vec2(hx-h0,hz-h0)/e*tile*strength*resolvedAt(fp,tile);
}

/** What the middle scale adds to a hillside: lushness (+) or dryness (-), exposed rock, cavity shade and relief slope. */
struct Hillside{float lush;float rock;float cavity;vec2 slope;};

/**
 * The middle scale, 15 to 300 m, which neither the baked normals (23 m texels) nor the sward noise (6 m
 * tussocks, gone by 400 m) reach, so that hills read as smooth painted forms. Form decides where things
 * go (hollows and drains are lush, ribs and shoulders dry and stony); noise only breaks that up into
 * patches. Each scale fades with the pixel footprint to its mean, so nothing shimmers or repeats.
 */
Hillside hillside(vec2 xz,float fp,float upness,float convex,float drainage,bool relief,vec2 fall){
  vec4 broadPatch=planarNoise(xz,.55,.47,fp);
  vec4 pocket=detailNoise(xz,.11,.65,fp);
  float resolvedPockets=resolvedAt(fp,.11);
  float hollow=sat(drainage*1.5-convex*.8);
  float rib=sat(convex*1.1+(1.-upness)*1.2-.2);
  // Gentle plains still have wet hollows, dry rises and subtle micro-undulations; hills amplify them.
  float hilly=1.-smoothstep(.9,.985,upness);
  float noisy=.38+.62*hilly;
  Hillside h;
  h.lush=(hollow-rib*.9)*.34+((broadPatch.g-.47)*.75+(pocket.g-.47)*.40*resolvedPockets)*noisy;
  h.rock=sat(rib*.8+((broadPatch.b-.5)*.9+(pocket.g-.5)*.7*resolvedPockets)*(.2+.8*hilly)-.25);
  h.cavity=(pocket.g-.47)*resolvedPockets*(.25+.75*hilly);
  h.slope=vec2(0);
  if(relief){
    h.slope=(reliefSlope(xz,.45,.53,fp,.09)+reliefSlope(xz,.11,.59,fp,.065)+reliefSlope(xz,.028,.69,fp,.045))*(.34+.66*hilly);
    // Gullies and ribs that the 23 m texels cannot hold: ridged noise stretched along the fall line.
    // Skip completely on gentle plains where steep is zero.
    float steep=sat((1.-upness)*5.)*(1.-sat((1.-upness-.55)*4.));
    float tile=.085;
    float gullyRes=resolvedAt(fp,tile);
    if(steep>.01&&gullyRes>.01){
      vec2 across=vec2(-fall.y,fall.x);
      float e=max(tile/VOLUME_TEXELS*1.5,fp*.7);
      vec2 g=vec2(dot(xz,across),dot(xz,fall)*.22);
      float g0=1.-abs(detailNoise(g,tile,.73,fp).g*2.-1.);
      float ga=1.-abs(detailNoise(g+vec2(e,0),tile,.73,fp).g*2.-1.);
      float gl=1.-abs(detailNoise(g+vec2(0,e),tile,.73,fp).g*2.-1.);
      vec2 d=vec2(ga-g0,gl-g0)/e*tile*.07;
      h.slope+=(across*d.x+fall*d.y*.22)*steep*gullyRes;
      h.cavity-=(g0-.5)*steep*.5*gullyRes;
    }
  }
  return h;
}

/**
 * The floor under trees: a mat of rust-brown needles over dark humus, cushions of moss and bilberry where a little light
 * gets through (more so where the woods are thin), and a scatter of twigs and cones.
 */
vec3 forestFloor(vec2 xz,float fp,vec4 fine,float woods){
  vec4 duff=detailNoise(xz,.0035,.83,fp);
  vec4 patches=detailNoise(xz,.035,.29,fp);
  vec3 needles=mix(vec3(.034,.024,.017),vec3(.085,.056,.034),smoothstep(.3,.75,duff.g*.6+fine.r*.4));
  vec3 humus=vec3(.024,.02,.016);
  vec3 floor=mix(needles,humus,smoothstep(.55,.8,patches.r)*.8);
  float lit=1.-smoothstep(.4,1.,woods);
  float moss=smoothstep(.5-.12*lit,.72,patches.g*.65+fine.g*.35);
  floor=mix(floor,mix(vec3(.026,.05,.014),vec3(.04,.062,.02),duff.b),moss*(.45+.4*lit));
  float bilberry=smoothstep(.62,.78,patches.b)*smoothstep(.5,.8,duff.a)*lit;
  floor=mix(floor,vec3(.034,.058,.018),bilberry*.8);
  vec4 litterFleck=detailNoise(xz,.0011,.57,fp);
  float twigs=smoothstep(.7,.8,litterFleck.b*.6+litterFleck.g*.4)*(1.-moss*.6);
  floor*=.8+.4*litterFleck.r;
  return mix(floor,vec3(.11,.082,.054),twigs*.6);
}

/** Shades a terrain hit; plants are what the march probed there (noPlants() when it did not). */
vec3 shadeTerrain(vec3 p,vec3 rd,float footprintDistance,bool detailed,PlantProbe plants){
  if(plants.struck)return shadeVegetation(p,rd,plotAt(p.xz,footprintDistance),plants);
  float plantShade=plants.shade;
  vec2 xz=p.xz;
  vec4 s=surfaceAt(xz);
  vec3 baked=bakedNormal(s);
  float ao=s.z,convex=s.w;
  float fp=footprintDistance*pixelAngle;
  vec2 hf=groundSample(xz,footprintDistance);
  float ground=hf.x,drainage=hf.y;
  vec3 nBase=groundNormal(xz,footprintDistance,fp,baked);
  float fade=detailed?detailFade(footprintDistance):0.;
  float cFade=detailed?canopyFade(footprintDistance):0.;
  // Same inputs as the march, so crowns are shaded where they were hit.
  float woods=forestDensity(xz,ground,baked.y);
  vec3 crown=cFade>0.?treeCanopy(vec3(xz.x,ground,xz.y),woods):vec3(0);
  float canopy=crown.x*cFade;
  vec3 n=fade>0.?terrainNormal(xz,footprintDistance,nBase,ground):nBase;
  vec4 broad=detailNoise(xz,1.9,.43,fp);
  vec4 fine=detailNoise(xz,.21,.77,fp);
  float rel=ground-waterLevel;
  // Shore bands are measured along the ground, not up the bank: a metre of rise is a few metres of beach on a steep bank
  // and dozens on a flat one, so by height alone the band shrank to a hairline. shoreRel is the height a 7 degree bank
  // would have at the same distance from the water.
  float bankRise=sqrt(max(1.-nBase.y*nBase.y,0.))/max(nBase.y,.2);
  float shoreRel=rel*SHORE_BANK/max(bankRise,.04);
  // Middle-scale relief catches the low sun where the baked normals are smooth; none under water.
  Hillside hill=hillside(xz,fp,nBase.y,convex,drainage,detailed,normalize(nBase.xz+vec2(1e-4)));
  float aboveWater=smoothstep(0.,.004,rel);
  n=normalize(vec3(n.x-hill.slope.x*n.y*aboveWater,n.y,n.z-hill.slope.y*n.y*aboveWater));

  // Grass holds on gentle and concave ground, broken by rock where the slope steepens.
  // How well the slope keeps soil. Smooth ground gives one clean line between rock and turf, so the edge is broken at
  // every scale: broad patches, stands of turf a few tens of metres across (in 3D, so a face does not stretch them)
  // and tufts clinging in the pockets.
  float patchy=(broad.r-.55)*.16+(fine.b-.5)*.08-hill.rock*.1
    +(solidNoise(p,.06,fp).g-.5)*.18+(solidNoise(p,.012,fp).b-.5)*.22+(solidNoise(p,.0035,fp).a-.5)*.14;
  float hold=nBase.y+patchy+drainage*.14-convex*.18;
  float humid=1.-smoothstep(.3,.78,aridity);
  float grassCover=smoothstep(.68,.8,hold)*smoothstep(0.,.003,rel)*sat(humid+wetland*.75);
  // Scree collects in hollows below steep faces, and as a ragged apron where the face gives way to turf.
  float hollow=sat(-convex*1.5+(fine.r-.5)*.4);
  float apron=smoothstep(.5,.6,hold)*(1.-smoothstep(.66,.78,hold));
  float scree=max(smoothstep(.55,.72,nBase.y)*(1.-smoothstep(.86,.95,nBase.y))*smoothstep(.1,.5,hollow)*(1.-grassCover),
    apron*smoothstep(.35,.7,fine.g*.7+(fine.a-.5)*.4+.35)*.55)*(1.-duneStrength*.9);
  // The beach wanders: wider in coves, pinched off at points, its edge ragged at the scale of a few strides.
  float shoreWide=detailNoise(xz,.07,.61,fp).g-.48,shoreFine=detailNoise(xz,.012,.35,fp).b-.48;
  float beachEdge=clamp(.0013+shoreWide*.008,.001,.0024);
  // Steep banks get a strip of gravel too, only narrower.
  float sand=(1.-smoothstep(beachEdge*.5,beachEdge,shoreRel+shoreFine*.0009))*smoothstep(.45,.82,nBase.y);
  float shoreWet=1.-smoothstep(.0001,.0016+shoreFine*.0008,shoreRel);
  // Snow lingers in gullies and hollows; wind strips the ridges.
  float snowCover=smoothstep(snowLine-.12,snowLine+.12,ground+(broad.r-.6)*.35-convex*.1+drainage*.12)
    *smoothstep(.4,.66,n.y)*snow;

  // Boulders sit embedded in the ground with a soil/scree collar around their base, never on flat lawns.
  float near=fade>0.?nearFade(footprintDistance):0.;
  vec2 stone=near>0.?boulderField(xz,boulderDensity(xz,ground,baked.y)):vec2(0);
  float boulder=smoothstep(.00008,.00024,stone.x)*near*(1.-duneStrength*.95);
  float boulderCollar=smoothstep(.00001,.00014,stone.x)*(1.-boulder)*near*(1.-duneStrength*.95);
  grassCover*=1.-boulder;
  scree*=1.-boulder;

  float sandMantle=aridity>.05?sat(smoothstep(.62,.92,nBase.y)*aridity+duneStrength*.95):0.;
  float rockiness=max((1.-grassCover*.8)*(1.-snowCover*.6)*(1.-sand),boulder)*(1.-sandMantle*.78);
  vec3 surfaceNormal=n;
  vec4 bump=rockBump(p,n,fp);
  n=normalize(mix(n,bump.xyz,rockiness));
  vec2 beds=rockBeds(xz,ground,fp);
  vec3 rock=rockAlbedo(p,fp,drainage,beds)*sat(1.+bump.w*1.4);
  // The riser of each bed is shaded by the overhang of the one above.
  rock*=mix(.72,1.,smoothstep(0.,.25,beds.x));
  rock=mix(rock,rock*(.75+.5*stone.y),boulder);
  if(detailed)rock=weatheredRock(rock,p,n,drainage);
  // Arid deserts warm exposed strata and mantle gentle slopes with wind-rippled desert sand.
  if(aridity>.05){
    float ripple=detailNoise(xz*vec2(1.,3.5),.018,.53,fp).g;
    vec3 duneCol=desertSand*(.86+.26*fine.g+.10*(ripple-.5));
    // Sedimentary red-rock banding in canyons (Grand Canyon) contrasts warm ochre and terracotta layers.
    float bandTone=.82+.34*sin(ground*48.+beds.y*4.);
    vec3 canyonRock=mix(rock,desertSand*bandTone*.92,aridity*.72);
    rock=mix(canyonRock,duneCol,sandMantle);
  }
  vec3 gravel=SCREE*rockTint*(.8+.4*fine.g)*(.75+.5*solidNoise(p,.003,fp).g);
  // Talus under a face is weathered and lichened, darker than fresh gravel.
  gravel*=mix(1.,.5,apron);

  vec3 albedo=mix(rock,gravel,scree);
  float alpine=smoothstep(treeLine-.05,treeLine+.3,ground);
  Sward sward=swardField(xz,fp,drainage,broad);
  sward.green=sat(sward.green+hill.lush);
  FieldParcel parcel=sampleFieldParcel(xz,ground,nBase.y,drainage,fp);
  vec4 landSurf=lowlandLandCover(parcel,sward,xz,fp,ground,drainage,convex,woods,alpine,broad,fine);
  vec3 grass=landSurf.rgb;
  // Blend earthy soil and tufted moss around the foot of geological boulders so they sit embedded in the ground.
  if(boulderCollar>.01){
    grass=mix(grass,mix(SOIL,vec3(.052,.064,.034),fine.g*.5),boulderCollar*.82);
  }
  ao*=mix(1.,(.65+.35*sward.density)*(1.+hill.cavity*.55),grassCover);
  // Contact shadow: the ground a plant stands on is dark right under it, the soft hit of its sun shadow aside.
  if(isPlantSurface(plants.hit))ao*=1.-.6*(1.-smoothstep(0.,.0035,plants.hit.x));
  float swardShade=1.;
  // Close up, the sward is a layer of blades over dark soil; further out, its mean.
  // Under trees the turf gives way to needle litter and moss: few blades grow in that shade.
  float understorey=sat(woods*1.6);
  float bladeView=near*(1.-smoothstep(GRASS_NEAR*.5,GRASS_NEAR,footprintDistance))*step(.05,grassCover)*landSurf.a*(1.-FLOOR_BLADE_LOSS*understorey);
  float slant=max(dot(-rd,nBase),0.);
  float meanShade=mix(.92,.76,slant);
  if(bladeView>0.){
    vec3 blade=grassBlades(p,rd,nBase,swardHeight(xz,ground,drainage,sward),sward.density);
    float hit=step(.001,blade.x);
    vec3 straw=vec3(.17,.14,.075);
    // Each blade has its own shade, and each clump leans toward dry or lush; some blades are dead straw,
    // more toward the tips of dry clumps.
    vec3 struck=swardColour(sat(sward.green+(blade.y-.48)*1.5),alpine,blade.z)*(.55+.9*sward.lit);
    // Harmonize close-up blade tint with the field parcel (wheat, hay, young crop, pasture) so blades match at handoff.
    vec3 fieldTint=grass/max(swardAlbedo(sward,alpine,fine,broad),vec3(.02));
    struck*=clamp(fieldTint,vec3(.55),vec3(1.65));
    float dead=step(.86-.25*smoothstep(.5,.9,blade.y)*blade.x*(1.-sward.green*.5),blade.z);
    struck=mix(struck,straw*(.7+.6*blade.z),dead);
    if(blade.x>.55&&blade.z>1.-flowerDrift(xz,0.,broad,ground,drainage,woods)*.28)struck=petalField(xz,0.,fine);
    vec3 bladeColor=mix(SOIL,struck,hit);
    float bladeShade=mix(.54,mix(.48,1.,pow(blade.x,1.4)),hit);
    grass=mix(grass,bladeColor,bladeView);
    swardShade=mix(meanShade,bladeShade,bladeView);
    // Blades face every way, so each catches the sun differently.
    float facing=blade.z*TAU*5.;
    vec3 bladeNormal=normalize(nBase*.6+vec3(cos(facing),0.,sin(facing)));
    n=normalize(mix(n,bladeNormal,bladeView*hit*grassCover));
  }else{
    swardShade=meanShade;
  }
  grass=mix(grass,forestFloor(xz,fp,fine,woods),understorey*.9);
  // Shrubs too far to model feather forest edges and hedgerows into scrub instead of a hard dark strip.
  float scrub=detailed?shrubDensity(xz,ground,baked.y,woods)*shrubsAsTint(length(xz-eye.xz))*.68:0.;
  vec3 scrubCol=mix(vec3(.042,.060,.028),vec3(.066,.076,.036),fine.g);
  grass=mix(grass,scrubCol,scrub);
  albedo=mix(albedo,grass,grassCover);
  // Wetlands, riparian oases and coastal mangroves stay richer and damper near water level.
  if(wetland>.05){
    float lowWet=(1.-smoothstep(.005,.09,max(rel,0.)))*smoothstep(.75,.95,nBase.y)*wetland;
    albedo=mix(albedo,vec3(.032,.056,.024)*(.75+.5*fine.g),lowWet*.65);
  }
  if(sand>.01){
    vec4 grain=detailNoise(xz,.0016,.71,fp);
    // Sand on gentle banks, dark wet shingle where the bank is steep.
    vec3 beach=mix(vec3(.15,.14,.125)*(.7+.6*grain.g),vec3(.27,.245,.2)*(.88+.24*grain.b),smoothstep(.62,.9,nBase.y));
    // Pebbles where the beach is coarse, bright sand elsewhere.
    float coarse=smoothstep(-.06,.1,shoreWide+shoreFine*.5)*smoothstep(.0004,.0012,shoreRel);
    float pebble=smoothstep(.62,.74,grain.a)*coarse;
    beach=mix(beach,vec3(.15,.14,.125)*(.55+.9*grain.g),pebble);
    // The strand line: dark wrack along a contour of the tide, and now and then a bleached log.
    float tide=exp(-pow((shoreRel-.0015-shoreWide*.004)/.00045,2.));
    float wrack=tide*(1.-smoothstep(0.,.03,abs(planarNoise(xz*vec2(1.,2.3),.02,.77,fp).g-.5)));
    beach=mix(beach,vec3(.11,.09,.065),wrack*.5);
    float driftwood=tide*(1.-smoothstep(0.,.012,abs(planarNoise(xz*vec2(1.,3.),.035,.83,fp).g-.52)))
      *smoothstep(.55,.66,planarNoise(xz,.14,.87,fp).b);
    beach=mix(beach,vec3(.26,.23,.19)*(.8+.4*grain.g),driftwood);
    // Wet sand is dark and slick.
    beach*=mix(1.,.5,shoreWet)*mix(vec3(1.),vec3(1.,.93,.85),shoreWet);
    albedo=mix(albedo,beach,sand);
  }
  albedo*=mix(.55,1.,smoothstep(0.,.0015,shoreRel));
  // Turf at the water is soaked: darker and lusher, a band tens of metres wide with a ragged edge.
  albedo*=mix(.62,1.,smoothstep(.0005,.008,shoreRel+shoreFine*.003));
  // The splash zone: whatever the bank, rock, turf or gravel, the first metre or two above the water is wet, dark
  // and slick, its upper edge ragged where the lapping reaches. Measured up from the water at the hit itself, so it is
  // a band of constant height on a cliff as on a beach.
  float lapped=p.y-waterLevel;
  float splash=1.-smoothstep(.0001,.0007+max(shoreFine*.0016+shoreWide*.0012+.0012,0.),lapped);
  albedo*=mix(1.,.42,splash);
  albedo*=mix(1.,swardShade,grassCover);
  // On rock, snow keeps to ledges and the tops of beds, and slides off the risers.
  float ledge=1.-smoothstep(.0,.3,beds.x);
  snowCover*=mix(1.,smoothstep(.42,.7,n.y+ledge*.18),rockiness);

  vec3 needles=foliageColour(SPRUCE,fine.g);
  // Height above the bare ground: a hit well above it is a crown, even at the crown's thin rim.
  float lift=canopy>0.?p.y-ground-groundDetail(xz,ground,baked.y,footprintDistance)*fade:0.;
  float tree=step(.0004,canopy)*smoothstep(.0001,.0006,lift);
  // Each tree gets its own shade and a touch of yellow or blue.
  float within=sat(lift/max(canopy,.001));
  vec3 foliage=crownColour(crown.y,crown.z,smoothstep(.55,1.,within)*smoothstep(.3,.7,fine.b))*(.85+.3*fine.b)*standTint(xz);
  foliage*=mix(vec3(.9,1.,1.1),vec3(1.12,1.,.82),crown.z);
  float clumps=1.;
  if(tree>0.){
    vec4 leafBump=foliageBump(p,surfaceNormal,fp);
    n=normalize(mix(n,leafBump.xyz,tree));
    clumps=sat(1.+leafBump.w*1.6);
  }
  float distantWoods=woods*(1.-cFade);
  vec3 woodsColour=needles;
  float woodsAo=.82;
  if(distantWoods>.01){
    // Beyond modelled crowns a forest reads as uneven sunlit tree canopies, gaps and deciduous/conifer stands,
    // never a dark flat wall. Crown-scale texture and normal relief fade cleanly with footprint.
    vec4 crowns=detailNoise(xz,.042,.5,fp);
    vec4 subCrowns=detailNoise(xz,.016,.31,fp);
    float crownResolve=1.-smoothstep(.005,.042,fp);
    float crownHeight=crowns.b*.58+subCrowns.g*.42;
    float clump=mix(.58,smoothstep(.18,.84,crownHeight),crownResolve);
    float bShare=broadleafShare(ground);
    float leafy=sat(bShare*(.65+.55*smoothstep(.30,.72,fine.g)));
    float birchLarch=smoothstep(.60,.82,crowns.r)*(.35+.45*bShare);
    vec3 coniferCol=foliageColour(SPRUCE,fine.g);
    vec3 broadCol=foliageColour(BROADLEAF,crowns.g);
    vec3 warmCrown=foliageColour(LARCH,fine.b);
    woodsColour=mix(coniferCol,broadCol,leafy);
    woodsColour=mix(woodsColour,warmCrown,birchLarch*.42);
    // Feathered young-tree/scrub rim along forest edges so edges never read as a dark wall.
    float edgeRim=smoothstep(.04,.35,distantWoods)*(1.-smoothstep(.35,.78,distantWoods));
    woodsColour=mix(woodsColour,vec3(.062,.082,.034),edgeRim*.42);
    woodsColour*=(.74+.66*clump)*standTint(xz);
    woodsAo*=mix(.92,.78+.38*clump,crownResolve);
    // Subtle crown-top relief normal catches directional sunlight across mid-distance woods.
    float normResolve=1.-smoothstep(.003,.022,fp);
    if(normResolve>.05&&detailed){
      vec2 canopySlope=reliefSlope(xz,.038,.5,fp,.18)*normResolve*distantWoods;
      n=normalize(vec3(n.x-canopySlope.x*n.y,n.y,n.z-canopySlope.y*n.y));
    }
  }
  albedo=mix(albedo,woodsColour,distantWoods);
  ao*=mix(1.,woodsAo,distantWoods);
  albedo=mix(albedo,foliage*mix(.72,1.18,within)*clumps,tree);
  // Light pools between the trunks: the floor under the crowns is darker, and cooler, since only the sky's blue reaches it.
  float floorShade=understorey*(1.-tree)*(1.-distantWoods);
  float occlusion=ao*mix(1.,mix(.46,1.,within)*clumps,tree)*mix(1.,FLOOR_SHADE,floorShade);
  // Snow thins to a dirty edge; permanent glaciers keep a crisp pale-blue firn tint above snow line.
  float thin=1.-smoothstep(.35,.95,snowCover);
  vec3 baseSnow=mix(vec3(.8,.84,.9),vec3(.68,.81,.96),glacier*smoothstep(snowLine,snowLine+.6,ground));
  vec3 snowColour=mix(baseSnow,mix(albedo*1.4,vec3(.42,.4,.36),.5),thin*(.5+.5*fine.g));
  albedo=mix(albedo,snowColour,snowCover*(1.-tree)*(1.-distantWoods*.7));

  float cover=cloudShadow(p);
  float sunVis=sunShadow(textureLod(shadowTex,xz/tileSize,0.).r)*cover;
  vec3 sky=overcastSky(cover)*mix(vec3(1.),vec3(.9,1.,.96),floorShade);
  // The baked shadow is coarser than a tree; crowns shade each other and the ground below.
  if(cFade>0.&&woods>.02)sunVis*=canopyShadow(p,woods);
  sunVis*=plantShade;
  float ndl=max(dot(n,sunDir),0.);
  // Snow is translucent: light wraps past the terminator, so it softens instead of cutting off.
  float snowSeen=snowCover*(1.-tree)*(1.-distantWoods*.7);
  float wrapped=sat((dot(n,sunDir)+.4)/1.4);
  float diffuse=mix(ndl,wrapped,snowSeen);
  // With the sun low the sky is bright all round and the lit horizon fills the shade, warmer on the sunward side.
  float lowSun=1.-smoothstep(.04,.45,sunDir.y);
  vec3 sunward=normalize(vec3(sunDir.x,0.,sunDir.z)+vec3(1e-4,0.,0.));
  float facing=sat(dot(n,sunward)*.5+.5);
  // The sky is not one colour: slopes facing up see the zenith, vertical ones the bright horizon,
  // so a slope in shade keeps a pale fill instead of going dark. Steep faces also catch light
  // thrown back from sunlit ground below.
  float sideways=1.-n.y*n.y;
  vec3 light=sunColor*diffuse*sunVis
    +sky*occlusion*(.62+.6*n.y)*(1.+.3*lowSun)
    +bounce*occlusion*(.6-.4*n.y)
    +sunColor*occlusion*max(sunDir.y,0.)*sideways*.016
    +horizon*occlusion*sideways*(.03+.09*lowSun)*(.35+.65*facing);
  float backlit=pow(sat(dot(rd,sunDir)),4.)*sunVis;
  vec3 color=albedo*light+albedo*sunColor*backlit*(grassCover*.35+tree*.25)*(1.-snowCover);
  // Light that enters snow and scatters out: red is absorbed first, so it comes back blue-white,
  // and it fills the shade side of drifts and the rims of sunlit peaks.
  float scatterIn=sat(dot(n,sunDir)*.5+.55);
  color+=albedo*snowSeen*(sunColor*vec3(.3,.58,1.)*sunVis*.16*scatterIn*(1.-.5*ndl)
    +skyLight*vec3(.55,.85,1.)*occlusion*.12);
  vec3 hv=normalize(sunDir-rd);
  // Glitter: the specular lobe breaks into crystals that catch the sun one by one.
  float glint=smoothstep(.55,.9,solidNoise(p,.0035,fp).g);
  color+=sunColor*sunVis*snowCover*pow(max(dot(n,hv),0.),48.)*.18*(.45+1.4*glint);
  return color;
}
`;var tm=`
// One wind for the whole lake (the clouds' drift): waves run before it, crests across it.
const vec2 WIND=vec2(.914,.406);
// Rms slope of the water's finest roughness, always there however calm the surface looks.
const float WATER_MICRO_SLOPE=.015;
// The same with no wind at all: a mirror, as a sheltered lake at dawn.
const float WATER_CALM_MICRO_SLOPE=.004;
// The Ripples setting is the wind. At and above this value the waves run at full height; below it they die away to a mirror.
const float FULL_WAVES_AT_RIPPLES=.3;
/**
 * Open water upwind of a point (km), from the heightfield: waves grow with the distance wind has run over water, so
 * a pond is ripples and a big lake or fjord is ripples on chop on swell. Taps thicken near the point, and each counts
 * only while every tap before it was water, with a soft edge so the fetch eases across a shore instead of stepping.
 */
float lakeFetch(vec2 xz){
  float fetch=0.,alive=1.,last=0.;
  for(int i=0;i<10;i++){
    float d=.04*pow(1.55,float(i));
    vec2 tap=xz-WIND*d;
    float wet=length(tap)<=LOCAL_PATCH_LIMIT_KM?sat((waterLevel-baseHeight(tap))/.01):isOcean;
    alive*=wet;
    fetch+=(d-last)*alive;
    last=d;
    if(alive<.01)break;
  }
  // Inland lakes have shorter wave fetch than open ocean so a lake keeps chop and ripples instead of ocean swell.
  return isOcean>.5?fetch:min(fetch,1.1);
}

/** Slope of the wind-driven waves: chop tens of metres long and swell a few hundred, crests across the wind. */
vec2 waveSlope(vec2 xz,float fp,float fetch,float gust,out float resolved){
  // Wave height grows about with the square root of the fetch, and the sea is never all one height.
  float grown=sqrt(sat(fetch/4.));
  vec2 across=vec2(-WIND.y,WIND.x);
  vec2 base=vec2(dot(xz,WIND),dot(xz,across));
  vec2 slope=vec2(0);
  resolved=1.;
  for(int i=0;i<2;i++){
    float tile=i==0?.07:.38;
    float gain=i==0?1.5:1.0;
    // Stretched across the wind: a crest is longer than the distance between crests.
    vec2 q=base*vec2(1.,i==0?.5:.4);
    float e=tile/VOLUME_TEXELS;
    float lod=log2(max(fp*VOLUME_TEXELS/tile,1.));
    if(i==0)resolved=exp2(-lod);
    float layer=i==0?.33:.74;
    float h0=textureLod(noiseTex,vec3(q/tile,layer),lod).r;
    float hx=textureLod(noiseTex,vec3((q+vec2(e,0))/tile,layer),lod).r;
    float hz=textureLod(noiseTex,vec3((q+vec2(0,e))/tile,layer),lod).r;
    // Measured in the wind's frame (x along the wind, y across, scaled): back to the world's.
    vec2 g=vec2(hx-h0,(hz-h0)*(i==0?.5:.4))*VOLUME_TEXELS*.045*gain;
    slope+=g.x*WIND+g.y*across;
  }
  return slope*grown*mix(.7,1.25,gust);
}

/**
 * How much longer than wide a pixel's footprint on the water is, past what the foreground needs. The footprint is
 * t*pixelAngle across the view but 1/sin(grazing angle) times that along it: 17 times at a few hundred metres, over a
 * hundred near the horizon. Every ripple there is averaged along the view, so fading ripples by the across footprint
 * alone leaves them to alias into speckle. Beginning only where the stretch passes 3 (a viewer standing at the
 * water's edge looks down steeper than that), the foreground keeps its detail.
 */
float waterStretch(vec3 rd){return max(1.,.33/max(-rd.y,.004));}

vec3 waterNormal(vec2 xz,float t,float stretch,out float sigma,out float lostSlope){
  float fp=t*pixelAngle*stretch;
  // Wind is neither constant nor everywhere. Each ripple scale runs along its own direction, and slowly varying
  // weights decide which one dominates where, so the direction wanders across the lake without the phase
  // swirls that a position-dependent rotation would cause. The surface also alternates between calm and gusty
  // patches a few hundred metres across.
  float gust=smoothstep(.25,.65,planarNoise(xz,.7,.93,fp*.4).g);
  // Far off, ripples this fine only alias into speckle: the surface calms toward the horizon.
  float strength=ripples*(.25+.75*exp(-t*.08))*mix(.6,1.3,gust)*mix(1.,.5,smoothstep(.6,4.,t));
  float decay=(.25+.75*exp(-t*.08))*mix(1.,.5,smoothstep(.6,4.,t));
  float resolvedRipple=0.;
  vec2 slope=vec2(0);
  float tile=.11,amp=1.;
  for(int i=0;i<3;i++){
    float a=(float(i)-1.)*.65;
    mat2 turn=mat2(cos(a),-sin(a),sin(a),cos(a));
    float weight=.35+1.3*smoothstep(.3,.65,planarNoise(xz,1.6+.5*float(i),.19+.23*float(i),fp*.2).g);
    vec2 q=turn*xz*vec2(1.,1.9);
    float e=tile/VOLUME_TEXELS;
    float lod=log2(max(fp*VOLUME_TEXELS/tile,1.));
    resolvedRipple+=exp2(-lod)/3.;
    float layer=.52+float(i)*.17;
    float h0=textureLod(noiseTex,vec3(q/tile,layer),lod).r;
    float hx=textureLod(noiseTex,vec3((q+vec2(e,0))/tile,layer),lod).r;
    float hz=textureLod(noiseTex,vec3((q+vec2(0,e))/tile,layer),lod).r;
    // The slope is measured in the turned frame; turn it back to the world's.
    slope+=(vec2(hx-h0,hz-h0)*turn)*VOLUME_TEXELS*.045*amp*weight;
    tile*=.41;amp*=.8;
  }
  // Long swell: crests hundreds of metres long, so the surface is not one scale of fine grain.
  {
    float a=-.4;
    mat2 turn=mat2(cos(a),-sin(a),sin(a),cos(a));
    vec2 q=turn*xz*vec2(1.,2.6);
    float tileSwell=.62;
    float e=tileSwell/VOLUME_TEXELS;
    float lod=log2(max(fp*VOLUME_TEXELS/tileSwell,1.));
    float h0=textureLod(noiseTex,vec3(q/tileSwell,.97),lod).r;
    float hx=textureLod(noiseTex,vec3((q+vec2(e,0))/tileSwell,.97),lod).r;
    float hz=textureLod(noiseTex,vec3((q+vec2(0,e))/tileSwell,.97),lod).r;
    slope+=(vec2(hx-h0,hz-h0)*turn)*VOLUME_TEXELS*.045*.85;
  }
  float fetch=lakeFetch(xz);
  float resolvedWave;
  float seaFade=mix(1.,.45,smoothstep(1.5,8.,t));
  float wind=smoothstep(0.,FULL_WAVES_AT_RIPPLES,ripples);
  vec2 sea=waveSlope(xz,fp,fetch,gust,resolvedWave)*seaFade*wind;
  vec2 tilt=slope*strength+sea;
  // What the normal no longer carries at this distance is not flat water: it is slopes too fine for the pixel (and
  // the ripples and waves faded out above), so it goes into the roughness of the surface. Mean squares add. A calm
  // patch keeps only a little of it, so it reflects sharper than a gusty one.
  float rmsRipple=.054*ripples*mix(.6,1.3,gust);
  float rmsWave=.056*sqrt(sat(fetch/4.))*mix(.7,1.25,gust)*wind;
  float keptRipple=decay*resolvedRipple,keptWave=seaFade*resolvedWave;
  float micro=mix(WATER_CALM_MICRO_SLOPE,WATER_MICRO_SLOPE,wind)+.05*ripples*mix(.4,1.3,gust);
  float lost2=rmsRipple*rmsRipple*(1.-keptRipple*keptRipple)+rmsWave*rmsWave*(1.-keptWave*keptWave);
  lostSlope=sqrt(lost2);
  sigma=sqrt(micro*micro+lost2);
  return normalize(vec3(-tilt.x,1.,-tilt.y));
}

vec3 traceReflection(vec3 p,vec3 r,float travelled,float cone,float jitter){
  vec3 air;
  vec3 color=skyRadiance(r,dot(r,sunDir),cone,air);
  PlantProbe plants;
  // The visible waterline is where the detailed ground (outcrops and ledges, mostly below the bilinear heightfield)
  // meets the water, so beside a bank the water lies under the heightfield the reflection is traced against. Started
  // there, the ray hit the bank at once and showed it, sunlit, as a thin bright line along every steep shore.
  vec3 start=vec3(p.x,max(waterLevel+.0004,baseHeight(p.xz)+.0004)-earthDrop(length(p.xz)),p.z)+r*.001;
  float tHit=traceTerrain(start,r,MAX_DIST,quality==2?220:130,false,plants);
  if(tHit>0.&&length((start+r*tHit).xz)>LOCAL_PATCH_LIMIT_KM)tHit=-1.;
  float tEnd=MAX_DIST;
  if(tHit>0.){
    vec3 reflHit=start+r*tHit;
    vec3 reflFlat=vec3(reflHit.x,reflHit.y+earthDrop(length(reflHit.xz)),reflHit.z);
    color=aerialPerspective(shadeTerrain(reflFlat,r,(travelled+tHit)*cone/pixelAngle,false,plants),start,r,tHit,air);
    tEnd=tHit;
  }
  float depth;
  vec4 cloud=traceClouds(p,r,tEnd,jitter,quality==2?2.5:5.,cone,depth);
  return veiledBySky(color,r,cloud.a)+hazedVolume(cloud,p,r,depth,air);
}

float schlickWater(float cosTheta){return .02+.98*pow(1.-cosTheta,5.);}

vec3 shadeWater(vec3 p,vec3 rd,float t,float jitter){
  float sigma,lostSlope;
  vec3 n=waterNormal(p.xz,t,waterStretch(rd),sigma,lostSlope);
  float facing=max(dot(-rd,n),0.);
  // Fresnel over the slopes the normal does not resolve: Schlick averaged at the view angle tilted by +-sigma (weights
  // 1:2:1, in the plane of the view). From above that lifts the reflection a little off 2%; at grazing, where Schlick
  // runs to 1, it keeps rough water from mirroring completely.
  float theta=acos(min(facing,1.)),lean2=1.2*sigma;
  float fresnel=.25*schlickWater(cos(max(theta-lean2,0.)))+.5*schlickWater(facing)+.25*schlickWater(cos(min(theta+lean2,1.5707)));
  // The reflection ray goes through a normal leaning by the unresolved slopes (Gaussian, more along the view than
  // across it, since waves are steeper along the wind and the reflection of a tilt grows with the grazing angle):
  // one tilt per accumulated sample, so the samples average to a blur that widens with the reflected distance.
  float u1=max(jitter,.002),u2=fract(jitter*37.7+.37);
  vec2 gauss=clamp(sqrt(-2.*log(u1))*vec2(cos(TAU*u2),sin(TAU*u2)),-2.5,2.5);
  vec2 along=normalize(rd.xz+vec2(1e-4)),across=vec2(-along.y,along.x);
  vec2 lean=.7*sigma*(gauss.x*along+.55*gauss.y*across);
  lean*=min(1.,.09/max(length(lean),1e-4));
  // A facet turned away from the eye is hidden behind the one in front of it (Smith masking): skip those tilts, or
  // at grazing angles half the samples would fold below the horizon and the far water would speckle.
  vec3 leaned=normalize(n+vec3(lean.x,0.,lean.y));
  leaned=dot(-rd,leaned)>.12?leaned:n;
  vec3 r=reflect(rd,leaned);
  r=normalize(vec3(r.x,abs(r.y)+.002,r.z));
  // Ripples finer than the footprint scatter the reflection over a cone, not along one ray: what the surface no longer
  // resolves widens the cone the reflected clouds and ground are filtered by (as the pixel's own cone does for the
  // view), so rough far water reflects a smooth image and not a crisp one that the random tilts then speckle.
  float cone=max(pixelAngle,1.6*lostSlope);
  vec3 reflected=traceReflection(p,r,t,cone,jitter);

  vec3 refracted=refract(rd,n,.75);
  float down=max(-refracted.y,.1);
  // 1 for clear lake water; a landscape's absorption relative to it. Murky water loses its bed and fills with body colour sooner.
  float turbidity=clamp(waterAbsorb.g/WATER_CLEAR_ABSORB.g,.4,2.5);
  float depth=max(waterLevel-baseHeight(p.xz),0.);
  vec2 bedXZ=p.xz+refracted.xz*(depth/down);
  // The bed seen through water is soft: light scatters in the water between the bed and the eye, so the bed is
  // averaged over a patch that widens with depth. Flat shelves just under the surface then fade with depth
  // instead of ending in a crisp bright polygon.
  float spread=.0015+depth*2.5;
  float bedDepth=0.;
  for(int k=0;k<4;k++){
    float a=float(k)*1.5708+.6;
    bedDepth+=max(waterLevel-baseHeight(bedXZ+vec2(cos(a),sin(a))*spread),0.);
  }
  bedDepth=.5*bedDepth*.5+.5*max(waterLevel-baseHeight(bedXZ),0.);
  float path=bedDepth/down+bedDepth;
  float sunVis=sunShadow(textureLod(shadowTex,p.xz/tileSize,0.).r)*cloudShadow(p);
  float sunHeight=max(sunDir.y,0.);
  // The bed is the ground itself, shaded like the shore (rock, turf, gravel from the same masks), seen through water.
  // A lake bed is not a beach: silt, weed and a film of algae make it dark and brown-green, so the ground colour is
  // darkened and pulled toward that. Past a few metres the water has taken all of it, so it is not shaded at all.
  vec3 bed=vec3(0);
  float bedSeen=1.-smoothstep(.005,.008,bedDepth);
  if(bedSeen>0.){
    vec3 bedPoint=vec3(bedXZ.x,baseHeight(bedXZ),bedXZ.y);
    PlantProbe none=noPlants();
    bed=shadeTerrain(bedPoint,refracted,t+depth/down,false,none);
    float lum=dot(bed,vec3(.2126,.7152,.0722));
    bed=mix(bed,lum*LAKE_BED_TINT,.6)*.55*bedSeen;
  }
  vec3 transmit=exp(-waterAbsorb*path);
  // A lake is not one colour from above: algae and silt gather in drifts hundreds of metres across, glacial flour and
  // depth run bluer. Two patch sizes at unrelated scales tint the body colour between green-olive and blue-teal;
  // the patches blur to their mean with distance, and average to 1, so the lake keeps its brightness.
  float bodyFp=t*pixelAngle;
  float drift=detailNoise(p.xz,.9,.87,bodyFp).g*.6+detailNoise(p.xz,3.4,.91,bodyFp).g*.4;
  vec3 bodyTint=mix(vec3(.74,.93,1.28),vec3(1.28,1.14,.64),smoothstep(.32,.68,drift));
  vec3 body=waterScatter*bodyTint*(skyLight*.8+sunColor*sunHeight*sunVis*.4);
  vec3 under=bed*transmit+body*(1.-exp(-path*WATER_CLEAR_SCATTER_RATE*turbidity));
  vec3 color=mix(under,reflected,fresnel);

  // Sun glitter: a GGX lobe on the perturbed normal (microfacets finer than a pixel), with Schlick's Fresnel and
  // Smith shadowing, times the cosine to the sun. The waves tilt the normal, so the lobe breaks into the
  // glints of the wave faces that turn toward the sun, not one smooth patch.
  if(sunDir.y>0.){
    vec3 hv=normalize(sunDir-rd);
    // Rougher along the view than across it, so the glitter path stretches toward the viewer; the roughness is the
    // unresolved slope of the surface (waves finer than the pixel), not a fixed number.
    float alpha=sqrt(.03*.03+2.*sigma*sigma+.01*ripples);
    float ax=alpha*1.35,ay=alpha*.75;
    vec3 aheadH=vec3(along.x,0.,along.y);
    vec3 tangent=normalize(aheadH-n*dot(n,aheadH));
    vec3 bitangent=cross(n,tangent);
    float hn=max(dot(n,hv),0.),ht=dot(tangent,hv),hb=dot(bitangent,hv);
    float nl=max(dot(n,sunDir),0.),nv=max(facing,.02);
    float q=ht*ht/(ax*ax)+hb*hb/(ay*ay)+hn*hn;
    float d=1./(PI*ax*ay*q*q);
    float a2=ax*ay;
    float gl=2.*nl/(nl+sqrt(a2+(1.-a2)*nl*nl)),gv=2.*nv/(nv+sqrt(a2+(1.-a2)*nv*nv));
    float f=schlickWater(max(dot(hv,sunDir),0.));
    color+=sunColor*sunVis*d*gl*gv*f/(4.*nl*nv+.02)*nl;
  }

  // A lake has no surf. Foam is only what a gust pushes against the bank: thin, scattered streaks right at the
  // waterline, on gentle banks, in the rougher patches of the lake, and translucent so the dark water shows through.
  float foam=0.;
  if(depth<.004){
    float fp=t*pixelAngle;
    float e=tileSize/float(textureSize(heightTex,0).x)*1.5;
    vec2 bed=vec2(baseHeight(p.xz+vec2(e,0))-baseHeight(p.xz-vec2(e,0)),baseHeight(p.xz+vec2(0,e))-baseHeight(p.xz-vec2(0,e)))/(2.*e);
    float gentle=1.-smoothstep(.15,.5,length(bed));
    float run=depth/max(length(bed),.03);
    float ragged=(planarNoise(p.xz,.03,.55,fp).g-.47)*.012+(planarNoise(p.xz,.008,.77,fp).b-.45)*.004;
    float edge=run+ragged;
    float windy=smoothstep(.45,.75,planarNoise(p.xz,.7,.93,fp*.4).g);
    float streaks=smoothstep(.5,.72,planarNoise(p.xz*vec2(1.,2.4),.012,.41,fp).g+(planarNoise(p.xz,.004,.33,fp).b-.45)*.5);
    float rim=(1.-smoothstep(.0002,.0016,edge))*streaks;
    foam=rim*windy*gentle*sat(.25+ripples*2.5)*smoothstep(-.0004,.0002,edge);
    // A steep bank is lapped, not beached: a thin ribbon of scattered foam where the water is a metre or so deep at
    // most (the bank's own slope sets its width), broken into streaks and patchy along the shore, never a line.
    float lap=(1.-smoothstep(.0002,.001+ragged*.4,depth))*smoothstep(.42,.66,planarNoise(p.xz*vec2(1.,2.4),.012,.41,fp).g+(planarNoise(p.xz,.004,.33,fp).b-.45)*.5);
    foam=max(foam,lap*mix(.2,1.,windy)*(1.-gentle)*sat(.4+ripples*2.));
  }
  return mix(color,(sunColor*sunHeight*sunVis+skyLight)*.35*vec3(.94,.97,1.),foam*.55);
}
`;var am=`
// ---------------------------------------------------------------- globe
const float GLOBE_ATMO_KM=110.;
const float GLOBE_MAX_PEAK_KM=10.5;
const float GLOBE_DECLINATION_DEG=20.;

vec3 spaceStars(vec3 rd,float aSun){
  float sunGlare=exp(-2.8*exp(-16.*aSun));
  return sampleStarMap(rd,pixelAngle)*1.45*sunGlare;
}

/** Smooth Catmull-Rom sample of the global DEM so continents and islands never show blocky bilinear facets. */
vec2 cubicGlobalDem(vec2 uv){
  vec2 size=vec2(textureSize(earthDemTex,0));
  vec2 p=uv*size-.5;
  vec2 i=floor(p);
  vec2 f=p-i;
  vec2 f2=f*f,f3=f2*f;
  vec4 wx=vec4(-.5*f3.x+f2.x-.5*f.x,1.5*f3.x-2.5*f2.x+1.,-1.5*f3.x+2.*f2.x+.5*f.x,.5*f3.x-.5*f2.x);
  vec4 wy=vec4(-.5*f3.y+f2.y-.5*f.y,1.5*f3.y-2.5*f2.y+1.,-1.5*f3.y+2.*f2.y+.5*f.y,.5*f3.y-.5*f2.y);
  vec2 sum=vec2(0);
  for(int y=-1;y<=2;y++){
    float ty=clamp((i.y+float(y)+.5)/size.y,.5/size.y,1.-.5/size.y);
    vec2 row=vec2(0);
    for(int x=-1;x<=2;x++){
      float tx=fract((i.x+float(x)+.5)/size.x);
      row+=textureLod(earthDemTex,vec2(tx,ty),0.).rg*wx[x+1];
    }
    sum+=row*wy[y+1];
  }
  return vec2(sum.x,sat(sum.y));
}

vec2 sampleGlobalDem(vec3 ecef){
  vec2 uv=ecefToEarthUv(ecef);
  // Use cubic filtering whenever DEM texels are resolved; bilinear suffices from far space.
  if(cameraAltitudeKm>5000.)return textureLod(earthDemTex,uv,0.).rg;
  return cubicGlobalDem(uv);
}

/** Global elevation (km) at an ECEF direction: matches BAKE_TERRAIN's rim relief below 80 km so distant horizons show jagged peaks. */
float globeElevationKm(vec3 ecef,out float inlandWater){
  vec2 dem=sampleGlobalDem(ecef);
  inlandWater=dem.y;
  float elev=dem.x;
  float land=smoothstep(-.05,.12,elev);
  float mount=smoothstep(.18,1.8,elev);
  float r1=1.-abs(sphereNoise(ecef,26.)*2.-1.);
  float highFreqFade=1.-smoothstep(180.,600.,cameraAltitudeKm);
  float r2=highFreqFade>.01?1.-abs(sphereNoise(ecef,68.)*2.-1.):.5;
  float ridges=mix(r1*r1,r1*r1*.62+r2*r2*.38,highFreqFade);
  float peakAmp=mix(.95,.32,smoothstep(80.,400.,cameraAltitudeKm));
  float detail=(ridges-.34)*mix(.04,peakAmp,mount);
  return elev+detail*reliefScale*land*(1.-smoothstep(.45,.82,inlandWater));
}

/** Higher-frequency ridge elevation used only for normal shading (3 taps per pixel instead of inside the raymarch). */
float globeShadedElevationKm(vec3 ecef){
  float inlandWater;
  float elev=globeElevationKm(ecef,inlandWater);
  float midFade=1.-smoothstep(100.,350.,cameraAltitudeKm);
  float land=smoothstep(-.05,.12,elev)*(1.-smoothstep(.45,.82,inlandWater));
  if(midFade>.01&&land>.01){
    float mount=smoothstep(.18,1.8,elev);
    float medRidge=1.-abs(sphereNoise(ecef,180.)*2.-1.);
    float extra=(medRidge*medRidge-.34)*mix(.025,.24,mount)*midFade;
    float nearFade=1.-smoothstep(25.,90.,cameraAltitudeKm);
    if(nearFade>.01){
      float subRidge=1.-abs(sphereNoise(ecef,480.)*2.-1.);
      extra+=(subRidge*subRidge-.34)*mix(.015,.12,mount)*nearFade;
    }
    elev+=extra*reliefScale*land;
  }
  return elev;
}

/** Normal of the real Earth terrain sphere at an ECEF point (pole-safe, cubic-filtered). */
vec3 globeTerrainNormal(vec3 ecef,float footprintKm){
  float eps=clamp(footprintKm*1.4,.35,20.)/EARTH_RADIUS;
  vec3 t1,t2;
  sphereTangents(ecef,t1,t2);
  float h0=globeShadedElevationKm(ecef);
  float h1=globeShadedElevationKm(normalize(ecef+t1*eps));
  float h2=globeShadedElevationKm(normalize(ecef+t2*eps));
  float reliefBoost=mix(1.,2.8,smoothstep(45.,2500.,cameraAltitudeKm));
  float stepKm=eps*EARTH_RADIUS;
  vec3 ecefNormal=normalize(ecef-(t1*(h1-h0)+t2*(h2-h0))*(reliefBoost/stepKm));
  return normalize(vec3(dot(ecefNormal,earthEast),dot(ecefNormal,earthUp),dot(ecefNormal,earthNorth)));
}

/** Thin glowing spherical Rayleigh + Mie atmosphere along [t0, t1], scaled by Haze slider. */
void globeAtmosphere(vec3 ro,vec3 rd,float t0,float t1,bool hitsPlanet,out vec3 scatter,out vec3 transmit){
  vec3 center=vec3(0.,-EARTH_RADIUS,0.);
  const int STEPS=12;
  float ds=(t1-t0)/float(STEPS);
  vec3 rayleighSum=vec3(0);
  float mieSum=0.;
  float optR=0.,optM=0.;
  float hazeScale=clamp(.35+haze*.65,.2,2.8);
  const vec3 BETA_R=vec3(.0021,.0052,.0142);
  float betaM=.0011*hazeScale;
  const float H_R=8.4;
  const float H_M=2.0;
  for(int i=0;i<STEPS;i++){
    float t=t0+(float(i)+.5)*ds;
    vec3 p=ro+rd*t;
    vec3 v=p-center;
    float h=max(length(v)-EARTH_RADIUS,0.);
    float dR=exp(-h/H_R)*ds;
    float dM=exp(-h/H_M)*ds;
    optR+=dR;
    optM+=dM;
    vec3 upDir=normalize(v);
    float muSun=dot(upDir,sunDir);
    float sunHeight=length(v-sunDir*min(dot(v,sunDir),0.))-EARTH_RADIUS;
    float lit=smoothstep(-28.,65.,sunHeight);
    float airMass=1./(max(muSun,.06)+.15*pow(max(93.885-acos(clamp(muSun,-1.,1.))*(180./PI),1.),-1.253));
    airMass=min(airMass,26.);
    vec3 sunAtten=exp(-(BETA_R*H_R+betaM*H_M)*airMass*exp(-h/H_R))*lit;
    vec3 viewAtten=exp(-(BETA_R*optR+betaM*optM));
    rayleighSum+=viewAtten*sunAtten*dR;
    mieSum+=dot(viewAtten*sunAtten,vec3(.333))*dM;
  }
  float mu=dot(rd,sunDir);
  float phaseR=.75*(1.+mu*mu);
  float phaseM=hg(mu,.78);
  float boost=hitsPlanet?.48:1.55;
  scatter=(rayleighSum*BETA_R*phaseR+vec3(mieSum*betaM*phaseM))*orbitalSunColor()*boost;
  transmit=exp(-(BETA_R*optR+betaM*optM));
}

/**
 * Shared distant/orbital water shading: responds to Ripples, Water colour/absorption, and local sky
 * reflections so the 15-21 km handover from shadeWater has no hard seam or mirror mismatch.
 */
vec3 shadeGlobeWater(vec3 uLocal,vec3 rd,float depthKm,float cloudVis,vec3 sunLit,vec3 ambient,float orbitalShare){
  vec3 shallowTint=mix(waterScatter*2.4,vec3(.018,.092,.148),orbitalShare);
  vec3 midOcean=mix(waterScatter*1.1,vec3(.007,.040,.112),orbitalShare);
  vec3 abyss=mix(waterScatter*.65,vec3(.003,.017,.062),orbitalShare);
  vec3 bodyAlbedo=mix(shallowTint,midOcean,smoothstep(0.,.18,depthKm));
  bodyAlbedo=mix(bodyAlbedo,abyss,smoothstep(.18,3.2,depthKm));

  float ndl=max(dot(uLocal,sunDir),0.);
  float facing=max(dot(-rd,uLocal),0.);
  float sigma=.005+.055*ripples;
  float theta=acos(min(facing,1.)),lean2=1.2*sigma;
  float fresnel=.25*schlickWater(cos(max(theta-lean2,0.)))+.5*schlickWater(facing)+.25*schlickWater(cos(min(theta+lean2,1.5707)));

  // Sky reflection matches shadeWater near ground and transitions smoothly to space skylight in orbit.
  vec3 reflDir=reflect(rd,uLocal);
  reflDir=normalize(vec3(reflDir.x,abs(reflDir.y)+.004,reflDir.z));
  vec3 dummyAir;
  vec3 localSkyRefl=skyRadiance(reflDir,dot(reflDir,sunDir),max(pixelAngle,.004),dummyAir);
  vec3 spaceSkyRefl=skyLight*(.24+.35*smoothstep(-.12,.22,dot(uLocal,sunDir)));
  vec3 reflected=mix(localSkyRefl,spaceSkyRefl,orbitalShare);

  vec3 body=bodyAlbedo*(sunLit*ndl*cloudVis+ambient);
  vec3 color=mix(body,reflected,fresnel*mix(1.,.55,orbitalShare));

  // Ripples-aware GGX sun glint (narrow mirror at ripples=0, broad shimmering track at ripples=1).
  if(ndl>0.){
    vec3 hv=normalize(sunDir-rd);
    float alpha=sqrt(.018*.018+2.2*sigma*sigma+.014*ripples);
    float hn=max(dot(uLocal,hv),0.);
    float a2=alpha*alpha;
    float denom=hn*hn*(a2-1.)+1.;
    float ggx=a2/(PI*denom*denom+1e-5);
    float specGain=mix(.45,.28,orbitalShare);
    color+=sunLit*cloudVis*ggx*fresnel*ndl*specGain;
  }
  return color;
}

/** Shades a hit on the real Earth sphere (oceans, continents, lakes, rivers, mountains, glaciers, clouds). */
vec3 shadeGlobeHit(vec3 p,vec3 rd,float tHit){
  vec3 center=vec3(0.,-EARTH_RADIUS,0.);
  vec3 v=p-center;
  vec3 uLocal=normalize(v);
  vec3 ecef=localDirToEcef(uLocal);
  float inlandWater;
  float elevKm=globeElevationKm(ecef,inlandWater);
  float latDeg=asin(clamp(ecef.y,-1.,1.))*(180./PI);
  float lonDeg=atan(ecef.z,ecef.x)*(180./PI);
  float absLat=abs(latDeg);
  float orbitalShare=smoothstep(8.,32.,cameraAltitudeKm);

  float ndlSphere=dot(uLocal,sunDir);
  float daylight=smoothstep(-.12,.18,ndlSphere);
  float twilight=exp(-pow((ndlSphere-.01)/.14,2.));
  vec3 baseSun=orbitalSunColor();
  vec3 sunLit=mix(baseSun,baseSun*vec3(1.22,.54,.24),twilight*.6*orbitalShare);
  vec3 localAmbient=skyLight*.75+bounce*.35;
  vec3 orbitalAmbient=mix(vec3(.004,.008,.018),skyLight*.26,daylight);
  vec3 ambient=mix(localAmbient,orbitalAmbient,orbitalShare);

  // Unified multi-layer cloud shadow on oceans, continents, and distant terrain.
  float cloudVis=cloudShadow(p);

  // Treat below-sea-level mapped lakes or open ocean cleanly using global seaLevel.
  bool isSea=elevKm<=seaLevel&&inlandWater<.45;
  vec3 surfaceColor;
  if(isSea){
    surfaceColor=shadeGlobeWater(uLocal,rd,max(seaLevel-elevKm,.001),cloudVis,sunLit,ambient,orbitalShare);
  }else{
    float footprintKm=tHit*pixelAngle;
    vec3 n=globeTerrainNormal(ecef,footprintKm);
    float ndl=max(dot(n,sunDir),0.);
    float arid=globeAridity(ecef,latDeg,lonDeg,elevKm,inlandWater);
    float micro=sphereNoise(ecef,18.);
    float nearGlobe=1.-smoothstep(45.,180.,cameraAltitudeKm);
    if(nearGlobe>.01){
      float detailTex=sphereNoise(ecef,220.)*.6+sphereNoise(ecef,720.)*.4;
      micro=mix(micro,detailTex,nearGlobe*.72);
    }
    float lushLat=1.-smoothstep(46.,70.,absLat);
    vec3 rainforest=vec3(.028,.072,.028);
    // Temperate lowlands read as a muted countryside mosaic of olive pasture, golden fields and woodlots, matching local terrain.
    float fieldMacro=sphereNoise(ecef,95.);
    float woodPatch=smoothstep(.54,.72,sphereNoise(ecef,145.));
    vec3 cropPlain=mix(vec3(.068,.082,.042),vec3(.132,.118,.066),smoothstep(.36,.74,fieldMacro));
    vec3 temperate=mix(cropPlain,vec3(.042,.058,.030),woodPatch*.55*sat(forest));
    vec3 boreal=vec3(.036,.060,.034);
    vec3 veg=mix(boreal,mix(temperate,rainforest,1.-smoothstep(8.,26.,absLat)),lushLat);
    veg*=.78+.44*micro;
    // Greenery slider controls vegetation across its full 0..2 range (0 = bare soil/rock, 1 = natural, 2 = lush).
    float vegAmount=sat(greenerySetting)*mix(1.,1.25,sat(greenerySetting-1.));
    vec3 bareSoil=vec3(.14,.12,.085)*(.82+.36*micro);
    veg=mix(bareSoil,veg*mix(1.,1.22,sat(greenerySetting-1.)),sat(vegAmount));
    vec3 desert=mix(vec3(.44,.29,.16),vec3(.29,.19,.10),micro);
    vec3 landAlbedo=mix(veg,desert,arid);

    // Mountain bare rock at steep slopes and high elevations.
    vec3 rockCol=vec3(.20,.19,.17)*rockTint*(.8+.4*micro);
    float slopeRock=1.-smoothstep(.70,.92,dot(n,uLocal));
    float rockShare=sat(max(smoothstep(1.2,2.6,elevKm),slopeRock*.9));
    landAlbedo=mix(landAlbedo,rockCol,rockShare);

    // Seasonal snow & permanent glaciers matching local snowLine near ground and planetary snow bands in orbit.
    float localSummer=tanh(latDeg/22.)*(GLOBE_DECLINATION_DEG/23.44);
    float maritimeWarm=globeGeoRegion(latDeg,lonDeg,45.,70.,-12.,24.,5.)*.55;
    float seasonShift=localSummer*.55*smoothstep(12.,55.,absLat);
    float extraSnow=max(0.,snowSetting-1.);
    float latSnowKm=mix(5.0,.32,pow(smoothstep(0.,78.,absLat),1.45))+seasonShift+maritimeWarm+arid*2.1-(snowSetting-1.)*1.1-extraSnow*arid*2.5;
    float effectiveSnowKm=mix(snowLine,latSnowKm,orbitalShare);
    float greenland=globeGeoRegion(latDeg,lonDeg,60.,83.,-72.,-16.,3.)*smoothstep(.4,1.1,elevKm);
    float antarctica=smoothstep(-64.,-70.,latDeg);
    float iceSheet=max(greenland,antarctica);
    float snowMask=max(smoothstep(effectiveSnowKm-.35,effectiveSnowKm+.45,elevKm),iceSheet)*sat(snowSetting);
    vec3 snowCol=mix(vec3(.82,.87,.94),vec3(.72,.83,.96),iceSheet);
    landAlbedo=mix(landAlbedo,snowCol,snowMask);

    float skyOcc=.65+.35*sat(dot(n,uLocal));
    vec3 groundShade=landAlbedo*(sunLit*ndl*cloudVis+ambient*skyOcc);
    // Mapped lakes use the shared water shader; rivers appear softly as damp valleys in orbit.
    float lakeMask=smoothstep(.72,.92,inlandWater);
    float riverMask=smoothstep(.42,.72,inlandWater)*(1.-lakeMask)*smoothstep(30.,350.,cameraAltitudeKm);
    if(lakeMask>.01||riverMask>.01){
      vec3 waterShade=shadeGlobeWater(uLocal,rd,.06,cloudVis,sunLit,ambient,orbitalShare);
      surfaceColor=mix(groundShade,waterShade,sat(lakeMask+riverMask*.25));
    }else{
      surfaceColor=groundShade;
    }
  }

  return surfaceColor;
}

/** Intersects the real Earth sphere (with mountain relief steps) and returns hit distance or -1. */
float intersectGlobe(vec3 ro,vec3 rd,float tMin){
  vec3 center=vec3(0.,-EARTH_RADIUS,0.);
  vec2 outer=sphereHit(ro,rd,center,EARTH_RADIUS+GLOBE_MAX_PEAK_KM);
  if(outer.y<=tMin)return -1.;
  vec2 sea=sphereHit(ro,rd,center,EARTH_RADIUS+seaLevel);
  float tStart=max(tMin,outer.x);
  float tEnd=sea.x>tStart&&sea.x<1e8?sea.x:outer.y;
  if(cameraAltitudeKm>2500.&&sea.x>tMin&&sea.x<1e8)return sea.x;
  float t=tStart;
  float prevT=t;
  bool nearHorizon=cameraAltitudeKm<120.;
  int steps=nearHorizon?60:40;
  float dt=nearHorizon?max(.22,(tEnd-tStart)*.001):(tEnd-tStart)/float(steps);
  for(int i=0;i<=60;i++){
    if(i>steps)break;
    vec3 p=ro+rd*t;
    vec3 v=p-center;
    float r=length(v);
    float w;
    float e=globeElevationKm(localDirToEcef(v/r),w);
    float h=w>=.45?e:max(e,seaLevel);
    if(r-EARTH_RADIUS<=h){
      float lo=prevT,hi=t;
      for(int b=0;b<6;b++){
        float mid=.5*(lo+hi);
        vec3 pm=ro+rd*mid;
        vec3 vm=pm-center;
        float rm=length(vm);
        float wm;
        float em=globeElevationKm(localDirToEcef(vm/rm),wm);
        float hm=wm>=.45?em:max(em,seaLevel);
        if(rm-EARTH_RADIUS<=hm)hi=mid;else lo=mid;
      }
      return hi;
    }
    if(t>=tEnd)break;
    prevT=t;
    t=min(tEnd,t+dt);
    if(nearHorizon)dt*=1.085;
  }
  return sea.x>tMin&&sea.x<1e8?sea.x:-1.;
}

/** Full orbital / space rendering of the spherical Earth, unified multi-layer clouds, starry sky, sun, and glowing atmosphere limb. */
vec4 renderOrbitalView(vec3 ro,vec3 rd,float jitter){
  vec3 center=vec3(0.,-EARTH_RADIUS,0.);
  float muSun=dot(rd,sunDir);
  float aSun=max(0.,1.-muSun);
  float disk=smoothstep(.99992,.99998,muSun);
  vec3 baseSun=orbitalSunColor();
  vec3 spaceColor=spaceStars(rd,aSun)+baseSun*(.18*exp(-120.*aSun)+1.5*exp(-2200.*aSun)+35.*disk);
  vec2 atmoHit=sphereHit(ro,rd,center,EARTH_RADIUS+GLOBE_ATMO_KM);
  if(atmoHit.y<=0.)return vec4(spaceColor,1.);

  float tStart=max(0.,atmoHit.x);
  float tGlobe=intersectGlobe(ro,rd,0.);
  bool hitsPlanet=tGlobe>0.;
  float tAtmoEnd=hitsPlanet?min(tGlobe,atmoHit.y):atmoHit.y;
  vec3 atmoScatter,atmoTransmit;
  globeAtmosphere(ro,rd,tStart,tAtmoEnd,hitsPlanet,atmoScatter,atmoTransmit);

  float cloudSunSeen=1.;
  float stepScale=quality==0?2.6:quality==1?1.5:1.0;
  float tCloudEnd=hitsPlanet?tGlobe:atmoHit.y;
  vec4 clouds=evaluateAllClouds(ro,rd,tCloudEnd,vec3(0),jitter,stepScale,pixelAngle,false,true,cloudSunSeen);
  if(hitsPlanet){
    vec3 surface=clouds.a<=CLOUD_OPAQUE?vec3(0):shadeGlobeHit(ro+rd*tGlobe,rd,tGlobe);
    vec3 combined=veiledBySky(surface,rd,clouds.a)+clouds.rgb;
    return vec4(combined*atmoTransmit+atmoScatter,0.);
  }
  vec3 limbWithClouds=veiledBySky(spaceColor,rd,clouds.a)+clouds.rgb;
  return vec4(limbWithClouds*atmoTransmit+atmoScatter,clouds.a);
}
`;var lm=`
// ---------------------------------------------------------------- frame
/** Distance along ray (ro, rd) to leave the circular local patch cylinder of radius R. */
float localCylinderExit(vec3 ro,vec3 rd,float radius){
  vec2 p=ro.xz;
  vec2 d=rd.xz;
  float a=dot(d,d);
  if(a<1e-6)return 0.;
  float b=dot(p,d);
  float c=dot(p,p)-radius*radius;
  if(c>=0.)return 0.;
  return (-b+sqrt(max(b*b-a*c,0.)))/a;
}

vec4 renderLocalView(vec3 ro,vec3 rd,float jitter){
  vec3 air;
  vec3 color=skyRadiance(rd,dot(rd,sunDir),pixelAngle,air);
  // When viewing strictly from above clouds that sit cleanly above every mountain peak, trace clouds first so
  // opaque cloud pixels skip terrain, water, globe, and valley-fog marching completely (one call site per heavy function).
  bool aboveAllClouds=pointAltitudeKm(ro)>max(cloudTop,maxHeight)+.4&&cloudBase>maxHeight+.15&&cloudGlobalCover>.005;
  float tEnd=MAX_DIST;
  float tCloudEnd=1e9;
  float open=0.;
  float veil=1.;
  vec4 cloud=vec4(0,0,0,1);
  float cloudSunSeen=1.;
  float stepScale=quality==0?2.4:quality==1?1.3:.75;
#ifdef FOLIAGE_VOLUME
  bool hidden=false;
  FoliageView leaves;
  vec3 foliage=vec3(0);
#endif

  for(int stage=0;stage<2;stage++){
    bool runClouds=aboveAllClouds?(stage==0):(stage==1);
    if(runClouds){
#ifdef FOLIAGE_VOLUME
      if(!hidden)
#endif
      {
        cloud=evaluateAllClouds(ro,rd,tCloudEnd,air,jitter,stepScale,pixelAngle,true,false,cloudSunSeen);
      }
      if(aboveAllClouds&&cloud.a<=CLOUD_OPAQUE){
        return vec4(cloud.rgb,0.);
      }
    }else{
      float tWater=waterDistance(ro,rd);
      float tExit=localCylinderExit(ro,rd,LOCAL_PATCH_LIMIT_KM);
      float tLocalMax=tExit>0.?min(tWater,min(MAX_DIST,tExit+.05)):min(tWater,MAX_DIST);
      int steps=quality==0?220:quality==1?360:560;
      PlantProbe plants;
      float tHit=traceTerrain(ro,rd,tLocalMax,steps,true,plants);
      float hitRadius=0.;
      if(tHit>0.){
        vec3 hitPos=ro+rd*tHit;
        hitRadius=length(hitPos.xz);
        if(hitRadius>LOCAL_PATCH_LIMIT_KM)tHit=-1.;
      }
#ifdef FOLIAGE_VOLUME
      leaves=plants.view;
      foliage=foliageSeen(leaves)?foliageLight(ro,rd,plants,air):vec3(0);
      hidden=leaves.transmittance<=0.;
      if(hidden){
        color=vec3(0);
        tEnd=foliageDistance(leaves);
        tCloudEnd=tEnd;
        veil=0.;
      }else
#endif
      if(tHit>0.){
        vec3 hitPos=ro+rd*tHit;
        vec3 hitFlat=vec3(hitPos.x,hitPos.y+earthDrop(length(hitPos.xz)),hitPos.z);
        color=shadeTerrain(hitFlat,rd,tHit,true,plants);
        float edgeBlend=smoothstep(LOCAL_PATCH_BLEND_KM,LOCAL_PATCH_LIMIT_KM,hitRadius);
        if(edgeBlend>.01){
          color=mix(color,shadeGlobeHit(hitPos,rd,tHit),edgeBlend);
        }
        tEnd=tHit;
        tCloudEnd=tHit;
      }else if(tWater<MAX_DIST&&length((ro+rd*tWater).xz)<=LOCAL_PATCH_LIMIT_KM){
        vec3 waterPos=ro+rd*tWater;
        float waterRadius=length(waterPos.xz);
        color=shadeWater(waterPos,rd,tWater,jitter);
        float edgeBlend=smoothstep(LOCAL_PATCH_BLEND_KM,LOCAL_PATCH_LIMIT_KM,waterRadius);
        if(edgeBlend>.01){
          vec3 uWater=normalize(waterPos-vec3(0.,-EARTH_RADIUS,0.));
          float orbitalShare=smoothstep(8.,32.,cameraAltitudeKm);
          vec3 ambient=mix(skyLight*.75+bounce*.35,skyLight*.26,orbitalShare);
          vec3 distantWater=shadeGlobeWater(uWater,rd,max(waterLevel-baseHeight(waterPos.xz),.02),1.,orbitalSunColor(),ambient,orbitalShare);
          color=mix(color,distantWater,edgeBlend);
        }
        tEnd=tWater;
        tCloudEnd=tWater;
      }else{
        float tGlobe=intersectGlobe(ro,rd,tExit);
        if(tGlobe>0.){
          color=shadeGlobeHit(ro+rd*tGlobe,rd,tGlobe);
          tEnd=min(tGlobe,320.);
          tCloudEnd=tGlobe;
        }else{
          open=1.;
          veil=0.;
          tCloudEnd=1e9;
        }
      }
      if(veil>0.)color=mix(color,aerialPerspective(color,ro,rd,tEnd,air),veil);
    }
  }

  color=veiledBySky(color,rd,cloud.a)+cloud.rgb;
  if(open>0.&&sunDir.y>-.02){
    float aSun=max(0.,1.-dot(rd,sunDir));
    float tau=-log(max(cloud.a,.001));
    float spread=1.+.7*tau;
    float glare=exp(-aSun*7000./(spread*spread))+.22*exp(-aSun*650./(spread*spread));
    color+=sunColor*glare*(1.-cloud.a)*exp(-.7*tau)*.9*smoothstep(-.02,.03,sunDir.y);
  }
  // The fog lies on the ground, in front of the clouds when viewed from the valleys, and under opaque decks from above.
  float fogDepthKm;
#ifndef FOLIAGE_VOLUME
  vec4 mist=traceFog(ro,rd,min(tEnd,MAX_DIST),air,fogDepthKm);
  color=color*mist.a+hazedVolume(mist,ro,rd,fogDepthKm,air);
  float clear=open*cloudSunSeen*mist.a;
  return vec4(color,clear);
#else
  float fogEnd=foliageSeen(leaves)?min(min(tEnd,MAX_DIST),foliageDistance(leaves)):min(tEnd,MAX_DIST);
  vec4 mist=traceFog(ro,rd,fogEnd,air,fogDepthKm);
  vec3 behind=color*leaves.transmittance*mist.a;
  vec3 veiled=(foliage*mist.a+hazedVolume(mist,ro,rd,fogDepthKm,air));
  float clear=open*cloudSunSeen*mist.a;
  return vec4(veiled+behind,clear*leaves.transmittance);
#endif
}

vec4 renderView(vec3 ro,vec3 rd,float jitter){
  if(cameraAltitudeKm>=28.)return renderOrbitalView(ro,rd,jitter);
  vec4 local=renderLocalView(ro,rd,jitter);
  float globeBlend=smoothstep(12.,28.,cameraAltitudeKm);
  if(globeBlend<=0.)return local;
  return mix(local,renderOrbitalView(ro,rd,jitter),globeBlend);
}

/**
 * A pixel's blue-noise threshold in [0,1): neighbours get unrelated values with no clumps, so the error of a
 * jittered read shows as fine grain instead of blotches. The 128 px table repeats, but each tile is mirrored,
 * transposed and shifted by its own hash, so no tile pattern shows. "shift" picks an independent copy for a
 * different decision at the same pixel.
 */
float blueNoise(ivec2 pixel,ivec2 shift){
  ivec2 p=pixel+shift;
  vec3 r=hashCell(ivec3(p>>7,5),41u);
  ivec2 q=p&127;
  if(r.x>.5)q.x=127-q.x;
  if(r.y>.5)q.y=127-q.y;
  if(r.z>.5)q=q.yx;
  q=(q+ivec2(fract(r.xy*7.13)*128.))&127;
  return (texelFetch(blueNoiseTex,q,0).r*255.+.5)/256.;
}

void main(){
  // Keep camera FOV consistent with cameraBasis, sun shafts, CropFrame, and wallpaper export at every altitude.
  pixelAngle=2.*tanHalfFov/resolution.y;
  vec2 uv=(2.*(gl_FragCoord.xy+subpixel)-resolution)/resolution.y;
  vec3 rd=normalize(camForward+tanHalfFov*(uv.x*camRight+uv.y*camUp));
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+sequence);
  jitterGlobal=fract(jitter*7.31+.37);
  vec3 noise=hashCell(ivec3(gl_FragCoord.xy,int(sequence*4096.)),29u);
  ivec2 pixel=ivec2(gl_FragCoord.xy);
  voxelDither=fract(vec3(blueNoise(pixel,ivec2(91,17)),blueNoise(pixel,ivec2(29,103)),blueNoise(pixel,ivec2(61,47)))+blueSequence)-.5;
  lightJitter=fract(noise.x*13.7+noise.y);
  vec4 result=renderView(eye,rd,jitter);
  result.rgb=min(result.rgb,vec3(64.));
  vec4 previous=texelFetch(history,ivec2(gl_FragCoord.xy),0);
  previous.rgb=accumulated(previous.rgb);
  vec4 average=mix(result,previous,blend);
  if(accumQuantized>0.){
    frag=vec4(packAccum(average.rgb,noise),floor(clamp(average.a,0.,1.)*255.+lightJitter)/255.);
  }else{
    frag=average;
  }
}
`;var $S=[nl,lD,aD,SE,QE,JE,xE,gE,XE,ME,qE,NE,vE,YE,GE,wE,UE,OE,zE,KE,jE,VE,_E,ZE,kE,WE,em,tm,am,lm].join("");function om(o){return(o==="volume"?`#define FOLIAGE_VOLUME
`:"")+$S}var R0=1024,Wb=oa/R0,uS=300,nm=16;class ef{gl;programs;earthDemTexture;noiseVolume;constructor(o,i,c,u){this.gl=o;this.programs=i;this.earthDemTexture=c;this.noiseVolume=u}bake(o,i,c){let u=this.gl,D=this.createScratch();try{Bt(u,me.earthDem,u.TEXTURE_2D,this.earthDemTexture),Bt(u,me.noise,u.TEXTURE_3D,this.noiseVolume),this.programs.terrain.use({...o,earthDemTex:me.earthDem,noiseTex:me.noise,texSize:[oa,oa],tileSize:yn,noiseTileSize:td}),nd(u,D.source.framebuffer,oa),this.seed(D),this.erode(D.state,i),Bt(u,me.bakeSource,u.TEXTURE_2D,D.source.texture),Bt(u,me.bakeEroded,u.TEXTURE_2D,D.state[0].texture),Bt(u,me.bakeOriginal,u.TEXTURE_2D,D.original.texture),this.programs.erosionResolve.use({source:me.bakeSource,eroded:me.bakeEroded,original:me.bakeOriginal,areaScale:Wb*Wb}),nd(u,c,oa)}finally{this.disposeScratch(D)}}createScratch(){let o=this.gl,i=()=>Kb(o,o.RGBA32F,R0);return{source:Kb(o,o.RG32F,oa),original:i(),state:[i(),i()]}}disposeScratch(o){for(let i of[o.source,o.original,...o.state])tD(this.gl,i)}seed(o){let i=this.gl;Bt(i,me.bakeSource,i.TEXTURE_2D,o.source.texture),i.viewport(0,0,R0,R0);for(let c of[o.original,o.state[0]])i.bindFramebuffer(i.FRAMEBUFFER,c.framebuffer),this.programs.erosionSeed.use({source:me.bakeSource,factor:Wb}),ol(i);i.bindFramebuffer(i.FRAMEBUFFER,null)}erode(o,i){let c=this.gl,u={...i,texelKm:yn/R0,state:me.bakeSource};c.viewport(0,0,R0,R0);for(let D=0;D<uS;D++)if(c.bindFramebuffer(c.FRAMEBUFFER,o[1].framebuffer),Bt(c,me.bakeSource,c.TEXTURE_2D,o[0].texture),this.programs.erosionFlow.use({state:me.bakeSource}),ol(c),c.bindFramebuffer(c.FRAMEBUFFER,o[0].framebuffer),Bt(c,me.bakeSource,c.TEXTURE_2D,o[1].texture),this.programs.erosionStep.use(u),ol(c),D%nm===nm-1)c.flush();c.bindFramebuffer(c.FRAMEBUFFER,null)}}var oD=64;function sm(o,i){let c=DS(o,i),u=dm(im(c,4)),D=dm(im(c,1)),b=new Float32Array(8192);for(let A=0;A<u.length;A++){let B=u[A]??0;b[A*2]=B,b[A*2+1]=Math.max(B,D[A]??0)}return b}function DS(o,i){let u=i/64,D=new Float32Array(4096).fill(1/0);for(let b=0;b<i;b++){let A=Math.floor(b/u)*64;for(let B=0;B<i;B++){let L=(b*i+B)*4,y=Math.min(o[L]??0,o[L+1]??0,o[L+2]??0,o[L+3]??0),S=A+Math.floor(B/u);if(y<(D[S]??1/0))D[S]=y}}return D}var rm=(o)=>(o%64+64)%64,cm=(o,i)=>rm(i)*64+rm(o);function im(o,i){let u=new Float32Array(o.length);for(let D=0;D<64;D++)for(let b=0;b<64;b++){let A=1/0;for(let B=-i;B<=i;B++)for(let L=-i;L<=i;L++){if(L*L+B*B>i*i+i)continue;A=Math.min(A,o[cm(b+L,D+B)]??1/0)}u[D*64+b]=A}return u}function dm(o){let i=o;for(let c=0;c<2;c++)i=pS(i);return i}function pS(o){let c=new Float32Array(o.length);for(let u=0;u<64;u++)for(let D=0;D<64;D++){let b=0;for(let A=-1;A<=1;A++)for(let B=-1;B<=1;B++)b+=o[cm(D+B,u+A)]??0;c[u*64+D]=b/9}return c}var Vo=oa/2,hS=0.002;class tf{gl;height;surface;shadow;valleyFloor;framebuffers;heightfield;heightProbe=new Float32Array(Vo*Vo*4);programs;terrainKey="";shadowKey="";peak=1;constructor(o,i){this.gl=o;this.programs=i.programs;let c=oa;this.height=Ul(o,{internalFormat:o.RG32F,width:c,height:c,repeat:!0,mipmaps:!0}),this.surface=Ul(o,{internalFormat:i.surfaceFormat,width:c,height:c,repeat:!0}),this.shadow=Ul(o,{internalFormat:o.R8,width:c,height:c,repeat:!0}),this.valleyFloor=Ul(o,{internalFormat:o.RG32F,width:oD,height:oD,repeat:!0});let u=Ul(o,{internalFormat:o.RGBA32F,width:Vo,height:Vo});this.framebuffers={height:jo(o,this.height),surface:jo(o,this.surface),shadow:jo(o,this.shadow),probe:jo(o,u)},this.heightfield=new ef(o,i.programs,i.earthDemTexture,i.noiseVolume)}get peakHeight(){return this.peak}prepare(o){if(o.terrainKey!==this.terrainKey)this.bakeTerrain(o),this.terrainKey=o.terrainKey,this.shadowKey="";if(o.shadowKey!==this.shadowKey)this.bakeShadow(o),this.shadowKey=o.shadowKey}bindTextures(){let o=this.gl;Bt(o,me.height,o.TEXTURE_2D,this.height),Bt(o,me.surface,o.TEXTURE_2D,this.surface),Bt(o,me.shadow,o.TEXTURE_2D,this.shadow),Bt(o,me.valleyFloor,o.TEXTURE_2D,this.valleyFloor)}groundHeight(o,i){let c=oa/yn,u=o*c-0.5,D=i*c-0.5,b=Math.floor(u),A=Math.floor(D),B=u-b,L=D-A,y=(I,H)=>this.neighbourhoodPeak(I,H),S=y(b,A)*(1-B)+y(b+1,A)*B,R=y(b,A+1)*(1-B)+y(b+1,A+1)*B;return S*(1-L)+R*L+hS}neighbourhoodPeak(o,i){let c=-1/0;for(let u=-1;u<=1;u++)for(let D=-1;D<=1;D++)c=Math.max(c,this.heightTexel(o+D,i+u));return c}heightTexel(o,i){let c=(o%oa+oa)%oa,u=(i%oa+oa)%oa,D=((u>>1)*Vo+(c>>1))*4;return this.heightProbe[D+(c&1)+(u&1)*2]??0}bakeTerrain(o){let i=this.gl,c=oa;this.heightfield.bake(o.terrain,o.erosion,this.framebuffers.height),Bt(i,me.height,i.TEXTURE_2D,this.height),i.generateMipmap(i.TEXTURE_2D),this.programs.surface.use({heightTex:me.height,texelKm:yn/c}),nd(i,this.framebuffers.surface,c),this.readHeightProbe(),this.uploadValleyFloor()}uploadValleyFloor(){let o=this.gl,i=oD;Bt(o,me.valleyFloor,o.TEXTURE_2D,this.valleyFloor),o.texSubImage2D(o.TEXTURE_2D,0,0,0,i,i,o.RG,o.FLOAT,sm(this.heightProbe,Vo))}readHeightProbe(){let o=this.gl;o.bindFramebuffer(o.FRAMEBUFFER,this.framebuffers.probe),o.viewport(0,0,Vo,Vo),this.programs.probe.use({heightTex:me.height}),ol(o),o.readPixels(0,0,Vo,Vo,o.RGBA,o.FLOAT,this.heightProbe),o.bindFramebuffer(o.FRAMEBUFFER,null);let i=-1/0;for(let c=0;c<this.heightProbe.length;c++){let u=this.heightProbe[c]??0;if(u>i)i=u}this.peak=i===-1/0?0:i}bakeShadow(o){let i=oa;Bt(this.gl,me.height,this.gl.TEXTURE_2D,this.height),this.programs.shadow.use({heightTex:me.height,sunDir:o.sunDir,tileSize:yn,maxHeight:this.peak,waterLevel:o.waterLevel,texSize:[i,i]}),nd(this.gl,this.framebuffers.shadow,i)}}var nD=(o)=>o%2,af=28,lf=14,$m=8,um=0.001,bS=0.00065,fS=3840;class ac{gl;earthDem;programs;tracePrograms=new Map;terrain;targets;noiseVolume;blueNoiseTable;earthDemTexture;starMap;readyCrowns=new Set;hasBakedTerrain=!1;previewNeedsDetail=!1;capabilities;constructor(o,i,c){this.gl=o;this.earthDem=i;this.capabilities=aE(o),o.disable(o.DITHER),this.programs={terrain:ll(o,HE,"Terrain"),erosionFlow:ll(o,LE,"Erosion flow"),erosionStep:ll(o,IE,"Erosion step"),erosionSeed:ll(o,EE,"Erosion seed"),erosionResolve:ll(o,mE,"Erosion resolve"),surface:ll(o,CE,"Surface"),shadow:ll(o,FE,"Shadow"),probe:ll(o,TE,"Probe"),noise:ll(o,RE,"Noise"),finish:ll(o,yE,"Finish")},this.earthDemTexture=kI(o,i),this.noiseVolume=pE(o,this.programs.noise),this.terrain=new tf(o,{surfaceFormat:this.capabilities.surfaceFormat,programs:this.programs,earthDemTexture:this.earthDemTexture,noiseVolume:this.noiseVolume}),this.targets=new jb(o,this.capabilities),this.blueNoiseTable=DE(o),this.starMap=new kb(o,{deviceClass:this.capabilities.deviceClass,maxTextureSize:o.getParameter(o.MAX_TEXTURE_SIZE),onReady:()=>c?.()})}static create(o,i,c){let u=o.getContext("webgl2",{alpha:!1,depth:!1,antialias:!1,preserveDrawingBuffer:!0,powerPreference:"high-performance"});if(!u)throw Error("Landscape Lab needs WebGL 2. Turn on graphics acceleration and reload.");return new ac(u,i,c)}dispose(){this.starMap.dispose()}isReady(o){if(this.readyCrowns.has(o.crowns))return!0;if(![...Object.values(this.programs),this.trace(o.crowns)].every((c)=>c.isReady()))return!1;return this.readyCrowns.add(o.crowns),!0}trace(o){let i=this.tracePrograms.get(o);if(i)return i;let c=ll(this.gl,om(o),o==="volume"?"Trace (volume crowns)":"Trace");return this.tracePrograms.set(o,c),c}get accumQuantized(){return this.capabilities.accumulation==="rgba8"?1:0}get isContextLost(){return this.gl.isContextLost()}get maxImageSize(){let o=this.gl;return Math.min(o.getParameter(o.MAX_TEXTURE_SIZE),o.getParameter(o.MAX_RENDERBUFFER_SIZE))}prepare(o){Bt(this.gl,me.earthDem,this.gl.TEXTURE_2D,this.earthDemTexture),this.terrain.prepare(o),this.hasBakedTerrain=!0}groundHeight(o,i){return this.terrain.groundHeight(o,i)}surfaceLevel(o,i,c){return Math.max(this.groundHeight(i,c),o.waterLevel)}surfaceLevelForFrame(o){let i=o.camera.lat??o.scene.earth.latDeg,c=o.camera.lon??o.scene.earth.lonDeg,u=Math.max(Fn(this.earthDem,i,c).elevationKm,o.scene.waterLevel);if(!this.hasBakedTerrain||o.camera.altitude>=af)return u;let D=this.surfaceLevel(o.scene,o.camera.x,o.camera.z);if(o.camera.altitude<=lf)return D;let b=(o.camera.altitude-lf)/(af-lf),A=b*b*(3-2*b);return D*(1-A)+u*A}basis(o){return e8(o.camera,this.surfaceLevelForFrame(o))}createTarget(o,i){return this.targets.create(o,i)}createStillTarget(o,i){return this.targets.createStill(o,i)}disposeTarget(o){this.targets.dispose(o)}async prepareStillStarMap(o,i,c){if(o.stars<=um&&i<$m)return;if(await this.starMap.ensureRuntimeForExport(),c>=fS&&this.starMap.canUseDetail)await this.starMap.ensureDetail()}releaseStillStarMap(){if(!this.previewNeedsDetail)this.starMap.releaseDetail()}accumulate(o,i,c,u){let D=this.gl;if(!this.hasBakedTerrain||i.camera.altitude<af)this.prepare(i.scene);let b=nD(o.samples),A=nD(o.samples+1),B=o.samples,L=this.basis(i),y=i.camera.lat??i.scene.earth.latDeg,S=i.camera.lon??i.scene.earth.lonDeg,R=L0(y,S),I=Nu(R,td).frac;if(i.scene.stars>um||i.camera.altitude>=$m){if(this.starMap.requestRuntime(),c!==2&&!u){let g=2*L.tanHalfFov/Math.max(1,o.height);if(this.previewNeedsDetail=g<bS&&this.starMap.canUseDetail,this.previewNeedsDetail)this.starMap.ensureDetail();else this.starMap.releaseDetail()}}let N=dE({latDeg:y,emitterDir:i.scene.sunDir,isMoonlight:i.scene.isMoonlight}),X=this.starMap.state;if(D.bindFramebuffer(D.FRAMEBUFFER,o.framebuffers[b]),D.viewport(0,0,o.width,o.height),this.setScissor(u),this.bindBakedTextures(),Bt(D,me.history,D.TEXTURE_2D,o.textures[A]),this.trace(i.scene.crowns).use({...i.scene.shading,...cE(i),heightTex:me.height,surfaceTex:me.surface,shadowTex:me.shadow,valleyFloorTex:me.valleyFloor,noiseTex:me.noise,blueNoiseTex:me.blueNoise,earthDemTex:me.earthDem,starMapTex:me.starMap,starMapFaceSize:X.faceSize,starMapEncoded:X.encoded,earthEast:R.east,earthUp:R.up,earthNorth:R.north,weatherAnchor:i.scene.weatherAnchor,cloudOriginFrac:I,celestialEast:N.east,celestialUp:N.up,celestialNorth:N.north,cameraAltitudeKm:i.camera.altitude,blueSequence:[B*0.8191725134%1,B*0.6710436067%1,B*0.5497004779%1],history:me.history,accumQuantized:this.accumQuantized,resolution:[o.width,o.height],subpixel:[(B*0.754877666+0.5)%1-0.5,(B*0.56984029+0.5)%1-0.5],sequence:B*0.61803398875%1,blend:B/(B+1),eye:L.eye,camForward:L.forward,camRight:L.right,camUp:L.up,tanHalfFov:L.tanHalfFov,tileSize:yn,maxHeight:this.terrain.peakHeight,quality:c}),ol(D),D.disable(D.SCISSOR_TEST),!u)this.completeSample(o)}completeSample(o){let i=this.gl;i.bindFramebuffer(i.FRAMEBUFFER,null),Bt(i,me.image,i.TEXTURE_2D,o.textures[nD(o.samples)]),i.generateMipmap(i.TEXTURE_2D),o.samples+=1}resolve(o,i,c){let u=this.gl,D=o.textures[nD(o.samples+1)];u.bindFramebuffer(u.FRAMEBUFFER,c.framebuffer),u.viewport(0,0,c.width,c.height),Bt(u,me.image,u.TEXTURE_2D,D),this.programs.finish.use({...i.scene.grade,...$E(this.basis(i),i.scene,o.width/o.height),image:me.image,accumQuantized:this.accumQuantized,resolution:[c.width,c.height],sourceHeight:o.height}),ol(u)}readImage(o,i){let c=this.gl,{width:u,height:D,readback:b}=o;if(!b)throw Error("readImage needs a target made by createStillTarget.");this.resolve(o,i,{framebuffer:b.framebuffer,width:u,height:D});let A=new Uint8ClampedArray(u*D*4),B=u*4,L=Math.max(1,Math.floor(16777216/B));for(let y=0;y<D;y+=L){let S=Math.min(L,D-y),R=new Uint8Array(S*B);c.readPixels(0,y,u,S,c.RGBA,c.UNSIGNED_BYTE,R);for(let I=0;I<S;I++)A.set(R.subarray(I*B,(I+1)*B),(D-1-(y+I))*B)}return c.bindFramebuffer(c.FRAMEBUFFER,null),new ImageData(A,u,D)}readCanvas(){let o=this.gl,{width:i,height:c}=o.canvas,u=i*4,D=new Uint8Array(u*c);o.bindFramebuffer(o.FRAMEBUFFER,null),o.readPixels(0,0,i,c,o.RGBA,o.UNSIGNED_BYTE,D);let b=new Uint8ClampedArray(u*c);for(let A=0;A<c;A++)b.set(D.subarray(A*u,(A+1)*u),(c-1-A)*u);return new ImageData(b,i,c)}setScissor(o){let i=this.gl;if(!o)return;i.enable(i.SCISSOR_TEST),i.scissor(o.x,o.y,o.width,o.height)}bindBakedTextures(){let o=this.gl;this.terrain.bindTextures(),Bt(o,me.noise,o.TEXTURE_3D,this.noiseVolume),Bt(o,me.blueNoise,o.TEXTURE_2D,this.blueNoiseTable),Bt(o,me.earthDem,o.TEXTURE_2D,this.earthDemTexture),Bt(o,me.starMap,o.TEXTURE_CUBE_MAP,this.starMap.state.texture)}}var rD=0.008,BS=[0,1.5,3,4.8,6.8,9],AS=12,Dm=16,pm=[0.8,1.8,3.2,5.2,7.8,11.5];function HS(o,i,c,u,D){let b=Math.sin(c),A=Math.cos(c),B=A,L=-b,y=0,S=0,R=!1;for(let ee=0;ee<pm.length;ee++){let w=pm[ee],_=o+b*w,ie=i+A*w,le=D(_,ie)-u;if(ee<=1){if(le>0.08){R=!0;break}if(le<=rD)y+=1.8}else if(ee===2)if(le<=rD)y+=1.5;else S=Math.max(S,Math.min(le,1.9));else if(le<=rD)y+=0.7;else S=Math.max(S,Math.min(le,2.2))}if(R||y<2.2)return-1e6;let I=Math.max(0,D(o+b*2.8-B*2.4,i+A*2.8-L*2.4)-u),H=Math.max(0,D(o+b*2.8+B*2.4,i+A*2.8+L*2.4)-u),N=Math.min(I,1.4)+Math.min(H,1.4),X=Math.max(0,D(o-B*0.9,i-L*0.9)-u),g=Math.max(0,D(o+B*0.9,i+L*0.9)-u),Y=(X>0.15?2.5:0)+(g>0.15?2.5:0);return y*1.15+N*1.35+S*2.4-Y}function hm(o,i,c){if(o.altitude>=12)return o;let u=Number(i.terrain.fjordStrength??0),D=Number(i.terrain.hasValleyLake??0)>0.5,b=Number(i.terrain.hasLake??0)>0.5;if(!(u>=0.35||D||b))return o;let B=i.waterLevel,L=null;for(let R of BS){let I=R===0?1:AS;for(let H=0;H<I;H++){let N=H*Math.PI*2/I,X=Math.sin(N)*R,g=Math.cos(N)*R;if(c(X,g)>B+rD)continue;for(let Y=0;Y<Dm;Y++){let ee=Y*Math.PI*2/Dm-Math.PI,w=HS(X,g,ee,B,c)-R*0.12;if(!L||w>L.score)L={x:X,z:g,yaw:ee,score:w}}}}if(!L||L.score<1.5)return o;let y=u>=0.35,S=i.earth.localReliefKm>=0.9&&!y;return{...o,x:Number(L.x.toFixed(3)),z:Number(L.z.toFixed(3)),altitude:al(y?0.11:S?0.32:0.16),yaw:Number(L.yaw.toFixed(4)),pitch:wl((y?-1.5:S?-1.5:0.5)*tl)}}var bm=24,fm=2400000,PS=420000,LS=900000,IS=16,ES=200,mS=2,Bm={width:640,height:360},Am=0.85,CS=640,FS=50,TS=40,RS=24,of=28,yS=8,SS=0.001,QS=0.25,JS=0.15,xS=[-8,75],gS=16,XS=400,MS=1.5,Hm=120,mm=new Set(["KeyW","KeyA","KeyS","KeyD"]),qS=new Set([...mm,"KeyQ","KeyE","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"]);function NS(o){let i=o.deltaMode===1?gS:o.deltaMode===2?XS:1;return Math.max(-Hm,Math.min(Hm,o.deltaY*i))}var nf=()=>new Promise((o)=>requestAnimationFrame(o)),Pm=(o=0)=>new Promise((i)=>setTimeout(i,o));class Cm extends Error{constructor(o){super("This device ran out of graphics memory while preparing the picture, even at a small size. "+"Close other tabs and apps, then try Draft quality at “This screen”. "+`(Technical detail: ${o.message})`);this.name="StillMemoryError"}}function vS(o,i,c){let u=[];for(let D=0;D<i;D+=c)for(let b=0;b<o;b+=c)u.push({x:b,y:D,width:Math.min(c,o-b),height:Math.min(c,i-D)});return u}function Lm(o,i){let u=new OffscreenCanvas(o.width,o.height).getContext("2d");if(!u)return o;return u.putImageData(o,0,0),i(u),u.getImageData(0,0,o.width,o.height)}function Im(o,i){return ju(o,i)}function Em(o,i,c){if(c.lat!==void 0&&c.lon!==void 0)return I0(o,c.lat,c.lon);return Us(o,i.seed)}class rf{canvas;listener;renderer;earthDem;settings;scene;cameraState;mode="look";target=null;targetKey="";lastInteraction=0;lastTick=0;drag=null;pointers=new Map;pinchDistance=null;contextLost=!1;pointerClient=null;canvasRect=null;keys=new Set;boost=!1;busy=!1;traceVersion=0;cameraVersion=0;gradeDirty=!1;liveTerrainStale=!1;cachedSurfaceElevationKm=0;cloudOffset=[0,0];weatherAnchor=null;earthCache=null;lastIdleSampleAt=0;yieldIdleFrame=!1;pendingCameraNotify=!1;pendingSunNotify=null;notifyFrame=0;viewListeners=new Set;stillQueue=Promise.resolve();thumbnailQueue=Promise.resolve();animation=0;clock=0;playing=!1;resizeObserver;constructor(o,i,c,u,D){this.canvas=o;this.listener=D;this.earthDem=i,this.renderer=ac.create(o,i,()=>this.onStarMapReady()),this.settings=c,this.cameraState=u,this.scene=io(c,this.resolveLocation(c,u)),this.weatherAnchor=this.scene.weatherAnchor,this.cachedSurfaceElevationKm=this.renderer.surfaceLevelForFrame({scene:this.scene,camera:u,time:0}),this.resizeObserver=new ResizeObserver(()=>this.resize()),this.resizeObserver.observe(o),this.resize(),this.attachInput(),this.scheduleTick()}resolveLocation(o,i){let c=i.lat!==void 0&&i.lon!==void 0?`c:${i.lat},${i.lon}`:`s:${o.seed}`;if(this.earthCache&&this.earthCache.key===c)return this.earthCache.location;let u=Em(this.earthDem,o,i);return this.earthCache={key:c,location:u},u}ensureLiveTerrain(){if(!this.liveTerrainStale||this.contextLost||this.cameraState.altitude>=of||!this.rendererReady())return;this.renderer.prepare(this.scene),this.liveTerrainStale=!1}scheduleTick(){if(this.animation===0&&!this.contextLost)this.animation=requestAnimationFrame(this.tick)}notifyViewListeners(){for(let o of this.viewListeners)o()}subscribeView(o){return this.viewListeners.add(o),()=>this.viewListeners.delete(o)}scheduleUiNotify(){if(this.notifyFrame!==0)return;this.notifyFrame=requestAnimationFrame(()=>{this.notifyFrame=0,this.flushUiNotifications()})}flushUiNotifications(){if(this.notifyFrame!==0)cancelAnimationFrame(this.notifyFrame),this.notifyFrame=0;if(this.pendingSunNotify){let o=this.pendingSunNotify;this.pendingSunNotify=null,this.listener.onSunDrag(o)}if(this.pendingCameraNotify)this.pendingCameraNotify=!1,this.listener.onCameraChange(this.cameraState)}get earthLocation(){return this.resolveLocation(this.settings,this.cameraState)}get resolvedScene(){return this.scene}get camera(){return this.cameraState}get surfaceElevationKm(){if(this.liveTerrainStale)return this.cachedSurfaceElevationKm;return this.cachedSurfaceElevationKm=this.renderer.surfaceLevelForFrame({scene:this.scene,camera:this.cameraState,time:this.clock}),this.cachedSurfaceElevationKm}get aspect(){return this.canvas.width/Math.max(1,this.canvas.height)}get maxImageSize(){return this.renderer.maxImageSize}get deviceClass(){return this.renderer.capabilities.deviceClass}get capabilities(){return this.renderer.capabilities}get exportTileEdge(){return eD[this.deviceClass].exportTile}screenBrightness(){return ku(this.renderer.readCanvas())}checkStillSupport(){if(this.busy)return{available:!0,precisionNotice:this.precisionNotice};try{return this.renderer.disposeTarget(this.renderer.createStillTarget(Bm.width,Bm.height)),{available:!0,precisionNotice:this.precisionNotice}}catch(o){if(!(o instanceof Sn))throw o;return{available:!1,reason:`This device cannot prepare a picture of any size right now: it ran out of graphics memory. Close other tabs and apps, then open this panel again. (Technical detail: ${o.message})`}}}get precisionNotice(){return this.renderer.capabilities.accumulation==="rgba8"?k8:null}captureView(o){let i=this.renderer.readCanvas();if(!o)return i;this.ensureLiveTerrain();let c={scene:this.scene,camera:this.cameraState,time:this.clock};return Lm(i,(u)=>o(u,this.viewOf(c,i.width,i.height)))}withCloudOffset(o){let[i,c]=this.cloudOffset,u=this.weatherAnchor??o.weatherAnchor;if(i===0&&c===0&&u===o.weatherAnchor)return o;let[D,b]=o.cloudShift;return{...o,cloudShift:[D+i,b+c],weatherAnchor:u}}resolveCurrentScene(o,i){return this.withCloudOffset(io(o,this.resolveLocation(o,i)))}setSettings(o){if(Sb(this.settings,o))return;let i=Qb(this.settings,o);if(this.settings=o,this.scene=this.resolveCurrentScene(o,this.cameraState),i&&this.target&&this.target.samples>0){this.gradeDirty=!0,this.scheduleTick();return}this.traceVersion+=1,this.touch()}setView(o,i){let c={...i,pitch:wl(i.pitch),altitude:al(i.altitude)},u=!Sb(this.settings,o),D=c.x!==this.cameraState.x||c.z!==this.cameraState.z||c.altitude!==this.cameraState.altitude||c.yaw!==this.cameraState.yaw||c.pitch!==this.cameraState.pitch||c.fov!==this.cameraState.fov||c.lat!==this.cameraState.lat||c.lon!==this.cameraState.lon;if(!u&&!D)return this.cameraState;let b=u&&!D&&Qb(this.settings,o);if(this.settings=o,this.cameraState=c,this.cloudOffset=[0,0],this.scene=io(o,this.resolveLocation(o,c)),this.weatherAnchor=this.scene.weatherAnchor,b&&this.target&&this.target.samples>0)return this.gradeDirty=!0,this.scheduleTick(),this.cameraState;if(u)this.traceVersion+=1;if(D)this.cameraVersion+=1;return this.touch(),this.notifyViewListeners(),this.cameraState}frameScenicView(o,i){let c={...i,pitch:wl(i.pitch),altitude:al(i.altitude)},u=io(o,this.resolveLocation(o,c)),D=c;if(c.altitude<of&&!this.contextLost&&this.rendererReady())this.renderer.prepare(u),this.liveTerrainStale=!1,D=hm(c,u,(b,A)=>this.renderer.groundHeight(b,A));return this.setView(o,D)}setMode(o){this.mode=o}setPlaying(o){if(this.playing===o)return;if(this.playing=o,o){this.scheduleTick();return}this.scheduleTick()}birdView(o,i){return this.ensureLiveTerrain(),this.viewOf({scene:this.scene,camera:this.cameraState,time:this.clock},o,i)}viewOf(o,i,c){return{basis:this.renderer.basis(o),width:i,height:c,haze:o.scene.haze,groundHeight:(u,D)=>this.renderer.groundHeight(u,D)}}setCamera(o){let i={...o,pitch:wl(o.pitch),altitude:al(o.altitude)},c=i.lat!==this.cameraState.lat||i.lon!==this.cameraState.lon;if(this.cameraState=i,this.cameraVersion+=1,c)this.cloudOffset=[0,0],this.scene=io(this.settings,this.resolveLocation(this.settings,i)),this.weatherAnchor=this.scene.weatherAnchor;this.touch(),this.notifyViewListeners()}applyFlightCamera(o){let i={...o,pitch:wl(o.pitch),altitude:al(o.altitude)},c=Z8(i,this.scene.earth);if(!(c.lat!==this.cameraState.lat||c.lon!==this.cameraState.lon)){this.cameraState=c,this.cameraVersion+=1,this.touch(),this.notifyViewListeners();return}this.cloudOffset=[this.cloudOffset[0]+i.x,this.cloudOffset[1]+i.z];let D=this.resolveCurrentScene(this.settings,c),b=c;if(c.altitude<of&&this.rendererReady()&&!this.contextLost){let A=this.renderer.surfaceLevel(this.scene,i.x,i.z);this.renderer.prepare(D),this.liveTerrainStale=!1;let B=this.renderer.surfaceLevel(D,c.x,c.z);b={...c,altitude:al(A+i.altitude-B)}}this.scene=D,this.cameraState=b,this.cameraVersion+=1,this.touch(),this.notifyViewListeners()}renderStill(o){let i=this.stillQueue.then(()=>this.renderStillNow(o,!1));return this.stillQueue=i.catch(()=>{return}),i}renderThumbnail(o){let i=this.thumbnailQueue.then(()=>this.renderStillNow(o,!0));return this.thumbnailQueue=i.catch(()=>{return}),i}isMainViewPending(){if(this.contextLost||!this.rendererReady())return!0;if(this.isInteracting(performance.now()))return!0;if(this.playing)return!1;let o=this.currentIdleTargetKey();return!this.target||this.targetKey!==o||this.target.samples<bm}currentIdleTargetKey(){let o=this.canvas.width*this.canvas.height,i=Math.min(1,Math.sqrt(fm/Math.max(1,o))),c=Math.max(1,Math.round(this.canvas.width*i)),u=Math.max(1,Math.round(this.canvas.height*i));return`${this.traceVersion}|${this.cameraVersion}|${c}|${u}|0`}async waitForMainPriority(o){while(this.busy||this.isMainViewPending()){if(o?.aborted)throw new DOMException("Render cancelled","AbortError");await nf()}if(o?.aborted)throw new DOMException("Render cancelled","AbortError")}async renderStillNow(o,i){let c=o.camera.lat!==void 0&&o.camera.lon!==void 0&&this.earthCache?.key===`c:${o.camera.lat},${o.camera.lon}`?this.earthCache.location:Em(this.earthDem,o.settings,o.camera),u=io(o.settings,c);while(!this.renderer.isReady(u)){if(o.signal?.aborted)throw new DOMException("Render cancelled","AbortError");await nf()}if(i)await Pm(RS),await this.waitForMainPriority(o.signal);if(o.signal?.aborted)throw new DOMException("Render cancelled","AbortError");this.busy=!0;try{if(!i)this.releasePreviewTarget();if(!i)await this.renderer.prepareStillStarMap(u,o.camera.altitude,Math.max(o.width,o.height));if(o.signal?.aborted)throw new DOMException("Render cancelled","AbortError");let D=this.allocateStillTarget(o.width,o.height,i);try{if(u.terrainKey!==this.scene.terrainKey||u.shadowKey!==this.scene.shadowKey)this.liveTerrainStale=!0;return await this.accumulateStill(D,u,o,i)}finally{this.renderer.disposeTarget(D)}}finally{if(!i)this.renderer.releaseStillStarMap();if(this.busy=!1,this.isMainViewPending()||this.gradeDirty)this.scheduleTick()}}async accumulateStill(o,i,c,u){let{width:D,height:b}=o,{samples:A}=c,B=u?ks.preview:ks.final,L={scene:i,camera:{...c.camera,fov:t8(c.camera.fov,this.aspect,D/b)},time:this.clock},y=vS(D,b,this.exportTileEdge),S=y.length*A,R=0,I=1;for(let N=0;N<A;N++){for(let X=0;X<y.length;){if(u&&this.isMainViewPending())this.busy=!1,this.scheduleTick(),await this.waitForMainPriority(c.signal),this.busy=!0;let g=performance.now(),Y=Math.min(y.length,X+I);for(;X<Y;X++)this.renderer.accumulate(o,L,B,y[X]);if(R+=I,c.onProgress?.(Math.min(1,R/S)),u)await Pm(0);if(await nf(),c.signal?.aborted)throw new DOMException("Render cancelled","AbortError");I=performance.now()-g<FS?I+1:Math.max(1,I-1)}this.renderer.completeSample(o)}let H=this.renderer.readImage(o,L);return c.decorate?Lm(H,(N)=>c.decorate?.(N,this.viewOf(L,D,b))):H}releasePreviewTarget(){if(this.target)this.renderer.disposeTarget(this.target);this.target=null,this.targetKey=""}allocateStillTarget(o,i,c=!1){let u=o,D=i,b=!c;for(;;)try{return this.renderer.createStillTarget(u,D)}catch(A){if(!(A instanceof Sn))throw A;if(!b){this.releasePreviewTarget(),b=!0;continue}let B={width:Math.floor(u*Am),height:Math.floor(D*Am)};if(Math.max(B.width,B.height)<CS)throw new Cm(A);({width:u,height:D}=B)}}dispose(){if(cancelAnimationFrame(this.animation),this.animation=0,this.notifyFrame!==0)cancelAnimationFrame(this.notifyFrame),this.notifyFrame=0;if(this.viewListeners.clear(),this.resizeObserver.disconnect(),this.detachInput(),this.target)this.renderer.disposeTarget(this.target);this.renderer.dispose()}onStarMapReady(){if(this.busy)return;if(!(this.scene.stars>SS||this.cameraState.altitude>=yS))return;if(this.target)this.target.samples=0;this.targetKey="",this.scheduleTick()}touch(){this.lastInteraction=performance.now(),this.yieldIdleFrame=!1,this.scheduleTick()}resize(){let o=Math.min(devicePixelRatio,mS),i=Math.max(1,Math.round(this.canvas.clientWidth*o)),c=Math.max(1,Math.round(this.canvas.clientHeight*o)),u=this.canvas.getBoundingClientRect();if(this.canvasRect={left:u.left,top:u.top,width:u.width,height:u.height},i===this.canvas.width&&c===this.canvas.height)return;this.canvas.width=i,this.canvas.height=c,this.targetKey="",this.scheduleTick(),this.notifyViewListeners()}isInteracting(o){return this.drag!==null||this.keys.size>0||o-this.lastInteraction<ES}tick=(o)=>{this.animation=0;let i=Math.min(0.1,(o-(this.lastTick||o))/1000);if(this.lastTick=o,this.contextLost)return;if(this.busy||!this.rendererReady()){this.scheduleTick();return}if(this.flyWithKeys(i),this.playing)this.clock+=i;let c=this.isInteracting(o),u=this.playing&&!c,D=c?PS:u?LS:fm,b=this.canvas.width*this.canvas.height,A=Math.min(1,Math.sqrt(D/Math.max(1,b))),B=Math.max(1,Math.round(this.canvas.width*A)),L=Math.max(1,Math.round(this.canvas.height*A)),y=this.ensureTarget(B,L,c),S=c||u?1:bm,R={scene:this.scene,camera:this.cameraState,time:this.clock};if(!u&&y.samples>=S){if(this.gradeDirty)this.renderer.resolve(y,R,{framebuffer:null,width:this.canvas.width,height:this.canvas.height}),this.gradeDirty=!1;if(c||this.playing||this.keys.size>0||this.drag!==null)this.scheduleTick();return}if(!c&&!u&&y.samples>0&&this.yieldIdleFrame){this.yieldIdleFrame=!1,this.scheduleTick();return}if(u&&y.samples>=IS+2)y.samples-=2;if(this.renderer.accumulate(y,R,c?ks.motion:ks.preview),this.liveTerrainStale=!1,this.cachedSurfaceElevationKm=this.renderer.surfaceLevelForFrame(R),this.renderer.resolve(y,R,{framebuffer:null,width:this.canvas.width,height:this.canvas.height}),this.gradeDirty=!1,this.listener.onConverge(u?S:y.samples,S),!c&&!u){if(this.lastIdleSampleAt>0&&o-this.lastIdleSampleAt>TS)this.yieldIdleFrame=!0;this.lastIdleSampleAt=o}else this.lastIdleSampleAt=0;if(u||c||this.playing||this.keys.size>0||this.drag!==null||y.samples<S)this.scheduleTick()};rendererReady(){try{return this.renderer.isReady(this.scene)}catch(o){return cancelAnimationFrame(this.animation),this.animation=0,this.listener.onError(o instanceof Error?o.message:String(o)),!1}}ensureTarget(o,i,c){let u=`${this.traceVersion}|${this.cameraVersion}|${o}|${i}|${c?1:0}`;if(!(this.target&&this.target.width===o&&this.target.height===i)){if(this.target)this.renderer.disposeTarget(this.target);this.target=this.renderer.createTarget(o,i)}else if(u!==this.targetKey&&this.target)this.target.samples=0;return this.targetKey=u,this.target}hasSteeringKey(){for(let o of mm)if(this.keys.has(o))return!0;return!1}currentCursorOffset(){if(!this.pointerClient||!this.canvasRect)return null;return V8(this.pointerClient,this.canvasRect)}flyWithKeys(o){if(this.keys.size===0)return;this.ensureLiveTerrain();let i=(...D)=>D.some((b)=>this.keys.has(b)),c={forward:(i("KeyW","ArrowUp")?1:0)-(i("KeyS","ArrowDown")?1:0),strafe:(i("KeyD","ArrowRight")?1:0)-(i("KeyA","ArrowLeft")?1:0),climb:(i("KeyE")?1:0)-(i("KeyQ")?1:0),speedScale:this.boost?j8:1,steering:this.drag===null&&this.hasSteeringKey()?this.currentCursorOffset():null},u=_8(this.cameraState,c,{deltaSeconds:o,surfaceLevel:(D,b)=>this.renderer.surfaceLevel(this.scene,D,b)});this.applyFlightCamera(u),this.pendingCameraNotify=!0,this.scheduleUiNotify()}moveCameraForward(o){this.ensureLiveTerrain();let i=this.cameraState,c=Math.cos(i.pitch),u=Math.sin(i.yaw)*c*o,D=Math.sin(i.pitch)*o,b=Math.cos(i.yaw)*c*o,A=i.x+u,B=i.z+b,L=i.altitude<wb?this.renderer.surfaceLevel(this.scene,A,B)-this.renderer.surfaceLevel(this.scene,i.x,i.z):0;this.applyFlightCamera({...i,x:A,z:B,altitude:al(i.altitude+D-L)}),this.pendingCameraNotify=!0,this.scheduleUiNotify()}currentPinchDistance(){if(this.pointers.size<2)return null;let[o,i]=[...this.pointers.values()];if(!o||!i)return null;return Math.hypot(i.x-o.x,i.y-o.y)}onPointerDown=(o)=>{if(o.pointerType==="mouse"&&o.button!==0&&o.button!==2)return;if(this.canvas.setPointerCapture(o.pointerId),this.pointers.set(o.pointerId,{x:o.clientX,y:o.clientY}),this.pointers.size>=2){this.drag=null,this.pinchDistance=this.currentPinchDistance();return}this.drag={pointerId:o.pointerId,x:o.clientX,y:o.clientY,bearing:this.settings.bearing,elevation:this.settings.elevation,moved:!1}};onPointerMove=(o)=>{if(this.pointers.has(o.pointerId))this.pointers.set(o.pointerId,{x:o.clientX,y:o.clientY});if(this.pointers.size>=2){let b=this.currentPinchDistance();if(b!==null&&this.pinchDistance!==null){let B=(b-this.pinchDistance)*0.004*(0.25+Math.min(this.cameraState.altitude,Wu)*1.8);if(Math.abs(B)>0.000001)this.moveCameraForward(B)}this.pinchDistance=b;return}if(!this.drag||this.drag.pointerId!==o.pointerId)return;if(o.pointerType==="mouse"&&o.buttons===0){this.drag=null,this.pointers.delete(o.pointerId);return}let i=o.clientX-this.drag.x,c=o.clientY-this.drag.y;if(i===0&&c===0)return;if(this.mode==="sun"||(o.buttons&2)!==0){this.drag={...this.drag,moved:!0};let[b,A]=xS,B=(this.drag.bearing+i*QS+540)%360-180,L=Math.min(A,Math.max(b,this.drag.elevation-c*JS));this.setSettings({...this.settings,bearing:B,elevation:L}),this.pendingSunNotify={bearing:B,elevation:L},this.scheduleUiNotify();return}let D=this.cameraState.fov*tl/Math.max(1,this.canvasRect?.height||this.canvas.clientHeight);this.drag={...this.drag,x:o.clientX,y:o.clientY,moved:!0},this.setCamera({...this.cameraState,yaw:this.cameraState.yaw-i*D,pitch:this.cameraState.pitch+c*D}),this.pendingCameraNotify=!0,this.scheduleUiNotify()};onPointerUp=(o)=>{if(this.canvas.hasPointerCapture(o.pointerId))this.canvas.releasePointerCapture(o.pointerId);let i=this.drag?.moved??!1,c=this.pointers.size>=2;if(this.pointers.delete(o.pointerId),this.pinchDistance=this.currentPinchDistance(),this.pointers.size===1){let[u,D]=[...this.pointers.entries()][0];this.drag={pointerId:u,x:D.x,y:D.y,bearing:this.settings.bearing,elevation:this.settings.elevation,moved:!1}}else if(this.pointers.size===0)this.drag=null;if(this.flushUiNotifications(),i||c)this.touch()};onWheel=(o)=>{o.preventDefault();let i=NS(o);if(Math.abs(i)<MS)return;let c=Math.min(this.cameraState.altitude,Wu),u=-i*0.0006*(0.25+c*1.5);this.moveCameraForward(u)};onContextLost=(o)=>{o.preventDefault(),this.contextLost=!0,this.target=null,this.targetKey="",this.listener.onError("Graphics context was reset by the device. Waiting to restore…")};onContextRestored=()=>{try{this.renderer=ac.create(this.canvas,this.earthDem,()=>this.onStarMapReady()),this.contextLost=!1,this.liveTerrainStale=!1,this.target=null,this.targetKey="",this.listener.onError(null),this.touch()}catch(o){this.listener.onError(o instanceof Error?o.message:String(o))}};onKeyDown=(o)=>{if(this.boost=o.shiftKey,o.metaKey||o.ctrlKey||o.altKey){this.clearHeldInput();return}if(Im(o.target,o.code)){this.keys.clear();return}if(!qS.has(o.code))return;o.preventDefault(),this.keys.add(o.code),this.scheduleTick()};onKeyUp=(o)=>{if(this.boost=o.shiftKey,o.key==="Meta"){this.clearHeldInput();return}if(this.keys.delete(o.code))this.flushUiNotifications(),this.touch()};onFocusIn=(o)=>{if(Im(o.target))this.keys.clear()};onWindowPointerDown=(o)=>{if(o.target!==this.canvas&&this.keys.size>0)this.keys.clear()};onCursorMove=(o)=>{if(o.pointerType==="touch")return;this.pointerClient={x:o.clientX,y:o.clientY}};onCursorLeave=()=>{this.pointerClient=null};clearHeldInput(){let o=this.keys.size>0;if(this.keys.clear(),this.boost=!1,this.drag=null,this.pointers.clear(),this.pinchDistance=null,this.pointerClient=null,this.flushUiNotifications(),o)this.touch()}onBlur=()=>{this.clearHeldInput()};onVisibilityChange=()=>{if(document.hidden)this.clearHeldInput()};onContextMenu=(o)=>o.preventDefault();attachInput(){this.canvas.addEventListener("pointerdown",this.onPointerDown),this.canvas.addEventListener("pointermove",this.onPointerMove),this.canvas.addEventListener("pointerup",this.onPointerUp),this.canvas.addEventListener("pointercancel",this.onPointerUp),this.canvas.addEventListener("wheel",this.onWheel,{passive:!1}),this.canvas.addEventListener("contextmenu",this.onContextMenu),this.canvas.addEventListener("webglcontextlost",this.onContextLost),this.canvas.addEventListener("webglcontextrestored",this.onContextRestored),addEventListener("pointermove",this.onCursorMove),addEventListener("pointerdown",this.onWindowPointerDown,!0),document.documentElement.addEventListener("pointerleave",this.onCursorLeave),addEventListener("keydown",this.onKeyDown),addEventListener("keyup",this.onKeyUp),addEventListener("focusin",this.onFocusIn),addEventListener("blur",this.onBlur),document.addEventListener("visibilitychange",this.onVisibilityChange)}detachInput(){this.canvas.removeEventListener("pointerdown",this.onPointerDown),this.canvas.removeEventListener("pointermove",this.onPointerMove),this.canvas.removeEventListener("pointerup",this.onPointerUp),this.canvas.removeEventListener("pointercancel",this.onPointerUp),this.canvas.removeEventListener("wheel",this.onWheel),this.canvas.removeEventListener("contextmenu",this.onContextMenu),this.canvas.removeEventListener("webglcontextlost",this.onContextLost),this.canvas.removeEventListener("webglcontextrestored",this.onContextRestored),removeEventListener("pointermove",this.onCursorMove),removeEventListener("pointerdown",this.onWindowPointerDown,!0),document.documentElement.removeEventListener("pointerleave",this.onCursorLeave),removeEventListener("keydown",this.onKeyDown),removeEventListener("keyup",this.onKeyUp),removeEventListener("focusin",this.onFocusIn),removeEventListener("blur",this.onBlur),document.removeEventListener("visibilitychange",this.onVisibilityChange)}}function Fm(o,i,c){let[u,D]=rl.useState(null),[b,A]=rl.useState(null),[B,L]=rl.useState(null),[y,S]=rl.useState(!1),R=rl.useRef(null),I=rl.useRef(new Set),H=rl.useRef(c);H.current=c;let N=rl.useRef(i),X=rl.useMemo(()=>({getSnapshot:()=>R.current,subscribe:(g)=>(I.current.add(g),()=>I.current.delete(g))}),[]);return rl.useEffect(()=>{let g=o.current;if(!g)return;let Y=!1,ee=null;return jI(O8).then((w)=>{if(Y)return;A(w),ee=new rf(g,w,N.current.settings,N.current.camera,{onSunDrag:(_)=>H.current.onSunDrag(_),onCameraChange:(_)=>H.current.onCameraChange(_),onConverge:(_,ie)=>{let re=R.current;if(re&&re.samples===_&&re.total===ie)return;R.current={samples:_,total:ie};for(let Z of I.current)Z();let le=_>=ie&&ie>1;S((Z)=>Z===le?Z:le)},onError:L}),D(ee)}).catch((w)=>{if(!Y)L(w instanceof Error?w.message:String(w))}),()=>{Y=!0,ee?.dispose()}},[o]),{controller:u,earthDem:b,error:B,refinementStore:X,mainRefined:y}}var so=Te(kt(),1);var Rm="RGBA8 texture, readPixels RGBA / UNSIGNED_BYTE";function YS(){return import.meta.url.split("/").pop()?.split("?")[0]??"unknown"}var GS=15;function Ta(o,i){return`${o.padEnd(GS)}${i}`}function wS(o){let i=o.framebufferStatus===null?"no framebuffer":`fb ${tE(o.framebufferStatus)}`,c=o.storedRadiance===null?"read refused":`read ${o.storedRadiance.toFixed(2)}`;return`${o.passed?"pass":`FAIL (${o.failure})`}, ${i}, ${c}`}function Tm(o){return o===null?"-":`${o.toFixed(1)} / 255`}function US(o){let i=o.screenBrightness&&o.pictureBrightness!==null?`${Math.round(100*o.pictureBrightness/o.screenBrightness)} % of screen`:"-";return[Ta("size asked",o.requested),Ta("size rendered",o.rendered??"-"),Ta("tile / spp",`${o.tileEdge} px / ${o.samples}`),Ta("readback",Rm),Ta("screen bright.",Tm(o.screenBrightness)),Ta("image bright.",`${Tm(o.pictureBrightness)} (${i})`),Ta("render time",o.renderMs===null?"-":`${(o.renderMs/1000).toFixed(1)} s`),Ta("file size",o.fileBytes===null?"-":`${(o.fileBytes/1024).toFixed(0)} KB`),Ta("result",o.result)]}function ym({capabilities:o,maxImageSize:i,tileEdge:c},u){return[Ta("build",YS()),Ta("gpu",o.gpu),Ta("device",o.deviceClass),Ta("accumulation",`${o.accumulation} (${o.accumulationForced?"forced by ?accum=":"chosen by probe"})`),Ta("max texture",`${i} px`),...Object.entries(o.extensions).map(([D,b])=>`${D}: ${b?"yes":"NO"}`),...o.probes.map((D)=>`${D.format}: ${wS(D)}`),"RGBA8: not probed, last resort","",...u?US(u):[Ta("tile / spp",`${c} px / no save yet`),Ta("readback",Rm)]].join(`
`)}function OS(){let o=eD[zb()].stillQuality;return Zu.find((i)=>i.id===o)??Zu[0]}function Sm(o,i){return`landscape-${Ca[o.landscape].name.toLowerCase().replace(/\s+/g,"-")}-${o.lighting}-${o.seed}-${i.width}x${i.height}.jpg`}function zS(o,i){return`Saved at ${i.width} × ${i.height}, not ${o.width} × ${o.height}: this device does not have enough graphics memory for the larger size. Pick a smaller size to skip this step.`}class df extends Error{constructor(){super("The picture came out black, so it was not saved. The screen shows the landscape correctly, but this device could not draw the large picture. Save the view on screen instead: it has a smaller size, but it looks the way you see it now.");this.name="BlankPictureError"}}function Qm(o,{settings:i,camera:c,decorate:u}){let D=so.useMemo(N8,[]),[b,A]=so.useState(D[0]),[B,L]=so.useState(OS),[y,S]=so.useState(null),[R,I]=so.useState(null),[H,N]=so.useState(null),[X,g]=so.useState(null),[Y,ee]=so.useState(null),[w]=so.useState(W8);async function _(){if(!o||y)return;let Z=v8(b,o.maxImageSize),ne=new AbortController,W=`${Z.width} × ${Z.height} · ${B.label}`,We={requested:`${Z.width} × ${Z.height}`,rendered:null,tileEdge:o.exportTileEdge,samples:B.samples,screenBrightness:null,pictureBrightness:null,renderMs:null,fileBytes:null,result:"rendering"},Ye=(He)=>{We={...We,...He},ee(We)};I(null),N(null),S({label:W,progress:0,cancel:()=>ne.abort()});try{Ye({screenBrightness:o.screenBrightness()});let He=performance.now(),je=await o.renderStill({settings:i,camera:c,width:Z.width,height:Z.height,samples:B.samples,signal:ne.signal,decorate:u,onProgress:(fe)=>S((Ce)=>Ce&&{...Ce,progress:fe})}),z=ku(je);if(Ye({rendered:`${je.width} × ${je.height}`,renderMs:performance.now()-He,pictureBrightness:z}),Y8(z,We.screenBrightness??0))throw new df;let be=await Zs(je);if(vb(be,Sm(i,je)),Ye({fileBytes:be.size,result:"saved"}),je.width!==Z.width)N(zS(Z,je))}catch(He){if(ne.signal.aborted){Ye({result:"cancelled"});return}let je=He instanceof Error?He.message:String(He);Ye({result:He instanceof df?"NOT SAVED: picture far darker than the screen":`FAILED: ${je}`}),I(je)}finally{S(null)}}function ie(){g(o?.checkStillSupport()??null)}async function re(){if(!o)return;try{let Z=o.captureView(u);vb(await Zs(Z),Sm(i,Z)),I(null)}catch(Z){I(Z instanceof Error?Z.message:String(Z))}}let le=w&&o?ym({capabilities:o.capabilities,maxImageSize:o.maxImageSize,tileEdge:o.exportTileEdge},Y):null;return{resolutions:D,resolution:b,setResolution:A,qualityOptions:Zu,quality:B,setQuality:L,job:y,error:R,notice:H,clearError:()=>I(null),save:_,support:X,checkSupport:ie,saveScreenView:re,readout:le}}var rd=Te(kt(),1);var KS=400;function Jm({settings:o,camera:i},c){let u=rd.useRef(null),D=rd.useRef(c);D.current=c,rd.useEffect(()=>{let b=setTimeout(()=>{let A=F0({settings:o,camera:i});if(A===u.current)return;(u.current===null?history.replaceState:history.pushState).call(history,null,"",A),u.current=A},KS);return()=>clearTimeout(b)},[o,i]),rd.useEffect(()=>{let b=()=>{let A=mr(location.hash);u.current=F0(A),D.current(A)};return addEventListener("hashchange",b),()=>removeEventListener("hashchange",b)},[])}var S0=Te(kt(),1);var id=Te(kt(),1);var k=Te(Ft(),1);function Pt({children:o,...i}){return k.jsx("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.7",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",...i,children:o})}var xm=()=>k.jsxs(Pt,{width:26,height:26,strokeWidth:1.6,children:[k.jsx("path",{d:"M2 19 9 8l4 6 3-4 6 9Z"}),k.jsx("circle",{cx:"17",cy:"5.5",r:"2"})]}),gm=()=>k.jsx(Pt,{children:k.jsx("path",{d:"M12 5v14M5 12h14"})}),Xm=()=>k.jsxs(Pt,{children:[k.jsx("path",{d:"M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"}),k.jsx("circle",{cx:"12",cy:"12",r:"3"})]}),Mm=()=>k.jsxs(Pt,{children:[k.jsx("circle",{cx:"12",cy:"12",r:"4"}),k.jsx("path",{d:"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"})]}),qm=()=>k.jsxs(Pt,{children:[k.jsx("path",{d:"M3 12a9 9 0 1 0 3-6.7L3 8"}),k.jsx("path",{d:"M3 3v5h5"})]}),Nm=()=>k.jsxs(Pt,{children:[k.jsx("path",{d:"M3 8.5A2.5 2.5 0 0 1 5.5 6H8l1.5-2h5L16 6h2.5A2.5 2.5 0 0 1 21 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5Z"}),k.jsx("circle",{cx:"12",cy:"13",r:"3.5"})]}),vm=()=>k.jsx(Pt,{children:k.jsx("path",{d:"M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"})}),Ym=()=>k.jsxs(Pt,{children:[k.jsx("path",{d:"M3 3l18 18"}),k.jsx("path",{d:"M10.6 5.1A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"})]}),Gm=()=>k.jsxs(Pt,{children:[k.jsx("rect",{x:"3.5",y:"3.5",width:"17",height:"17",rx:"4"}),k.jsx("circle",{cx:"8.5",cy:"8.5",r:"1",fill:"currentColor"}),k.jsx("circle",{cx:"15.5",cy:"15.5",r:"1",fill:"currentColor"}),k.jsx("circle",{cx:"15.5",cy:"8.5",r:"1",fill:"currentColor"}),k.jsx("circle",{cx:"8.5",cy:"15.5",r:"1",fill:"currentColor"}),k.jsx("circle",{cx:"12",cy:"12",r:"1",fill:"currentColor"})]}),wm=()=>k.jsxs(Pt,{children:[k.jsx("path",{d:"M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"}),k.jsx("circle",{cx:"16",cy:"6",r:"2"}),k.jsx("circle",{cx:"10",cy:"12",r:"2"}),k.jsx("circle",{cx:"18",cy:"18",r:"2"})]}),Um=()=>k.jsxs(Pt,{children:[k.jsx("path",{d:"M12 4v11M7 10l5 5 5-5"}),k.jsx("path",{d:"M4 19h16"})]}),iD=()=>k.jsx(Pt,{width:14,height:14,children:k.jsx("path",{d:"m6 15 6-6 6 6"})}),dD=()=>k.jsx(Pt,{width:16,height:16,children:k.jsx("path",{d:"M6 6l12 12M18 6 6 18"})}),Om=()=>k.jsx(Pt,{children:k.jsx("path",{d:"M7 4.5v15l12.5-7.5Z",fill:"currentColor"})}),zm=()=>k.jsx(Pt,{children:k.jsx("path",{d:"M8 5v14M16 5v14",strokeWidth:2.6})}),Km=()=>k.jsxs(Pt,{children:[k.jsx("circle",{cx:"18",cy:"5.5",r:"2.5"}),k.jsx("circle",{cx:"6",cy:"12",r:"2.5"}),k.jsx("circle",{cx:"18",cy:"18.5",r:"2.5"}),k.jsx("path",{d:"m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1"})]}),jm=()=>k.jsxs(Pt,{width:14,height:14,strokeWidth:1.8,children:[k.jsx("circle",{cx:"12",cy:"12",r:"9.5"}),k.jsx("path",{d:"M12 16v-4.5"}),k.jsx("circle",{cx:"12",cy:"8",r:"0.6",fill:"currentColor",stroke:"none"})]});function Vm({genus:o}){switch(o){case"cirrus":return k.jsxs(Pt,{width:16,height:16,strokeWidth:1.6,children:[k.jsx("path",{d:"M3 15c4-3 8-3 14-6 1.5-.8 3-1 4-1"}),k.jsx("path",{d:"M5 10c3-2 7-2 11-4"})]});case"cirrocumulus":return k.jsxs(Pt,{width:16,height:16,strokeWidth:1.6,children:[k.jsx("path",{d:"M3 10c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4.5 0 3 1.5 4.5 0"}),k.jsx("path",{d:"M4 15c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4.5 0"})]});case"cirrostratus":return k.jsxs(Pt,{width:16,height:16,strokeWidth:1.6,children:[k.jsx("circle",{cx:"12",cy:"10",r:"4.5",strokeDasharray:"2 2"}),k.jsx("path",{d:"M3 16h18"})]});case"altocumulus":return k.jsxs(Pt,{width:16,height:16,strokeWidth:1.6,children:[k.jsx("path",{d:"M4 13a2.5 2.5 0 0 1 2.2-2.5 3 3 0 0 1 5.6 0A2.5 2.5 0 0 1 14 13Z"}),k.jsx("path",{d:"M11 16a2 2 0 0 1 1.8-2 2.5 2.5 0 0 1 4.4 0A2 2 0 0 1 19 16Z"})]});case"altostratus":return k.jsx(Pt,{width:16,height:16,strokeWidth:1.6,children:k.jsx("path",{d:"M3 9h18M5 13h14M3 17h18"})});case"stratocumulus":return k.jsx(Pt,{width:16,height:16,strokeWidth:1.6,children:k.jsx("path",{d:"M3 15a2.8 2.8 0 0 1 2.5-2.8 3.6 3.6 0 0 1 6.5-1.2 3.2 3.2 0 0 1 5.8 1.2A2.5 2.5 0 0 1 21 15Z"})});case"stratus":return k.jsx(Pt,{width:16,height:16,strokeWidth:1.6,children:k.jsx("rect",{x:"3",y:"10",width:"18",height:"5",rx:"2.5"})});case"nimbostratus":return k.jsxs(Pt,{width:16,height:16,strokeWidth:1.6,children:[k.jsx("path",{d:"M4 13a3 3 0 0 1 2.7-3 4 4 0 0 1 7.6-.8A3 3 0 0 1 20 13Z"}),k.jsx("path",{d:"M8 16l-1 4M12 16l-1 4M16 16l-1 4"})]});case"cumulonimbus":return k.jsxs(Pt,{width:16,height:16,strokeWidth:1.6,children:[k.jsx("path",{d:"M5 7h15l-2 3h-3v6H8v-6H5Z"}),k.jsx("path",{d:"M11 16l-1.5 4M14 16l-1.5 4"})]});default:return k.jsx(Pt,{width:16,height:16,strokeWidth:1.6,children:k.jsx("path",{d:"M5 17h14a3.5 3.5 0 0 0 .5-6.9A5 5 0 0 0 9.6 8.5 4 4 0 0 0 5 17Z"})})}}var _m=Te(kt(),1),Tr=Te(Ft(),1);function VS(o){return o>=1?0:Math.min(2,Math.ceil(-Math.log10(o)))}var Qn=_m.memo(function({label:i,min:c,max:u,step:D,value:b,unit:A="",format:B,warning:L,active:y=!1,onDragStart:S,onChange:R}){let I=Math.max(0,Math.min(100,(b-c)/(u-c)*100)),H=B?B(b):`${b.toFixed(VS(D))}${A}`;return Tr.jsxs("label",{className:y?"slider slider-active":"slider",children:[Tr.jsxs("span",{className:"slider-head",children:[Tr.jsx("span",{children:i}),Tr.jsx("output",{children:H})]}),Tr.jsx("input",{type:"range",min:c,max:u,step:D,value:b,style:{"--fill":`${I}%`},onPointerDown:S,onChange:(N)=>R(Number(N.target.value))}),L&&Tr.jsx("span",{className:"slider-warning",role:"status",children:L})]})});var _e=Te(Ft(),1),Zm=!1;function _S(){if(Zm||typeof document>"u")return;Zm=!0;let o=document.createElement("div");if(!("popover"in o))return;if(o.popover="hint",o.popover==="hint")return;document.addEventListener("beforetoggle",(i)=>{let c=i,u=c.target;if(!u||c.newState!=="open")return;if(u.getAttribute("popover")==="hint"&&u.id){if(document.querySelector(`[popovertarget="${CSS.escape(u.id)}"]`))u.popover="auto"}},!0)}function sD(o){return`${Math.round(o).toLocaleString("en-US")} m`}function km({label:o,text:i}){let c=id.useId();return _e.jsxs("span",{className:"info-tip-wrap",onClick:(u)=>u.stopPropagation(),onKeyDown:(u)=>u.stopPropagation(),children:[_e.jsx("button",{type:"button",className:"info-tip-button","aria-label":o,popoverTarget:c,popoverTargetAction:"toggle",...{interestfor:c},children:_e.jsx(jm,{})}),_e.jsx("div",{id:c,role:"tooltip",className:"info-tip-popover",popover:"hint",children:i})]})}var ZS="Auto derives all ten cloud layers from place, latitude, season, time of day, and storminess. Switching to Manual copies the current derived values with no jump.",Wm=id.memo(function({mode:i,layers:c,resolved:u,activeSliderId:D,onSliderDragStart:b,onModeChange:A,onLayerChange:B}){return id.useEffect(()=>{_S()},[]),_e.jsxs("div",{className:"cloud-editor",children:[_e.jsxs("div",{className:"cloud-mode-row",children:[_e.jsxs("span",{className:"choice-label",children:["Cloud layers",_e.jsx(km,{label:"About cloud layers",text:ZS})]}),_e.jsxs("div",{className:"segmented cloud-mode-switch",role:"radiogroup","aria-label":"Cloud layer mode",children:[_e.jsx("button",{type:"button",role:"radio","aria-checked":i==="auto",className:i==="auto"?"active":"",onClick:()=>A("auto"),children:"Auto"}),_e.jsx("button",{type:"button",role:"radio","aria-checked":i==="manual",className:i==="manual"?"active":"",onClick:()=>A("manual"),children:"Manual"})]})]}),_e.jsx("div",{className:"cloud-bands","aria-label":"Cloud layer bands",children:n8.map((L)=>{let y=o8[L],S=Er[L];return _e.jsxs("div",{className:"cloud-band",children:[_e.jsxs("div",{className:"cloud-band-head",children:[_e.jsx("span",{children:y.label}),_e.jsx("span",{className:"cloud-band-range",children:y.rangeLabel})]}),S.map((R)=>{let I=zt[R],H=c[R],N=u.layers[R],X=Math.round(N.effectiveCoverage*100),g=N.enabled&&X>0?`${X}% · ${sD(N.baseMeters)}`:H.enabled?`0% · ${sD(N.baseMeters)}`:"Off";return _e.jsxs("details",{className:`cloud-layer-item${H.enabled?" enabled":""}`,children:[_e.jsxs("summary",{className:"cloud-layer-summary",children:[_e.jsxs("span",{className:"cloud-layer-main",children:[_e.jsx("span",{className:"cloud-layer-icon",children:_e.jsx(Vm,{genus:R})}),_e.jsx("span",{className:"cloud-layer-name",children:I.name})]}),_e.jsxs("span",{className:"cloud-layer-meta",children:[_e.jsx("span",{className:"cloud-layer-stat",children:g}),_e.jsx(km,{label:`About ${I.name}`,text:I.shortInfo}),_e.jsx("input",{type:"checkbox",className:"cloud-layer-toggle","aria-label":`Enable ${I.name}`,checked:H.enabled,onClick:(Y)=>Y.stopPropagation(),onChange:(Y)=>{let ee=Y.target.checked;B(R,{enabled:ee,...ee&&H.coverage<=0.02?{coverage:0.85}:{}})}})]})]}),_e.jsxs("div",{className:"cloud-layer-body",children:[i==="auto"&&_e.jsx("p",{className:"cloud-derived-note",children:"Derived by Auto. Adjusting any value copies this sky into Manual."}),_e.jsx(Qn,{label:"Coverage share",min:0,max:1,step:0.01,value:H.coverage,format:(Y)=>`${Math.round(Y*100)}%`,active:D===`cloud-${R}-cov`,onDragStart:()=>b(`cloud-${R}-cov`),onChange:(Y)=>B(R,{enabled:Y>0,coverage:Y})}),_e.jsx(Qn,{label:"Altitude (ASL)",min:I.baseRangeMeters[0],max:I.baseRangeMeters[1],step:50,value:H.baseMeters,format:sD,active:D===`cloud-${R}-base`,onDragStart:()=>b(`cloud-${R}-base`),onChange:(Y)=>B(R,{baseMeters:Y})}),_e.jsx(Qn,{label:"Thickness",min:I.thicknessRangeMeters[0],max:I.thicknessRangeMeters[1],step:50,value:H.thicknessMeters,format:sD,active:D===`cloud-${R}-thick`,onDragStart:()=>b(`cloud-${R}-thick`),onChange:(Y)=>B(R,{thicknessMeters:Y})}),_e.jsx(Qn,{label:"Density",min:Wi.min,max:Wi.max,step:Wi.step,value:H.density,active:D===`cloud-${R}-dens`,onDragStart:()=>b(`cloud-${R}-dens`),onChange:(Y)=>B(R,{density:Y})}),_e.jsx(Qn,{label:"Scale",min:ed.min,max:ed.max,step:ed.step,value:H.scale,active:D===`cloud-${R}-scale`,onDragStart:()=>b(`cloud-${R}-scale`),onChange:(Y)=>B(R,{scale:Y})}),_e.jsx(Qn,{label:"Wind direction",min:0,max:360,step:5,unit:"°",value:H.windDirectionDeg,active:D===`cloud-${R}-wind`,onDragStart:()=>b(`cloud-${R}-wind`),onChange:(Y)=>B(R,{windDirectionDeg:Y})})]})]},R)})]},L)})})]})});var na=Te(Ft(),1),cD=1000,eC=Ib,tC=Math.log(eC/E0),sf=30,kS=900,WS=-89.6*Math.PI/180;function eQ(o){let i=Math.min(eC,Math.max(E0,o));return Math.log(i/E0)/tC}function tQ(o){return E0*Math.exp(Math.max(0,Math.min(1,o))*tC)}function cf(o){if(Math.abs(o)*cD<cD)return`${Math.round(o*cD)} m`;if(Math.abs(o)<100)return`${o.toFixed(2)} km`;return`${Math.round(o).toLocaleString("en-US")} km`}function aQ(o,i){let c=i+o;if(o>=100)return`${cf(c)} ASL`;return`${cf(o)} AGL (${cf(c)} ASL)`}function lQ(o,i){if(i<=sf||i<=o.altitude)return{...o,altitude:i};let c=Math.min(1,Math.log(i/sf)/Math.log(kS/sf)),u=WS*c;return{...o,altitude:i,pitch:Math.min(o.pitch,u)}}var oQ=Object.entries(Ju);function nQ(o){let i=Math.round(o*C8);if(i===0)return"0 m (natural)";return`${i>0?"+":""}${i} m`}function rQ(o){return`${Math.round(o*cD)} m above water`}function iQ(o){return`${Math.round(o).toLocaleString("en-US")} m ASL`}var dQ={water:nQ,fogHeight:rQ,cloudHeight:iQ};function sQ(o,i){if(o==="forest"&&i>=1.7)return"Very dense forest cover; slopes become heavily wooded.";if(o==="greenery"&&i>=1.7)return"Extreme greenery; overrides arid desert and rock tones.";if(o==="relief"&&i>=1.55)return"Exaggerated vertical relief.";if(o==="water"&&Math.abs(i)>=0.8)return"Large water shift; may flood valleys or expose lake beds.";if(o==="haze"&&i>=4)return"Heavy haze reduces distant visibility.";return null}var cQ=[...Uu.map((o)=>({id:o.title.toLowerCase(),title:o.title})),{id:"camera",title:"Camera"}];function $Q({control:o}){if(o.kind==="slider")return na.jsx(Qn,{...o});return na.jsxs("div",{className:"choice",children:[na.jsx("span",{className:"choice-label",children:o.label}),na.jsx("div",{className:"segmented",role:"radiogroup","aria-label":o.label,children:o.options.map(([i,c])=>na.jsx("button",{type:"button",role:"radio","aria-checked":o.value===i,className:o.value===i?"active":"",title:o.hint(i),onClick:()=>o.onChange(i),children:c},i))})]})}var aC=S0.memo(function({settings:i,camera:c,surfaceElevationKm:u,derivedCloudLayers:D,resolvedCloudSystem:b,onSetting:A,onCrowns:B,onCloudMode:L,onCloudLayerChange:y,onCamera:S,onResetLook:R,onClose:I}){let[H,N]=S0.useState("sky"),[X,g]=S0.useState(null),Y=X!==null;S0.useEffect(()=>{if(!Y)return;let re=()=>g(null);return addEventListener("pointerup",re),addEventListener("pointercancel",re),()=>{removeEventListener("pointerup",re),removeEventListener("pointercancel",re)}},[Y]);function ee(re){if(re==="camera")return[{kind:"slider",id:"height",label:"Height (above ground)",min:0,max:1,step:0.001,value:eQ(c.altitude),active:X==="height",onDragStart:()=>g("height"),format:()=>aQ(c.altitude,u),onChange:(W)=>S(lQ(c,tQ(W)))},{kind:"slider",id:"fov",label:"Field of view",min:20,max:90,step:1,unit:"°",value:c.fov,active:X==="fov",onDragStart:()=>g("fov"),onChange:(W)=>S({...c,fov:W})},{kind:"slider",id:"tilt",label:"Tilt",min:-89.8,max:89.8,step:0.5,unit:"°",value:c.pitch*180/Math.PI,active:X==="tilt",onDragStart:()=>g("tilt"),onChange:(W)=>S({...c,pitch:W*Math.PI/180})}];let le=Uu.find((W)=>W.title.toLowerCase()===re)??Uu[0],ne=le.sliders.filter((W)=>!(W.key==="cloudStorminess"&&i.cloudMode==="manual")).map(({key:W,...We})=>({kind:"slider",id:W,...We,format:dQ[W],warning:sQ(W,i[W]),value:i[W],active:X===W,onDragStart:()=>g(W),onChange:(Ye)=>A(W,Ye)}));if(le.title==="Nature")ne.push({kind:"choice",id:"crowns",label:"Tree crowns",options:oQ,value:i.crowns,hint:(W)=>W==="volume"?"Foliage as a soft volume, like cloud. Slower.":"Crowns as solid surfaces.",onChange:(W)=>B(W)});return ne}let w=ee(H),_=i.cloudMode==="auto"?D:i.cloudLayers,ie=na.jsx("nav",{className:"adjust-tabs",role:"tablist","aria-label":"Adjust groups",children:cQ.map((re)=>na.jsx("button",{type:"button",role:"tab","aria-selected":re.id===H,className:re.id===H?"active":"",onClick:()=>N(re.id),children:re.title},re.id))});return na.jsxs("div",{className:`popover panel adjust-panel${Y?" dragging":""}`,children:[na.jsxs("header",{className:"panel-head",children:[na.jsx("h2",{children:"Adjust"}),na.jsxs("div",{className:"panel-actions",children:[na.jsx("button",{type:"button",className:"text-button",onClick:R,children:"Reset look"}),na.jsx("button",{type:"button",className:"icon-button small",onClick:I,"aria-label":"Close",children:na.jsx(dD,{})})]})]}),ie,na.jsxs("div",{className:"adjust-controls",children:[w.map((re)=>na.jsx($Q,{control:re},re.id)),H==="sky"&&na.jsx(Wm,{mode:i.cloudMode,layers:_,resolved:b,activeSliderId:X,onSliderDragStart:g,onModeChange:L,onLayerChange:y})]})]})});var _o=Te(kt(),1);var $D=Te(Ft(),1),lC=_o.memo(function({coords:i,onChange:c}){let[u,D]=_o.useState(!1),[b,A]=_o.useState(""),[B,L]=_o.useState(!1),y=_o.useRef(null);if(_o.useEffect(()=>{if(!u)return;let X=y.current;if(!X)return;X.focus(),X.select()},[u]),!i)return null;function S(){if(!i)return;A(Ab(i)),L(!1),D(!0)}function R(){D(!1),L(!1)}function I(){let X=Hb(b);if(!X){L(!0);return}c(X),R()}function H(){let X=Hb(b);if(X)c(X);R()}if(u)return $D.jsx("form",{className:"coords-form",onSubmit:(X)=>{X.preventDefault(),I()},children:$D.jsx("input",{ref:y,type:"text",className:"coords-input","aria-label":"Coordinates (latitude, longitude)","aria-invalid":B,placeholder:"-24.739, 15.471",value:b,onChange:(X)=>{if(A(X.target.value),B)L(!1)},onBlur:H,onKeyDown:(X)=>{if(X.key==="Escape")X.preventDefault(),R()}})});let N=Ab(i);return $D.jsx("button",{type:"button",className:"coords-button",title:"Click to enter coordinates (e.g. -24.739, 15.471)","aria-label":`Coordinates ${N}, click to edit`,onClick:S,children:N})});var Yt=Te(Ft(),1);function oC(o){let{resolutions:i,resolution:c,qualities:u,quality:D,onResolution:b,onQuality:A,notice:B,support:L,onSave:y,onSaveScreenView:S,onClose:R,readout:I}=o,H=L?.available===!1?L.reason:null,N=L?.available?L.precisionNotice:null;return Yt.jsxs("div",{className:"popover panel export-panel",children:[Yt.jsxs("header",{className:"panel-head",children:[Yt.jsx("h2",{children:"Save wallpaper"}),Yt.jsx("button",{type:"button",className:"icon-button small",onClick:R,"aria-label":"Close",children:Yt.jsx(dD,{})})]}),Yt.jsx("div",{className:"resolution-list",role:"radiogroup","aria-label":"Resolution",children:i.map((X)=>Yt.jsxs("button",{type:"button",role:"radio","aria-checked":X.id===c.id,className:`resolution${X.id===c.id?" selected":""}`,onClick:()=>b(X),children:[Yt.jsx("span",{children:X.label}),Yt.jsxs("span",{className:"muted",children:[X.width," × ",X.height]})]},X.id))}),Yt.jsx("div",{className:"segmented quality",role:"radiogroup","aria-label":"Quality",children:u.map((X)=>Yt.jsxs("button",{type:"button",role:"radio","aria-checked":X.id===D.id,className:X.id===D.id?"active":"",onClick:()=>A(X),children:[X.label,Yt.jsxs("small",{children:[X.samples," spp"]})]},X.id))}),Yt.jsx("p",{className:"hint",children:"The frame on screen shows the crop. Higher quality takes longer and gives smoother edges and clouds."}),N&&Yt.jsx("p",{className:"hint",role:"status",children:N}),B&&Yt.jsx("p",{className:"hint",role:"status",children:B}),H&&Yt.jsx("p",{className:"hint",role:"alert",children:H}),Yt.jsxs("button",{type:"button",className:"primary-button",onClick:y,disabled:H!==null,children:[Yt.jsx(Um,{}),"Render and save JPG"]}),H&&Yt.jsx("button",{type:"button",className:"text-button",onClick:S,children:"Save the view on screen instead"}),I&&Yt.jsx("pre",{className:"debug-readout",children:I})]})}var rC=Te(kt(),1);var ra=Te(Ft(),1);function nC({src:o}){return o?ra.jsx("img",{className:"thumb",src:o,alt:""}):ra.jsx("span",{className:"thumb thumb-empty"})}function uQ(o){let{label:i,options:c,value:u,thumbnails:D,open:b,note:A,onToggle:B,onSelect:L}=o,y=c.find((S)=>S.id===u);return ra.jsxs("div",{className:"picker",children:[ra.jsxs("button",{type:"button",className:`picker-button${b?" active":""}`,onClick:B,"aria-expanded":b,children:[ra.jsx(nC,{src:D[u]}),ra.jsxs("span",{className:"picker-text",children:[ra.jsx("span",{className:"picker-label",children:i}),ra.jsx("span",{className:"picker-value",children:y?.name})]}),ra.jsx("span",{className:`chevron${b?" flipped":""}`,children:ra.jsx(iD,{})})]}),b&&ra.jsxs("div",{className:"popover picker-popover",role:"listbox","aria-label":i,children:[A&&ra.jsx("p",{className:"picker-note",children:A}),c.map((S)=>ra.jsxs("button",{type:"button",role:"option","aria-selected":S.id===u,className:`preset${S.id===u?" selected":""}`,onClick:()=>L(S.id),children:[ra.jsx(nC,{src:D[S.id]}),ra.jsxs("span",{className:"preset-text",children:[ra.jsx("span",{className:"preset-name",children:S.name}),S.caption&&ra.jsx("span",{className:"preset-caption",children:S.caption})]})]},S.id))]})]})}var $f=rC.memo(uQ);var uD=Te(kt(),1),Kt=Te(Ft(),1);function iC({state:o,onClose:i}){let c=uD.useRef(null);uD.useEffect(()=>{if(o.status==="done")c.current?.select()},[o.status]);let u=o.status!=="rendering";return Kt.jsx("div",{className:"export-overlay",onClick:u?i:void 0,children:Kt.jsxs("div",{className:`glass export-card${o.status==="error"?" error":""}`,onClick:(D)=>D.stopPropagation(),children:[o.status==="rendering"&&Kt.jsxs(Kt.Fragment,{children:[Kt.jsx("span",{children:"Preparing the link preview…"}),Kt.jsx("div",{className:"progress",children:Kt.jsx("div",{style:{transform:`scaleX(${o.progress})`}})}),Kt.jsxs("div",{className:"export-meta",children:[Kt.jsxs("span",{children:[Math.round(o.progress*100),"%"]}),Kt.jsx("button",{type:"button",className:"text-button",onClick:o.cancel,children:"Cancel"})]})]}),o.status==="done"&&Kt.jsxs(Kt.Fragment,{children:[Kt.jsx("span",{children:"Link copied. Anyone who opens it sees this view."}),Kt.jsx("input",{ref:c,className:"share-link",readOnly:!0,value:o.url,onFocus:(D)=>D.currentTarget.select()}),Kt.jsxs("div",{className:"export-meta",children:[Kt.jsx("button",{type:"button",className:"text-button",onClick:()=>void navigator.clipboard?.writeText(o.url),children:"Copy again"}),Kt.jsx("button",{type:"button",className:"text-button",onClick:i,children:"Close"})]})]}),o.status==="error"&&Kt.jsx("span",{children:o.message})]})})}var cC=Te(kt(),1);var dC=Te(kt(),1);var Nt=Te(Ft(),1),DQ=2,sC=dC.memo(function({open:i,thumbnails:c,savedView:u,saving:D,onToggle:b,onSelect:A,onSelectSaved:B,onSaveCurrent:L}){let y=Cr.length+1;return Nt.jsxs("div",{className:"gallery",children:[Nt.jsxs("button",{type:"button",className:`glass gallery-toggle${i?" active":""}`,"aria-expanded":i,onClick:b,children:["Gallery",Nt.jsx("span",{className:`chevron${i?"":" flipped"}`,children:Nt.jsx(iD,{})})]}),i&&Nt.jsxs("div",{className:"popover gallery-popover",role:"listbox","aria-label":"Gallery",style:{"--columns":Math.min(DQ,y)},children:[Cr.map(({id:S,name:R,caption:I})=>Nt.jsxs("button",{type:"button",role:"option","aria-selected":!1,className:"gallery-card",onClick:()=>A(S),children:[c[S]?Nt.jsx("img",{className:"gallery-thumb",src:c[S],alt:""}):Nt.jsx("span",{className:"gallery-thumb thumb-empty"}),Nt.jsx("span",{className:"gallery-name",children:R}),Nt.jsx("span",{className:"gallery-caption",children:I})]},S)),u?Nt.jsxs("div",{className:"gallery-saved",children:[Nt.jsxs("button",{type:"button",role:"option","aria-selected":!1,className:"gallery-card",onClick:B,children:[Nt.jsx("img",{className:"gallery-thumb",src:u.thumbnail,alt:""}),Nt.jsx("span",{className:"gallery-name",children:"My view"}),Nt.jsx("span",{className:"gallery-caption",children:"Saved in this browser"})]}),Nt.jsx("button",{type:"button",className:"text-button",disabled:D,onClick:L,children:D?"Saving…":"Replace with current view"})]}):Nt.jsxs("button",{type:"button",className:"gallery-card gallery-placeholder",disabled:D,onClick:L,children:[Nt.jsx("span",{className:"gallery-thumb gallery-placeholder-thumb",children:Nt.jsx(gm,{})}),Nt.jsx("span",{className:"gallery-name",children:D?"Saving…":"Save current view to gallery"}),Nt.jsx("span",{className:"gallery-caption",children:"Kept in this browser"})]})]})]})});var Et=Te(Ft(),1),pQ=[{id:"look",label:"Look",hint:"Drag to look around, scroll to move",icon:Xm},{id:"sun",label:"Sun",hint:"Drag to move the sun",icon:Mm}],$C=cC.memo(function({mode:i,onMode:c,playing:u,onPlay:D,onResetView:b,onSave:A,onShare:B,onFullscreen:L,onHide:y,gallery:S}){return Et.jsxs("header",{className:"topbar",children:[Et.jsxs("div",{className:"brand",children:[Et.jsx(xm,{}),Et.jsx("span",{children:"Landscape Lab"})]}),Et.jsx("nav",{className:"glass segmented modes","aria-label":"Interaction mode",children:pQ.map(({id:R,label:I,hint:H,icon:N})=>Et.jsxs("button",{type:"button",title:H,"aria-label":I,className:i===R?"active":"",onClick:()=>c(R),children:[Et.jsx(N,{}),Et.jsx("span",{className:"mode-label",children:I})]},R))}),Et.jsxs("div",{className:"top-right",children:[Et.jsxs("div",{className:"glass toolbar",children:[Et.jsx("button",{type:"button",className:"icon-button",title:u?"Pause clouds and birds (Space)":"Play clouds and birds (Space)","aria-label":u?"Pause":"Play","aria-pressed":u,onClick:D,children:u?Et.jsx(zm,{}):Et.jsx(Om,{})}),Et.jsx("button",{type:"button",className:"icon-button",title:"Reset view (R)","aria-label":"Reset view",onClick:b,children:Et.jsx(qm,{})}),Et.jsx("button",{type:"button",className:"icon-button",title:"Save wallpaper (P)","aria-label":"Save wallpaper",onClick:A,children:Et.jsx(Nm,{})}),Et.jsx("button",{type:"button",className:"icon-button",title:"Share a link","aria-label":"Share a link",onClick:B,children:Et.jsx(Km,{})}),Et.jsx("button",{type:"button",className:"icon-button fullscreen-button",title:"Fullscreen (F)","aria-label":"Fullscreen",onClick:L,children:Et.jsx(vm,{})}),Et.jsx("button",{type:"button",className:"icon-button",title:"Hide controls (H)","aria-label":"Hide controls",onClick:y,children:Et.jsx(Ym,{})})]}),Et.jsx(sC,{...S})]})]})});var Pe=Te(Ft(),1),hQ=xu.map((o)=>({id:o,name:Ca[o].name,caption:Ca[o].caption})),bQ=gu.map((o)=>({id:o,name:Qt[o].name})),fQ=28;function BQ(o){let[i]=Cr;return o.length>1||!i?mr(o):i.view}function uC(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen()}function AQ({aspect:o}){let i=innerWidth/innerHeight,c=o>=i?100:o/i*100,u=o>=i?i/o*100:100;return Pe.jsx("div",{className:"crop-frame",style:{width:`${c}%`,height:`${u}%`}})}var HQ=$e.memo(function({store:i,error:c}){let u=$e.useSyncExternalStore(i.subscribe,i.getSnapshot),D=u&&u.total>1&&u.samples<u.total?u.samples/u.total:null,b=D!==null?Math.round(D*100):0;return Pe.jsxs(Pe.Fragment,{children:[D!==null&&Pe.jsxs("div",{className:"refine-status",role:"progressbar","aria-label":"Refining landscape","aria-valuemin":0,"aria-valuemax":100,"aria-valuenow":b,children:[Pe.jsx("div",{className:"refine-bar",style:{transform:`scaleX(${D})`}}),Pe.jsxs("span",{className:"refine-label",children:["Refining ",b,"%"]})]}),!u&&!c&&Pe.jsx("div",{className:"status",children:"Preparing the landscape…"})]})});function DC(){let o=$e.useMemo(()=>BQ(location.hash),[]),[i,c]=$e.useState(o.settings),[u,D]=$e.useState(o.camera),[b,A]=$e.useState("look"),[B,L]=$e.useState(null),[y,S]=$e.useState(!1),[R,I]=$e.useState(!1),H=$e.useRef(null),N=$e.useRef(null),X=$e.useCallback((V)=>{c((Be)=>({...Be,...V}))},[]),{controller:g,earthDem:Y,error:ee,refinementStore:w,mainRefined:_}=Fm(H,o,{onSunDrag:X,onCameraChange:D}),re=M8(g,{mainRefined:_,category:B==="gallery"||B==="landscape"||B==="lighting"?B:null,activeLandscape:i.landscape,activeLighting:i.lighting}),le=q8(g,{settings:i,camera:u}),Z=R8(g,N,R),ne=Qm(g,{settings:i,camera:u,decorate:Z}),W=U8(g,{settings:i,camera:u,decorate:Z});$e.useEffect(()=>g?.setSettings(i),[g,i]),$e.useEffect(()=>g?.setMode(b),[g,b]),$e.useEffect(()=>g?.setPlaying(R),[g,R]);let We=$e.useRef(i);We.current=i;let Ye=$e.useRef(u);Ye.current=u;let He=$e.useMemo(()=>{if(!Y)return xb;if(u.lat!==void 0&&u.lon!==void 0)return I0(Y,u.lat,u.lon);return Us(Y,i.seed)},[u.lat,u.lon,Y,i.seed]),je=$e.useMemo(()=>{if(u.lat!==void 0&&u.lon!==void 0)return{latDeg:u.lat,lonDeg:u.lon};return Y?{latDeg:He.latDeg,lonDeg:He.lonDeg}:null},[u.lat,u.lon,Y,He.latDeg,He.lonDeg]),z=$e.useRef(je);z.current=je;let be=$e.useRef(He);be.current=He;let fe=$e.useMemo(()=>io(i,He),[i,He]),Ce=$e.useCallback((V)=>{g?.setCamera(V),D(g?.camera??V)},[g]),ue=$e.useCallback((V)=>{let Be=g?g.setView(V.settings,V.camera):V.camera;c(V.settings),D(Be)},[g]),$t=$e.useCallback((V)=>{let Be=g?g.frameScenicView(V.settings,V.camera):V.camera;c(V.settings),D(Be)},[g]);Jm({settings:i,camera:u},ue);let x=$e.useCallback((V)=>{let Be=We.current,Ve=Ye.current,jt=Y?Us(Y,V):null;if(jt){let f=Lb(Be,z.current?.latDeg??null,jt.latDeg);$t({settings:{...Be,seed:V,water:0,...f},camera:Gu(jt,Ve.fov)});return}let gt=Zi(Be.landscape,V);ue({settings:{...Be,seed:V,water:0},camera:{...Ve,x:gt.x,z:gt.z,yaw:gt.yaw}})},[$t,ue,Y]),de=$e.useCallback((V)=>{let Be=L8(We.current,V),Ve=Os(V,Be.seed);$t({settings:Be,camera:Ve})},[$t]),se=$e.useCallback((V)=>{let Be=I8(We.current,V),Ve=Qt[V],jt=z.current,gt=jt&&Ve.stars<1?Yu(jt.latDeg,Ve):null,f=gt?{...Be,...gt}:Be;g?.setSettings(f),c(f)},[g]),ce=$e.useCallback((V)=>{let Be=Cr.find((Ve)=>Ve.id===V);if(!Be)return;ue(Be.view),L(null)},[ue]),ot=$e.useRef(le);ot.current=le;let Ze=$e.useCallback(()=>{let V=ot.current.saved;if(!V)return;ue(V.view),L(null)},[ue]),Oe=$e.useRef(ne);Oe.current=ne;let At=$e.useCallback(()=>{S(!1),L("export"),Oe.current.checkSupport()},[]),Lt=$e.useCallback((V)=>{L((Be)=>Be===V?null:V)},[]),Jt=$e.useCallback(()=>Lt("gallery"),[Lt]),il=$e.useCallback(()=>Lt("landscape"),[Lt]),dl=$e.useCallback(()=>Lt("lighting"),[Lt]),Cl=$e.useCallback(()=>Lt("adjust"),[Lt]),Ol=$e.useCallback(()=>L(null),[]),xt=$e.useCallback(()=>I((V)=>!V),[]),Ra=$e.useCallback(()=>S(!0),[]),co=$e.useRef(W);co.current=W;let Wt=$e.useCallback(()=>void co.current.share(),[]),Jn=$e.useCallback(()=>void ot.current.saveCurrent(),[]),xn=$e.useCallback((V)=>{de(V),L(null)},[de]),Se=$e.useCallback((V)=>{se(V),L(null)},[se]),te=$e.useCallback((V,Be)=>{c((Ve)=>({...Ve,[V]:Be}))},[]),gn=$e.useCallback((V)=>{c((Be)=>({...Be,crowns:V}))},[]),Zo=$e.useCallback((V)=>{c((Be)=>{if(Be.cloudMode===V)return Be;if(V==="manual"){let Ve=io(Be,be.current).derivedCloudLayers;return{...Be,cloudMode:"manual",cloudLayers:Ve}}return{...Be,cloudMode:"auto"}})},[]),ko=$e.useCallback((V,Be)=>{c((Ve)=>{let jt=Ve.cloudMode==="auto"?io(Ve,be.current).derivedCloudLayers:Ve.cloudLayers,gt=zo(V,{...jt[V],...Be});return{...Ve,cloudMode:"manual",cloudLayers:{...jt,[V]:gt}}})},[]),$o=$e.useCallback(()=>{c((V)=>({...C0(V.landscape,V.lighting),seed:V.seed}))},[]),nt=$e.useCallback(()=>{let V=Ye.current,Be=We.current,{lat:Ve,lon:jt}=V;if(Y&&Ve!==void 0&&jt!==void 0){$t({settings:Be,camera:Gu(I0(Y,Ve,jt),V.fov)});return}let gt=Zi(Be.landscape,Be.seed);Ce({...gt,lat:Ve,lon:jt})},[$t,Y,Ce]),Xn={KeyN:()=>x(Jb()),Space:xt,KeyH:()=>S((V)=>!V),KeyF:uC,KeyP:At,KeyR:nt,Escape:()=>B?L(null):S(!1)},Wo=$e.useRef(Xn);Wo.current=Xn,$e.useEffect(()=>{let V=(Be)=>{if(ju(Be.target,Be.code)||Be.ctrlKey||Be.metaKey||Be.altKey)return;let Ve=Wo.current[Be.code];if(!Ve)return;Be.preventDefault(),Ve()};return addEventListener("keydown",V),()=>removeEventListener("keydown",V)},[]);let Rr=$e.useId(),ut=ne.resolution.width/ne.resolution.height,Q0=$e.useCallback((V)=>{let Be=We.current,Ve=Ye.current,jt=Lb(Be,z.current?.latDeg??null,V.latDeg),gt={...Be,water:0,...jt},f=Ve.altitude>=fQ||!Y,J=f?{...Ve,x:0,z:0,lat:V.latDeg,lon:V.lonDeg}:Gu(I0(Y,V.latDeg,V.lonDeg),Ve.fov);if(f)ue({settings:gt,camera:J});else $t({settings:gt,camera:J})},[$t,ue,Y]),Ua=$e.useMemo(()=>({open:B==="gallery",thumbnails:re.gallery,savedView:le.saved,saving:le.saving,onToggle:Jt,onSelect:ce,onSelectSaved:Ze,onSaveCurrent:Jn}),[B,re.gallery,le.saved,le.saving,Jt,ce,Ze,Jn]);return Pe.jsxs("main",{className:`app${y?" ui-hidden":""}`,"data-refined":_,children:[Pe.jsx("canvas",{ref:H,className:"viewport",onDoubleClick:()=>y&&S(!1)}),Pe.jsx("canvas",{ref:N,className:"birds","aria-hidden":"true"}),Pe.jsx(HQ,{store:w,error:ee}),ee&&Pe.jsx("div",{className:"status error",children:ee}),(B==="export"||ne.job)&&Pe.jsx(AQ,{aspect:ut}),Pe.jsxs("div",{className:"chrome",children:[Pe.jsx($C,{mode:b,onMode:A,playing:R,onPlay:xt,onResetView:nt,onSave:At,onShare:Wt,onFullscreen:uC,onHide:Ra,gallery:Ua}),B==="adjust"&&Pe.jsx(aC,{settings:i,camera:u,surfaceElevationKm:g?.surfaceElevationKm??0,derivedCloudLayers:fe.derivedCloudLayers,resolvedCloudSystem:fe.cloudSystem,onSetting:te,onCrowns:gn,onCloudMode:Zo,onCloudLayerChange:ko,onCamera:Ce,onResetLook:$o,onClose:Ol}),Pe.jsxs("footer",{className:"dock-area",children:[B==="export"&&Pe.jsx(oC,{resolutions:ne.resolutions,resolution:ne.resolution,qualities:ne.qualityOptions,quality:ne.quality,onResolution:ne.setResolution,onQuality:ne.setQuality,notice:ne.notice,support:ne.support,onSave:()=>void ne.save(),onSaveScreenView:()=>void ne.saveScreenView(),readout:ne.readout,onClose:Ol}),Pe.jsxs("div",{className:"glass dock",children:[Pe.jsx($f,{label:"Landscape",options:hQ,value:i.landscape,thumbnails:re.landscapes,open:B==="landscape",onToggle:il,onSelect:xn}),Pe.jsx("span",{className:"divider"}),Pe.jsx($f,{label:"Lighting",options:bQ,value:i.lighting,thumbnails:re.lightings,open:B==="lighting",note:"Changes sun position and light mood only.",onToggle:dl,onSelect:Se}),Pe.jsx("span",{className:"divider"}),Pe.jsxs("div",{className:"seed-group",children:[Pe.jsxs("div",{className:"seed",children:[Pe.jsx("label",{className:"picker-label",htmlFor:Rr,children:"Seed"}),Pe.jsx("input",{id:Rr,type:"number",inputMode:"numeric",min:0,max:99999,value:i.seed,onFocus:(V)=>V.target.select(),onChange:(V)=>x(Number(V.target.value)||0)})]}),Pe.jsx("button",{type:"button",className:"icon-button",title:"Random Earth location (N)","aria-label":"New Earth location",onClick:()=>x(Jb()),children:Pe.jsx(Gm,{})})]}),Pe.jsx("span",{className:"divider"}),Pe.jsxs("div",{className:"coords-group",children:[Pe.jsx("span",{className:"picker-label",children:"Coordinates"}),Pe.jsx(lC,{coords:je,onChange:Q0})]}),Pe.jsx("span",{className:"divider"}),Pe.jsxs("button",{type:"button",className:`dock-button${B==="adjust"?" active":""}`,"aria-expanded":B==="adjust",onClick:Cl,children:[Pe.jsx(wm,{}),"Adjust"]})]}),Pe.jsx("p",{className:"attribution",children:"Elevation: AWS Terrain Tiles (Mapzen Terrarium) · Water: Natural Earth (Public Domain) · Stars: NASA/Goddard Space Flight Center Scientific Visualization Studio; Gaia DR2: ESA/Gaia/DPAC · Look: Cloud Lab (MIT)"})]})]}),ne.job&&Pe.jsx("div",{className:"export-overlay",children:Pe.jsxs("div",{className:"glass export-card",children:[Pe.jsxs("span",{children:["Rendering ",ne.job.label]}),Pe.jsx("div",{className:"progress",children:Pe.jsx("div",{style:{transform:`scaleX(${ne.job.progress})`}})}),Pe.jsxs("div",{className:"export-meta",children:[Pe.jsxs("span",{children:[Math.round(ne.job.progress*100),"%"]}),Pe.jsx("button",{type:"button",className:"text-button",onClick:ne.job.cancel,children:"Cancel"})]})]})}),W.state&&Pe.jsx(iC,{state:W.state,onClose:W.close}),ne.error&&Pe.jsx("div",{className:"export-overlay",onClick:ne.clearError,children:Pe.jsxs("div",{className:"glass export-card error",onClick:(V)=>V.stopPropagation(),children:[Pe.jsx("p",{children:ne.error}),Pe.jsxs("div",{className:"export-meta",children:[Pe.jsx("button",{type:"button",className:"text-button",onClick:()=>void ne.saveScreenView(),children:"Save the view on screen instead"}),Pe.jsx("button",{type:"button",className:"text-button",onClick:ne.clearError,children:"Close"})]})]})})]})}var bC=Te(Ft(),1),hC=document.getElementById("root");if(!hC)throw Error("Missing #root element.");pC.createRoot(hC).render(bC.jsx(DC,{}));

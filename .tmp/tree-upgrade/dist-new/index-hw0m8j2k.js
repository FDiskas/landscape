var qR=Object.create;var{getPrototypeOf:NR,defineProperty:QI,getOwnPropertyNames:vR}=Object;var JI=Object.prototype.hasOwnProperty;function YR(o){return this[o]}var GR,wR,Te=(o,i,c)=>{var u=o!=null&&typeof o==="object";if(u){var D=i?GR??=new WeakMap:wR??=new WeakMap,h=D.get(o);if(h)return h}c=o!=null?qR(NR(o)):{};let A=i||!o||!o.__esModule||!JI.call(o,"default")?QI(c,"default",{value:o,enumerable:!0}):c;if(o&&typeof o==="object"||typeof o==="function"){for(let B of vR(o))if(!JI.call(A,B))QI(A,B,{get:YR.bind(o,B),enumerable:!0})}if(u)D.set(o,A);return A};var Hi=(o,i)=>()=>(i||o((i={exports:{}}).exports,i),i.exports);var gI=Hi(function(j0){(function(){function o(){if(V=!1,Z){var z=j0.unstable_now();We=z;var be=!0;try{e:{ee=!1,w&&(w=!1,re(ne),ne=-1),Y=!0;var fe=g;try{t:{h(z);for(M=c(I);M!==null&&!(M.expirationTime>z&&B());){var Ce=M.callback;if(typeof Ce==="function"){M.callback=null,g=M.priorityLevel;var $e=Ce(M.expirationTime<=z);if(z=j0.unstable_now(),typeof $e==="function"){M.callback=$e,h(z),be=!0;break t}M===c(I)&&u(I),h(z)}else u(I);M=c(I)}if(M!==null)be=!0;else{var ut=c(H);ut!==null&&L(A,ut.startTime-z),be=!1}}break e}finally{M=null,g=fe,Y=!1}be=void 0}}finally{be?Ye():Z=!1}}}function i(z,be){var fe=z.length;z.push(be);e:for(;0<fe;){var Ce=fe-1>>>1,$e=z[Ce];if(0<D($e,be))z[Ce]=be,z[fe]=$e,fe=Ce;else break e}}function c(z){return z.length===0?null:z[0]}function u(z){if(z.length===0)return null;var be=z[0],fe=z.pop();if(fe!==be){z[0]=fe;e:for(var Ce=0,$e=z.length,ut=$e>>>1;Ce<ut;){var J=2*(Ce+1)-1,de=z[J],se=J+1,ce=z[se];if(0>D(de,fe))se<$e&&0>D(ce,de)?(z[Ce]=ce,z[se]=fe,Ce=se):(z[Ce]=de,z[J]=fe,Ce=J);else if(se<$e&&0>D(ce,fe))z[Ce]=ce,z[se]=fe,Ce=se;else break e}}return be}function D(z,be){var fe=z.sortIndex-be.sortIndex;return fe!==0?fe:z.id-be.id}function h(z){for(var be=c(H);be!==null;){if(be.callback===null)u(H);else if(be.startTime<=z)u(H),be.sortIndex=be.expirationTime,i(I,be);else break;be=c(H)}}function A(z){if(w=!1,h(z),!ee)if(c(I)!==null)ee=!0,Z||(Z=!0,Ye());else{var be=c(H);be!==null&&L(A,be.startTime-z)}}function B(){return V?!0:j0.unstable_now()-We<W?!1:!0}function L(z,be){ne=ie(function(){z(j0.unstable_now())},be)}if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart==="function"&&__REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(Error()),j0.unstable_now=void 0,typeof performance==="object"&&typeof performance.now==="function"){var y=performance;j0.unstable_now=function(){return y.now()}}else{var S=Date,R=S.now();j0.unstable_now=function(){return S.now()-R}}var I=[],H=[],N=1,M=null,g=3,Y=!1,ee=!1,w=!1,V=!1,ie=typeof setTimeout==="function"?setTimeout:null,re=typeof clearTimeout==="function"?clearTimeout:null,le=typeof setImmediate<"u"?setImmediate:null,Z=!1,ne=-1,W=5,We=-1;if(typeof le==="function")var Ye=function(){le(o)};else if(typeof MessageChannel<"u"){var He=new MessageChannel,je=He.port2;He.port1.onmessage=o,Ye=function(){je.postMessage(null)}}else Ye=function(){ie(o,0)};j0.unstable_IdlePriority=5,j0.unstable_ImmediatePriority=1,j0.unstable_LowPriority=4,j0.unstable_NormalPriority=3,j0.unstable_Profiling=null,j0.unstable_UserBlockingPriority=2,j0.unstable_cancelCallback=function(z){z.callback=null},j0.unstable_forceFrameRate=function(z){0>z||125<z?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):W=0<z?Math.floor(1000/z):5},j0.unstable_getCurrentPriorityLevel=function(){return g},j0.unstable_next=function(z){switch(g){case 1:case 2:case 3:var be=3;break;default:be=g}var fe=g;g=be;try{return z()}finally{g=fe}},j0.unstable_requestPaint=function(){V=!0},j0.unstable_runWithPriority=function(z,be){switch(z){case 1:case 2:case 3:case 4:case 5:break;default:z=3}var fe=g;g=z;try{return be()}finally{g=fe}},j0.unstable_scheduleCallback=function(z,be,fe){var Ce=j0.unstable_now();switch(typeof fe==="object"&&fe!==null?(fe=fe.delay,fe=typeof fe==="number"&&0<fe?Ce+fe:Ce):fe=Ce,z){case 1:var $e=-1;break;case 2:$e=250;break;case 5:$e=1073741823;break;case 4:$e=1e4;break;default:$e=5000}return $e=fe+$e,z={id:N++,callback:be,priorityLevel:z,startTime:fe,expirationTime:$e,sortIndex:-1},fe>Ce?(z.sortIndex=fe,i(H,z),c(I)===null&&z===c(H)&&(w?(re(ne),ne=-1):w=!0,L(A,fe-Ce))):(z.sortIndex=$e,i(I,z),ee||Y||(ee=!0,Z||(Z=!0,Ye()))),z},j0.unstable_shouldYield=B,j0.unstable_wrapCallback=function(z){var be=g;return function(){var fe=g;g=be;try{return z.apply(this,arguments)}finally{g=fe}}},typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop==="function"&&__REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(Error())})()});var kt=Hi(function(OR,S$){(function(){function o(f,Q){Object.defineProperty(u.prototype,f,{get:function(){console.warn("%s(...) is deprecated in plain JavaScript React classes. %s",Q[0],Q[1])}})}function i(f){if(f===null||typeof f!=="object")return null;return f=Fl&&f[Fl]||f["@@iterator"],typeof f==="function"?f:null}function c(f,Q){f=(f=f.constructor)&&(f.displayName||f.name)||"ReactClass";var K=f+"."+Q;zl[K]||(console.error("Can't call %s on a component that is not yet mounted. This is a no-op, but it might indicate a bug in your application. Instead, assign to `this.state` directly or define a `state = {};` class property with the desired state in the %s component.",Q,f),zl[K]=!0)}function u(f,Q,K){this.props=f,this.context=Q,this.refs=uo,this.updater=K||Jt}function D(){}function h(f,Q,K){this.props=f,this.context=Q,this.refs=uo,this.updater=K||Jt}function A(){}function B(f){return""+f}function L(f){try{B(f);var Q=!1}catch(oe){Q=!0}if(Q){Q=console;var K=Q.error,j=typeof Symbol==="function"&&Symbol.toStringTag&&f[Symbol.toStringTag]||f.constructor.name||"Object";return K.call(Q,"The provided key is an unsupported type %s. This value must be coerced to a string before using it here.",j),B(f)}}function y(f){if(f==null)return null;if(typeof f==="function")return f.$$typeof===gn?null:f.displayName||f.name||null;if(typeof f==="string")return f;switch(f){case J:return"Fragment";case se:return"Profiler";case de:return"StrictMode";case Ue:return"Suspense";case At:return"SuspenseList";case dl:return"Activity";case sl:return"ViewTransition"}if(typeof f==="object")switch(typeof f.tag==="number"&&console.error("Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue."),f.$$typeof){case ut:return"Portal";case ot:return f.displayName||"Context";case ce:return(f._context.displayName||"Context")+".Consumer";case Ze:var Q=f.render;return f=f.displayName,f||(f=Q.displayName||Q.name||"",f=f!==""?"ForwardRef("+f+")":"ForwardRef"),f;case Lt:return Q=f.displayName||null,Q!==null?Q:y(f.type)||"Memo";case Qt:Q=f._payload,f=f._init;try{return y(f(Q))}catch(K){}}return null}function S(f){if(f===J)return"<>";if(typeof f==="object"&&f!==null&&f.$$typeof===Qt)return"<...>";try{var Q=y(f);return Q?"<"+Q+">":"<...>"}catch(K){return"<...>"}}function R(){var f=Se.A;return f===null?null:f.getOwner()}function I(){return Error("react-stack-top-frame")}function H(f){if(te.call(f,"key")){var Q=Object.getOwnPropertyDescriptor(f,"key").get;if(Q&&Q.isReactWarning)return!1}return f.key!==void 0}function N(f,Q){function K(){ko||(ko=!0,console.error("%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://react.dev/link/special-props)",Q))}K.isReactWarning=!0,Object.defineProperty(f,"key",{get:K,configurable:!0})}function M(){var f=y(this.type);return $o[f]||($o[f]=!0,console.error("Accessing element.ref was removed in React 19. ref is now a regular prop. It will be removed from the JSX Element type in a future release.")),f=this.props.ref,f!==void 0?f:null}function g(f,Q,K,j,oe,at){var De=K.ref;return f={$$typeof:$e,type:f,key:Q,props:K,_owner:j},(De!==void 0?De:null)!==null?Object.defineProperty(f,"ref",{enumerable:!1,get:M}):Object.defineProperty(f,"ref",{enumerable:!1,value:null}),f._store={},Object.defineProperty(f._store,"validated",{configurable:!1,enumerable:!1,writable:!0,value:0}),Object.defineProperty(f,"_debugInfo",{configurable:!1,enumerable:!1,writable:!0,value:null}),Object.defineProperty(f,"_debugStack",{configurable:!1,enumerable:!1,writable:!0,value:oe}),Object.defineProperty(f,"_debugTask",{configurable:!1,enumerable:!1,writable:!0,value:at}),Object.freeze&&(Object.freeze(f.props),Object.freeze(f)),f}function Y(f,Q){return Q=g(f.type,Q,f.props,f._owner,f._debugStack,f._debugTask),f._store&&(Q._store.validated=f._store.validated),Q}function ee(f){w(f)?f._store&&(f._store.validated=1):typeof f==="object"&&f!==null&&f.$$typeof===Qt&&(f._payload.status==="fulfilled"?w(f._payload.value)&&f._payload.value._store&&(f._payload.value._store.validated=1):f._store&&(f._store.validated=1))}function w(f){return typeof f==="object"&&f!==null&&f.$$typeof===$e}function V(f){var Q={"=":"=0",":":"=2"};return"$"+f.replace(/[=:]/g,function(K){return Q[K]})}function ie(f,Q){return typeof f==="object"&&f!==null&&f.key!=null?(L(f.key),V(""+f.key)):Q.toString(36)}function re(f){switch(f.status){case"fulfilled":return f.value;case"rejected":throw f.reason;default:switch(typeof f.status==="string"?f.then(A,A):(f.status="pending",f.then(function(Q){f.status==="pending"&&(f.status="fulfilled",f.value=Q)},function(Q){f.status==="pending"&&(f.status="rejected",f.reason=Q)})),f.status){case"fulfilled":return f.value;case"rejected":throw f.reason}}throw f}function le(f,Q,K,j,oe){var at=typeof f;if(at==="undefined"||at==="boolean")f=null;var De=!1;if(f===null)De=!0;else switch(at){case"bigint":case"string":case"number":De=!0;break;case"object":switch(f.$$typeof){case $e:case ut:De=!0;break;case Qt:return De=f._init,le(De(f._payload),Q,K,j,oe)}}if(De){De=f,oe=oe(De);var xe=j===""?"."+ie(De,0):j;return Jn(oe)?(K="",xe!=null&&(K=xe.replace(yr,"$&/")+"/"),le(oe,Q,K,"",function(Tl){return Tl})):oe!=null&&(w(oe)&&(oe.key!=null&&(De&&De.key===oe.key||L(oe.key)),K=Y(oe,K+(oe.key==null||De&&De.key===oe.key?"":(""+oe.key).replace(yr,"$&/")+"/")+xe),j!==""&&De!=null&&w(De)&&De.key==null&&De._store&&!De._store.validated&&(K._store.validated=2),oe=K),Q.push(oe)),1}if(De=0,xe=j===""?".":j+":",Jn(f))for(var et=0;et<f.length;et++)j=f[et],at=xe+ie(j,et),De+=le(j,Q,K,at,oe);else if(et=i(f),typeof et==="function")for(et===f.entries&&(en||console.warn("Using Maps as children is not supported. Use an array of keyed ReactElements instead."),en=!0),f=et.call(f),et=0;!(j=f.next()).done;)j=j.value,at=xe+ie(j,et++),De+=le(j,Q,K,at,oe);else if(at==="object"){if(typeof f.then==="function")return le(re(f),Q,K,j,oe);throw Q=String(f),Error("Objects are not valid as a React child (found: "+(Q==="[object Object]"?"object with keys {"+Object.keys(f).join(", ")+"}":Q)+"). If you meant to render a collection of children, use an array instead.")}return De}function Z(f,Q,K){if(f==null)return f;var j=[],oe=0;return le(f,j,"","",function(at){return Q.call(K,at,oe++)}),j}function ne(f){if(f._status===-1){var Q=null,K=null,j=f._ioInfo;j!=null&&(j.start=j.end=performance.now(),j.value=new Promise(function(De,xe){Q=De,K=xe})),j=f._result;var oe=j();if(oe.then(function(De){if(f._status===0||f._status===-1){f._status=1,f._result=De;var xe=f._ioInfo;if(xe!=null){xe.end=performance.now();var et=De==null?void 0:De.default;Q(et),xe.value.status="fulfilled",xe.value.value=et}oe.status===void 0&&(oe.status="fulfilled",oe.value=De)}},function(De){if(f._status===0||f._status===-1){f._status=2,f._result=De;var xe=f._ioInfo;xe!=null&&(xe.end=performance.now(),xe.value.then(A,A),K(De),xe.value.status="rejected",xe.value.reason=De),oe.status===void 0&&(oe.status="rejected",oe.reason=De)}}),j=f._ioInfo,j!=null){var at=oe.displayName;typeof at==="string"&&(j.name=at)}f._status===-1&&(f._status=0,f._result=oe)}if(f._status===1)return j=f._result,j===void 0&&console.error(`lazy: Expected the result of a dynamic import() call. Instead received: %s

Your code should look like: 
  const MyComponent = lazy(() => import('./MyComponent'))

Did you accidentally put curly braces around the import?`,j),"default"in j||console.error(`lazy: Expected the result of a dynamic import() call. Instead received: %s

Your code should look like: 
  const MyComponent = lazy(() => import('./MyComponent'))`,j),j.default;throw f._result}function W(){var f=Se.H;return f===null&&console.error(`Invalid hook call. Hooks can only be called inside of the body of a function component. This could happen for one of the following reasons:
1. You might have mismatching versions of React and the renderer (such as React DOM)
2. You might be breaking the Rules of Hooks
3. You might have more than one copy of React in the same app
See https://react.dev/link/invalid-hook-call for tips about how to debug and fix this problem.`),f}function We(){Se.asyncTransitions--}function Ye(f){var Q=Se.T,K={};K.types=Q!==null?Q.types:null,K._updatedFibers=new Set,Se.T=K;try{var j=f(),oe=Se.S;oe!==null&&oe(K,j),typeof j==="object"&&j!==null&&typeof j.then==="function"&&(Se.asyncTransitions++,j.then(We,We),j.then(A,$t))}catch(at){$t(at)}finally{Q===null&&K._updatedFibers&&(f=K._updatedFibers.size,K._updatedFibers.clear(),10<f&&console.warn("Detected a large number of updates inside startTransition. If this is due to a subscription please re-write it to use React provided hooks. Otherwise concurrent mode guarantees are off the table.")),Q!==null&&K.types!==null&&(Q.types!==null&&Q.types!==K.types&&console.error("We expected inner Transitions to have transferred the outer types set and that you cannot add to the outer Transition while inside the inner.This is a bug in React."),Q.types=K.types),Se.T=Q}}function He(f){var Q=Se.T;if(Q!==null){var K=Q.types;K===null?Q.types=[f]:K.indexOf(f)===-1&&K.push(f)}else Se.asyncTransitions===0&&console.error("addTransitionType can only be called inside a `startTransition()` callback. It must be associated with a specific Transition."),Ye(He.bind(null,f))}function je(f){if(ja===null)try{var Q=("require"+Math.random()).slice(0,7);ja=(S$&&S$[Q]).call(S$,"timers").setImmediate}catch(K){ja=function(j){Qi===!1&&(Qi=!0,typeof MessageChannel>"u"&&console.error("This browser does not have a MessageChannel implementation, so enqueuing tasks via await act(async () => ...) will fail. Please file an issue at https://github.com/facebook/react/issues if you encounter this warning."));var oe=new MessageChannel;oe.port1.onmessage=j,oe.port2.postMessage(void 0)}}return ja(f)}function z(f){return 1<f.length&&typeof AggregateError==="function"?AggregateError(f):f[0]}function be(f,Q){Q!==_-1&&console.error("You seem to have overlapping act() calls, this is not supported. Be sure to await previous act() calls before making a new one. "),_=Q}function fe(f,Q,K){var j=Se.actQueue;if(j!==null)if(j.length!==0)try{Ce(j),je(function(){return fe(f,Q,K)});return}catch(oe){Se.thrownErrors.push(oe)}else Se.actQueue=null;0<Se.thrownErrors.length?(j=z(Se.thrownErrors),Se.thrownErrors.length=0,K(j)):Q(f)}function Ce(f){if(!_e){_e=!0;var Q=0;try{for(;Q<f.length;Q++){var K=f[Q];do{Se.didUsePromise=!1;var j=K(!1);if(j!==null){if(Se.didUsePromise){f[Q]=K,f.splice(0,Q);return}K=j}else break}while(1)}f.length=0}catch(oe){f.splice(0,Q+1),Se.thrownErrors.push(oe)}finally{_e=!1}}}typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart==="function"&&__REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(Error());var $e=Symbol.for("react.transitional.element"),ut=Symbol.for("react.portal"),J=Symbol.for("react.fragment"),de=Symbol.for("react.strict_mode"),se=Symbol.for("react.profiler"),ce=Symbol.for("react.consumer"),ot=Symbol.for("react.context"),Ze=Symbol.for("react.forward_ref"),Ue=Symbol.for("react.suspense"),At=Symbol.for("react.suspense_list"),Lt=Symbol.for("react.memo"),Qt=Symbol.for("react.lazy"),dl=Symbol.for("react.activity"),sl=Symbol.for("react.view_transition"),Fl=Symbol.iterator,zl={},Jt={isMounted:function(){return!1},enqueueForceUpdate:function(f){c(f,"forceUpdate")},enqueueReplaceState:function(f){c(f,"replaceState")},enqueueSetState:function(f){c(f,"setState")}},xa=Object.assign,uo={};Object.freeze(uo),u.prototype.isReactComponent={},u.prototype.setState=function(f,Q){if(typeof f!=="object"&&typeof f!=="function"&&f!=null)throw Error("takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,f,Q,"setState")},u.prototype.forceUpdate=function(f){this.updater.enqueueForceUpdate(this,f,"forceUpdate")};var Wt={isMounted:["isMounted","Instead, make sure to clean up subscriptions and pending requests in componentWillUnmount to prevent memory leaks."],replaceState:["replaceState","Refactor your code to use setState instead (see https://github.com/facebook/react/issues/3236)."]};for(gt in Wt)Wt.hasOwnProperty(gt)&&o(gt,Wt[gt]);D.prototype=u.prototype,Wt=h.prototype=new D,Wt.constructor=h,xa(Wt,u.prototype),Wt.isPureReactComponent=!0;var Jn=Array.isArray,gn=Symbol.for("react.client.reference"),Se={H:null,A:null,T:null,S:null,actQueue:null,asyncTransitions:0,isBatchingLegacy:!1,didScheduleLegacyUpdate:!1,didUsePromise:!1,thrownErrors:[],getCurrentStack:null,recentlyCreatedOwnerStacks:0},te=Object.prototype.hasOwnProperty,Mn=console.createTask?console.createTask:function(){return null};Wt={react_stack_bottom_frame:function(f){return f()}};var ko,Wo,$o={},nt=Wt.react_stack_bottom_frame.bind(Wt,I)(),Xn=Mn(S(I)),en=!1,yr=/\/+/g,$t=typeof reportError==="function"?reportError:function(f){if(typeof window==="object"&&typeof window.ErrorEvent==="function"){var Q=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof f==="object"&&f!==null&&typeof f.message==="string"?String(f.message):String(f),error:f});if(!window.dispatchEvent(Q))return}else if(typeof process==="object"&&typeof process.emit==="function"){process.emit("uncaughtException",f);return}console.error(f)},Qi=!1,ja=null,_=0,Be=!1,_e=!1,jt=typeof queueMicrotask==="function"?function(f){queueMicrotask(function(){return queueMicrotask(f)})}:je;Wt=Object.freeze({__proto__:null,c:function(f){return W().useMemoCache(f)}});var gt={map:Z,forEach:function(f,Q,K){Z(f,function(){Q.apply(this,arguments)},K)},count:function(f){var Q=0;return Z(f,function(){Q++}),Q},toArray:function(f){return Z(f,function(Q){return Q})||[]},only:function(f){if(!w(f))throw Error("React.Children.only expected to receive a single React element child.");return f}};OR.Activity=dl,OR.Children=gt,OR.Component=u,OR.Fragment=J,OR.Profiler=se,OR.PureComponent=h,OR.StrictMode=de,OR.Suspense=Ue,OR.ViewTransition=sl,OR.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=Se,OR.__COMPILER_RUNTIME=Wt,OR.act=function(f){var Q=Se.actQueue,K=_;_++;var j=Se.actQueue=Q!==null?Q:[],oe=!1;try{var at=f()}catch(et){Se.thrownErrors.push(et)}if(0<Se.thrownErrors.length)throw be(Q,K),f=z(Se.thrownErrors),Se.thrownErrors.length=0,f;if(at!==null&&typeof at==="object"&&typeof at.then==="function"){var De=at;return jt(function(){oe||Be||(Be=!0,console.error("You called act(async () => ...) without await. This could lead to unexpected testing behaviour, interleaving multiple act calls and mixing their scopes. You should - await act(async () => ...);"))}),{then:function(et,Tl){oe=!0,De.then(function(Do){if(be(Q,K),K===0){try{Ce(j),je(function(){return fe(Do,et,Tl)})}catch(Ji){Se.thrownErrors.push(Ji)}if(0<Se.thrownErrors.length){var oc=z(Se.thrownErrors);Se.thrownErrors.length=0,Tl(oc)}}else et(Do)},function(Do){be(Q,K),0<Se.thrownErrors.length?(Do=z(Se.thrownErrors),Se.thrownErrors.length=0,Tl(Do)):Tl(Do)})}}}var xe=at;if(be(Q,K),K===0&&(Ce(j),j.length!==0&&jt(function(){oe||Be||(Be=!0,console.error("A component suspended inside an `act` scope, but the `act` call was not awaited. When testing React components that depend on asynchronous data, you must await the result:\n\nawait act(() => ...)"))}),Se.actQueue=null),0<Se.thrownErrors.length)throw f=z(Se.thrownErrors),Se.thrownErrors.length=0,f;return{then:function(et,Tl){oe=!0,K===0?(Se.actQueue=j,je(function(){return fe(xe,et,Tl)})):et(xe)}}},OR.addTransitionType=He,OR.cache=function(f){return function(){return f.apply(null,arguments)}},OR.cacheSignal=function(){return null},OR.captureOwnerStack=function(){var f=Se.getCurrentStack;return f===null?null:f()},OR.cloneElement=function(f,Q,K){if(f===null||f===void 0)throw Error("The argument must be a React element, but you passed "+f+".");var j=xa({},f.props),{key:oe,_owner:at}=f;if(Q!=null){var De;e:{if(te.call(Q,"ref")&&(De=Object.getOwnPropertyDescriptor(Q,"ref").get)&&De.isReactWarning){De=!1;break e}De=Q.ref!==void 0}De&&(at=R()),H(Q)&&(L(Q.key),oe=""+Q.key);for(xe in Q)!te.call(Q,xe)||xe==="key"||xe==="__self"||xe==="__source"||xe==="ref"&&Q.ref===void 0||(j[xe]=Q[xe])}var xe=arguments.length-2;if(xe===1)j.children=K;else if(1<xe){De=Array(xe);for(var et=0;et<xe;et++)De[et]=arguments[et+2];j.children=De}j=g(f.type,oe,j,at,f._debugStack,f._debugTask);for(oe=2;oe<arguments.length;oe++)ee(arguments[oe]);return j},OR.createContext=function(f){return f={$$typeof:ot,_currentValue:f,_currentValue2:f,_threadCount:0,Provider:null,Consumer:null},f.Provider=f,f.Consumer={$$typeof:ce,_context:f},f._currentRenderer=null,f._currentRenderer2=null,f},OR.createElement=function(f,Q,K){for(var j=2;j<arguments.length;j++)ee(arguments[j]);var oe;j={};var at=null;if(Q!=null)for(oe in Wo||!("__self"in Q)||"key"in Q||(Wo=!0,console.warn("Your app (or one of its dependencies) is using an outdated JSX transform. Update to the modern JSX transform for faster performance: https://react.dev/link/new-jsx-transform")),H(Q)&&(L(Q.key),at=""+Q.key),Q)te.call(Q,oe)&&oe!=="key"&&oe!=="__self"&&oe!=="__source"&&(j[oe]=Q[oe]);var De=arguments.length-2;if(De===1)j.children=K;else if(1<De){for(var xe=Array(De),et=0;et<De;et++)xe[et]=arguments[et+2];Object.freeze&&Object.freeze(xe),j.children=xe}if(f&&f.defaultProps)for(oe in De=f.defaultProps,De)j[oe]===void 0&&(j[oe]=De[oe]);return at&&N(j,typeof f==="function"?f.displayName||f.name||"Unknown":f),(oe=1e4>Se.recentlyCreatedOwnerStacks++)?(xe=Error.stackTraceLimit,Error.stackTraceLimit=10,De=Error("react-stack-top-frame"),Error.stackTraceLimit=xe):De=nt,g(f,at,j,R(),De,oe?Mn(S(f)):Xn)},OR.createRef=function(){var f={current:null};return Object.seal(f),f},OR.forwardRef=function(f){f!=null&&f.$$typeof===Lt?console.error("forwardRef requires a render function but received a `memo` component. Instead of forwardRef(memo(...)), use memo(forwardRef(...))."):typeof f!=="function"?console.error("forwardRef requires a render function but was given %s.",f===null?"null":typeof f):f.length!==0&&f.length!==2&&console.error("forwardRef render functions accept exactly two parameters: props and ref. %s",f.length===1?"Did you forget to use the ref parameter?":"Any additional parameter will be undefined."),f!=null&&f.defaultProps!=null&&console.error("forwardRef render functions do not support defaultProps. Did you accidentally pass a React component?");var Q={$$typeof:Ze,render:f},K;return Object.defineProperty(Q,"displayName",{enumerable:!1,configurable:!0,get:function(){return K},set:function(j){K=j,f.name||f.displayName||(Object.defineProperty(f,"name",{value:j}),f.displayName=j)}}),Q},OR.isValidElement=w,OR.lazy=function(f){f={_status:-1,_result:f};var Q={$$typeof:Qt,_payload:f,_init:ne},K={name:"lazy",start:-1,end:-1,value:null,owner:null,debugStack:Error("react-stack-top-frame"),debugTask:console.createTask?console.createTask("lazy()"):null};return f._ioInfo=K,Q._debugInfo=[{awaited:K}],Q},OR.memo=function(f,Q){f==null&&console.error("memo: The first argument must be a component. Instead received: %s",f===null?"null":typeof f),Q={$$typeof:Lt,type:f,compare:Q===void 0?null:Q};var K;return Object.defineProperty(Q,"displayName",{enumerable:!1,configurable:!0,get:function(){return K},set:function(j){K=j,f.name||f.displayName||(Object.defineProperty(f,"name",{value:j}),f.displayName=j)}}),Q},OR.startTransition=Ye,OR.unstable_useCacheRefresh=function(){return W().useCacheRefresh()},OR.use=function(f){return W().use(f)},OR.useActionState=function(f,Q,K){return W().useActionState(f,Q,K)},OR.useCallback=function(f,Q){return W().useCallback(f,Q)},OR.useContext=function(f){var Q=W();return f.$$typeof===ce&&console.error("Calling useContext(Context.Consumer) is not supported and will cause bugs. Did you mean to call useContext(Context) instead?"),Q.useContext(f)},OR.useDebugValue=function(f,Q){return W().useDebugValue(f,Q)},OR.useDeferredValue=function(f,Q){return W().useDeferredValue(f,Q)},OR.useEffect=function(f,Q){return f==null&&console.warn("React Hook useEffect requires an effect callback. Did you forget to pass a callback to the hook?"),W().useEffect(f,Q)},OR.useEffectEvent=function(f){return W().useEffectEvent(f)},OR.useId=function(){return W().useId()},OR.useImperativeHandle=function(f,Q,K){return W().useImperativeHandle(f,Q,K)},OR.useInsertionEffect=function(f,Q){return f==null&&console.warn("React Hook useInsertionEffect requires an effect callback. Did you forget to pass a callback to the hook?"),W().useInsertionEffect(f,Q)},OR.useLayoutEffect=function(f,Q){return f==null&&console.warn("React Hook useLayoutEffect requires an effect callback. Did you forget to pass a callback to the hook?"),W().useLayoutEffect(f,Q)},OR.useMemo=function(f,Q){return W().useMemo(f,Q)},OR.useOptimistic=function(f,Q){return W().useOptimistic(f,Q)},OR.useReducer=function(f,Q,K){return W().useReducer(f,Q,K)},OR.useRef=function(f){return W().useRef(f)},OR.useState=function(f){return W().useState(f)},OR.useSyncExternalStore=function(f,Q,K){return W().useSyncExternalStore(f,Q,K)},OR.useTransition=function(){return W().useTransition()},OR.version="19.3.1",typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop==="function"&&__REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(Error())})()});var MI=Hi(function(UR){var Eb=Te(kt());(function(){function o(){}function i(I){return""+I}function c(I,H,N){var M=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;if(M==null)M=null;else if(M===S)M=S;else{try{i(M);var g=!1}catch(Y){g=!0}g&&(console.error("The provided key is an unsupported type %s. This value must be coerced to a string before using it here.",typeof Symbol==="function"&&Symbol.toStringTag&&M[Symbol.toStringTag]||M.constructor.name||"Object"),i(M)),M=""+M}return{$$typeof:L,key:M,children:I,containerInfo:H,implementation:N}}function u(I,H){if(I==="font")return"";if(typeof H==="string")return H==="use-credentials"?H:""}function D(I){return I===null?"`null`":I===void 0?"`undefined`":I===""?"an empty string":'something with type "'+typeof I+'"'}function h(I){return I===null?"`null`":I===void 0?"`undefined`":I===""?"an empty string":typeof I==="string"?JSON.stringify(I):typeof I==="number"?"`"+I+"`":'something with type "'+typeof I+'"'}function A(){var I=R.H;return I===null&&console.error(`Invalid hook call. Hooks can only be called inside of the body of a function component. This could happen for one of the following reasons:
1. You might have mismatching versions of React and the renderer (such as React DOM)
2. You might be breaking the Rules of Hooks
3. You might have more than one copy of React in the same app
See https://react.dev/link/invalid-hook-call for tips about how to debug and fix this problem.`),I}typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart==="function"&&__REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(Error());var B={d:{f:o,r:function(){throw Error("Invalid form element. requestFormReset must be passed a form that was rendered by React.")},D:o,C:o,L:o,m:o,X:o,S:o,M:o},p:0,findDOMNode:null},L=Symbol.for("react.portal"),y=Symbol.for("react.recoverable"),S=Symbol.for("react.optimistic_key"),R=Eb.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;typeof Map==="function"&&Map.prototype!=null&&typeof Map.prototype.forEach==="function"&&typeof Set==="function"&&Set.prototype!=null&&typeof Set.prototype.clear==="function"&&typeof Set.prototype.forEach==="function"||console.error("React depends on Map and Set built-in types. Make sure that you load a polyfill in older browsers. https://reactjs.org/link/react-polyfills"),UR.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=B,UR.browser=function(I){return{$$typeof:y,_reason:I}},UR.createPortal=function(I,H){var N=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!H||H.nodeType!==1&&H.nodeType!==9&&H.nodeType!==11)throw Error("Target container is not a DOM element.");return c(I,H,null,N)},UR.flushSync=function(I){var H=R.T,N=B.p;try{if(R.T=null,B.p=2,I)return I()}finally{R.T=H,B.p=N,B.d.f()&&console.error("flushSync was called from inside a lifecycle method. React cannot flush when React is already rendering. Consider moving this call to a scheduler task or micro task.")}},UR.preconnect=function(I,H){typeof I==="string"&&I?H!=null&&typeof H!=="object"?console.error("ReactDOM.preconnect(): Expected the `options` argument (second) to be an object but encountered %s instead. The only supported option at this time is `crossOrigin` which accepts a string.",h(H)):H!=null&&typeof H.crossOrigin!=="string"&&console.error("ReactDOM.preconnect(): Expected the `crossOrigin` option (second argument) to be a string but encountered %s instead. Try removing this option or passing a string value instead.",D(H.crossOrigin)):console.error("ReactDOM.preconnect(): Expected the `href` argument (first) to be a non-empty string but encountered %s instead.",D(I)),typeof I==="string"&&(H?(H=H.crossOrigin,H=typeof H==="string"?H==="use-credentials"?H:"":void 0):H=null,B.d.C(I,H))},UR.prefetchDNS=function(I){if(typeof I!=="string"||!I)console.error("ReactDOM.prefetchDNS(): Expected the `href` argument (first) to be a non-empty string but encountered %s instead.",D(I));else if(1<arguments.length){var H=arguments[1];typeof H==="object"&&H.hasOwnProperty("crossOrigin")?console.error("ReactDOM.prefetchDNS(): Expected only one argument, `href`, but encountered %s as a second argument instead. This argument is reserved for future options and is currently disallowed. It looks like the you are attempting to set a crossOrigin property for this DNS lookup hint. Browsers do not perform DNS queries using CORS and setting this attribute on the resource hint has no effect. Try calling ReactDOM.prefetchDNS() with just a single string argument, `href`.",h(H)):console.error("ReactDOM.prefetchDNS(): Expected only one argument, `href`, but encountered %s as a second argument instead. This argument is reserved for future options and is currently disallowed. Try calling ReactDOM.prefetchDNS() with just a single string argument, `href`.",h(H))}typeof I==="string"&&B.d.D(I)},UR.preinit=function(I,H){if(typeof I==="string"&&I?H==null||typeof H!=="object"?console.error("ReactDOM.preinit(): Expected the `options` argument (second) to be an object with an `as` property describing the type of resource to be preinitialized but encountered %s instead.",h(H)):H.as!=="style"&&H.as!=="script"&&console.error('ReactDOM.preinit(): Expected the `as` property in the `options` argument (second) to contain a valid value describing the type of resource to be preinitialized but encountered %s instead. Valid values for `as` are "style" and "script".',h(H.as)):console.error("ReactDOM.preinit(): Expected the `href` argument (first) to be a non-empty string but encountered %s instead.",D(I)),typeof I==="string"&&H&&typeof H.as==="string"){var N=H.as,M=u(N,H.crossOrigin),g=typeof H.integrity==="string"?H.integrity:void 0,Y=typeof H.fetchPriority==="string"?H.fetchPriority:void 0;N==="style"?B.d.S(I,typeof H.precedence==="string"?H.precedence:void 0,{crossOrigin:M,integrity:g,fetchPriority:Y}):N==="script"&&B.d.X(I,{crossOrigin:M,integrity:g,fetchPriority:Y,nonce:typeof H.nonce==="string"?H.nonce:void 0})}},UR.preinitModule=function(I,H){var N="";if(typeof I==="string"&&I||(N+=" The `href` argument encountered was "+D(I)+"."),H!==void 0&&typeof H!=="object"?N+=" The `options` argument encountered was "+D(H)+".":H&&("as"in H)&&H.as!=="script"&&(N+=" The `as` option encountered was "+h(H.as)+"."),N)console.error("ReactDOM.preinitModule(): Expected up to two arguments, a non-empty `href` string and, optionally, an `options` object with a valid `as` property.%s",N);else switch(N=H&&typeof H.as==="string"?H.as:"script",N){case"script":break;default:N=h(N),console.error('ReactDOM.preinitModule(): Currently the only supported "as" type for this function is "script" but received "%s" instead. This warning was generated for `href` "%s". In the future other module types will be supported, aligning with the import-attributes proposal. Learn more here: (https://github.com/tc39/proposal-import-attributes)',N,I)}if(typeof I==="string")if(typeof H==="object"&&H!==null){if(H.as==null||H.as==="script")N=u(H.as,H.crossOrigin),B.d.M(I,{crossOrigin:N,integrity:typeof H.integrity==="string"?H.integrity:void 0,nonce:typeof H.nonce==="string"?H.nonce:void 0,fetchPriority:typeof H.fetchPriority==="string"?H.fetchPriority:void 0})}else H==null&&B.d.M(I)},UR.preload=function(I,H){var N="";if(typeof I==="string"&&I||(N+=" The `href` argument encountered was "+D(I)+"."),H==null||typeof H!=="object"?N+=" The `options` argument encountered was "+D(H)+".":typeof H.as==="string"&&H.as||(N+=" The `as` option encountered was "+D(H.as)+"."),N&&console.error('ReactDOM.preload(): Expected two arguments, a non-empty `href` string and an `options` object with an `as` property valid for a `<link rel="preload" as="..." />` tag.%s',N),typeof I==="string"&&typeof H==="object"&&H!==null&&typeof H.as==="string"){N=H.as;var M=u(N,H.crossOrigin);B.d.L(I,N,{crossOrigin:M,integrity:typeof H.integrity==="string"?H.integrity:void 0,nonce:typeof H.nonce==="string"?H.nonce:void 0,type:typeof H.type==="string"?H.type:void 0,fetchPriority:typeof H.fetchPriority==="string"?H.fetchPriority:void 0,referrerPolicy:typeof H.referrerPolicy==="string"?H.referrerPolicy:void 0,imageSrcSet:typeof H.imageSrcSet==="string"?H.imageSrcSet:void 0,imageSizes:typeof H.imageSizes==="string"?H.imageSizes:void 0,media:typeof H.media==="string"?H.media:void 0})}},UR.preloadModule=function(I,H){var N="";typeof I==="string"&&I||(N+=" The `href` argument encountered was "+D(I)+"."),H!==void 0&&typeof H!=="object"?N+=" The `options` argument encountered was "+D(H)+".":H&&("as"in H)&&typeof H.as!=="string"&&(N+=" The `as` option encountered was "+D(H.as)+"."),N&&console.error('ReactDOM.preloadModule(): Expected two arguments, a non-empty `href` string and, optionally, an `options` object with an `as` property valid for a `<link rel="modulepreload" as="..." />` tag.%s',N),typeof I==="string"&&(H?(N=u(H.as,H.crossOrigin),B.d.m(I,{as:typeof H.as==="string"&&H.as!=="script"?H.as:void 0,crossOrigin:N,integrity:typeof H.integrity==="string"?H.integrity:void 0,nonce:typeof H.nonce==="string"?H.nonce:void 0,fetchPriority:typeof H.fetchPriority==="string"?H.fetchPriority:void 0})):B.d.m(I))},UR.requestFormReset=function(I){B.d.r(I)},UR.unstable_batchedUpdates=function(I,H){return I(H)},UR.useFormState=function(I,H,N){return A().useFormState(I,H,N)},UR.useFormStatus=function(){return A().useHostTransitionStatus()},UR.version="19.3.1",typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop==="function"&&__REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(Error())})()});var XI=Hi(function(zR,x$){x$.exports=Te(MI())});var qI=Hi(function(KR){var tt=Te(gI()),_0=Te(kt()),mb=Te(XI());(function(){function o(e,t){for(e=e.memoizedState;e!==null&&0<t;)e=e.next,t--;return e}function i(e,t,a,l){if(a>=t.length)return l;var n=t[a],r=ta(e)?e.slice():ge({},e);return r[n]=i(e[n],t,a+1,l),r}function c(e,t,a){if(t.length!==a.length)console.warn("copyWithRename() expects paths of the same length");else{for(var l=0;l<a.length-1;l++)if(t[l]!==a[l]){console.warn("copyWithRename() expects paths to be the same except for the deepest key");return}return u(e,t,a,0)}}function u(e,t,a,l){var n=t[l],r=ta(e)?e.slice():ge({},e);return l+1===t.length?(r[a[l]]=r[n],ta(r)?r.splice(n,1):delete r[n]):r[n]=u(e[n],t,a,l+1),r}function D(e,t,a){var l=t[a],n=ta(e)?e.slice():ge({},e);if(a+1===t.length)return ta(n)?n.splice(l,1):delete n[l],n;return n[l]=D(e[l],t,a+1),n}function h(){return!1}function A(){return null}function B(){console.error("Do not call Hooks inside useEffect(...), useMemo(...), or other built-in Hooks. You can only call Hooks at the top level of your React function. For more information, see https://react.dev/link/rules-of-hooks")}function L(){console.error("Context can only be read while React is rendering. In classes, you can read it in the render method or getDerivedStateFromProps. In function components, you can read it directly in the function body, but not inside Hooks like useReducer() or useMemo().")}function y(){}function S(){}function R(e){var t=[];return e.forEach(function(a){t.push(a)}),t.sort().join(", ")}function I(e,t,a,l){return new _C(e,t,a,l)}function H(e,t){e.context===rr&&(X1(e.current,2,t,e,null,null),Wi())}function N(e,t){if(hn!==null){var a=t.staleFamilies;t=t.updatedFamilies,Jd(),DB(e.current,t,a),Wi()}}function M(e){hn=e}function g(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function Y(e){for(var t=e,a=t;a&&!a.alternate;)t=a,(t.flags&4098)!==0&&(e=t.return),a=t.return;for(;t.return;)t=t.return;return t.tag===3?e:null}function ee(e){if(e.tag===13){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function w(e){if(e.tag===31){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function V(e){if(Y(e)!==e)throw Error("Unable to find node on an unmounted component.")}function ie(e){var t=e.alternate;if(!t){if(t=Y(e),t===null)throw Error("Unable to find node on an unmounted component.");return t!==e?null:e}for(var a=e,l=t;;){var n=a.return;if(n===null)break;var r=n.alternate;if(r===null){if(l=n.return,l!==null){a=l;continue}break}if(n.child===r.child){for(r=n.child;r;){if(r===a)return V(n),e;if(r===l)return V(n),t;r=r.sibling}throw Error("Unable to find node on an unmounted component.")}if(a.return!==l.return)a=n,l=r;else{for(var d=!1,s=n.child;s;){if(s===a){d=!0,a=n,l=r;break}if(s===l){d=!0,l=n,a=r;break}s=s.sibling}if(!d){for(s=r.child;s;){if(s===a){d=!0,a=r,l=n;break}if(s===l){d=!0,l=r,a=n;break}s=s.sibling}if(!d)throw Error("Child was not found in either parent set. This indicates a bug in React related to the return pointer. Please file an issue.")}}if(a.alternate!==l)throw Error("Return fibers should always be each others' alternates. This error is likely caused by a bug in React. Please file an issue.")}if(a.tag!==3)throw Error("Unable to find node on an unmounted component.");return a.stateNode.current===a?e:t}function re(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e;for(e=e.child;e!==null;){if(t=re(e),t!==null)return t;e=e.sibling}return null}function le(e,t,a,l,n){Z(e.child,!1,t,a,l,n)}function Z(e,t,a,l,n,r){for(;e!==null;){if((e.tag===5||e.tag===27||e.tag===6)&&a(e,l,n,r)||(e.tag!==22||e.memoizedState===null)&&(t||e.tag!==5&&e.tag!==27)&&Z(e.child,t,a,l,n,r))return!0;e=e.sibling}return!1}function ne(e){for(e=e.return;e!==null;){if(e.tag===3||e.tag===5||e.tag===27)return e;e=e.return}return null}function W(e){var t=!1;for(e=e.return;e!==null;){if(e.tag===4&&(t=!0),e.tag===3||e.tag===5||e.tag===27)break;e=e.return}return t}function We(e){var t=[null,null],a=ne(e);if(a===null)return t;return Ye(t,e,a.child,{foundSelf:!1}),t}function Ye(e,t,a,l){for(;a!==null;){if(a===t)l.foundSelf=!0;else if(a.tag===5||a.tag===27||a.tag===6){if(l.foundSelf)return e[1]=a,!0;e[0]=a}else if((a.tag!==22||a.memoizedState===null)&&Ye(e,t,a.child,l))return!0;a=a.sibling}return!1}function He(e){switch(e.tag){case 5:case 27:case 6:return e.stateNode;case 3:return e.stateNode.containerInfo;default:throw Error("Expected to find a host node. This is a bug in React.")}}function je(e,t,a){return e===a?!0:e===t?(r0=e,!0):!1}function z(e,t,a){return e===a?(w1=e,!1):e===t?(w1!==null&&(r0=e),!0):!1}function be(e){if(e===null)return null;do e=e===null?null:e.return;while(e&&e.tag!==5&&e.tag!==27&&e.tag!==3);return e?e:null}function fe(e,t,a){for(var l=0,n=e;n;n=a(n))l++;n=0;for(var r=t;r;r=a(r))n++;for(;0<l-n;)e=a(e),l--;for(;0<n-l;)t=a(t),n--;for(;l--;){if(e===t||t!==null&&e===t.alternate)return e;e=a(e),t=a(t)}return null}function Ce(e){if(e===null||typeof e!=="object")return null;return e=U2&&e[U2]||e["@@iterator"],typeof e==="function"?e:null}function $e(e){if(e==null)return null;if(typeof e==="function")return e.$$typeof===OF?null:e.displayName||e.name||null;if(typeof e==="string")return e;switch(e){case d0:return"Fragment";case O1:return"Profiler";case Bu:return"StrictMode";case z1:return"Suspense";case K1:return"SuspenseList";case j1:return"Activity";case _1:return"ViewTransition"}if(typeof e==="object")switch(typeof e.tag==="number"&&console.error("Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue."),e.$$typeof){case i0:return"Portal";case kl:return e.displayName||"Context";case U1:return(e._context.displayName||"Context")+".Consumer";case Au:var t=e.render;return e=e.displayName,e||(e=t.displayName||t.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case Hu:return t=e.displayName||null,t!==null?t:$e(e.type)||"Memo";case Va:t=e._payload,e=e._init;try{return $e(e(t))}catch(a){}}return null}function ut(e){return typeof e.tag==="number"?J(e):typeof e.name==="string"?e.name:null}function J(e){var t=e.type;switch(e.tag){case 31:return"Activity";case 24:return"Cache";case 9:return(t._context.displayName||"Context")+".Consumer";case 10:return t.displayName||"Context";case 18:return"DehydratedFragment";case 11:return e=t.render,e=e.displayName||e.name||"",t.displayName||(e!==""?"ForwardRef("+e+")":"ForwardRef");case 7:return"Fragment";case 26:case 27:case 5:return t;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return $e(t);case 8:return t===Bu?"StrictMode":"Mode";case 22:if(e.return!==null)return J(e.return);break;case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 30:return"ViewTransition";case 1:case 0:case 14:case 15:if(typeof t==="function")return t.displayName||t.name||null;if(typeof t==="string")return t;break;case 29:if(t=e._debugInfo,t!=null){for(var a=t.length-1;0<=a;a--)if(typeof t[a].name==="string")return t[a].name}if(e.return!==null)return J(e.return)}return null}function de(e){return{current:e}}function se(e,t){0>un?console.error("Unexpected pop."):(t!==Z1[un]&&console.error("Unexpected Fiber popped."),e.current=V1[un],V1[un]=null,Z1[un]=null,un--)}function ce(e,t,a){un++,V1[un]=e.current,Z1[un]=a,e.current=t}function ot(e){return e===null&&console.error("Expected host context to exist. This error is likely caused by a bug in React. Please file an issue."),e}function Ze(e,t){ce(er,t,e),ce(zd,e,e),ce(Wn,null,e);var a=t.nodeType;switch(a){case 9:case 11:a=a===9?"#document":"#fragment",t=(t=t.documentElement)?(t=t.namespaceURI)?e2(t):mn:mn;break;default:if(a=t.tagName,t=t.namespaceURI)t=e2(t),t=t2(t,a);else switch(a){case"svg":t=O0;break;case"math":t=E$;break;default:t=mn}}a=a.toLowerCase(),a=Mf(null,a),a={context:t,ancestorInfo:a},se(Wn,e),ce(Wn,a,e)}function Ue(e){se(Wn,e),se(zd,e),se(er,e)}function At(){return ot(Wn.current)}function Lt(e){var t=e.memoizedState;t!==null&&(z0._currentValue=t.memoizedState,ce(Pu,e,e)),t=ot(Wn.current);var a=e.type,l=t2(t.context,a);a=Mf(t.ancestorInfo,a),l={context:l,ancestorInfo:a},t!==l&&(ce(zd,e,e),ce(Wn,l,e))}function Qt(e){zd.current===e&&(se(Wn,e),se(zd,e)),Pu.current===e&&(se(Pu,e),z0._currentValue=Ai)}function dl(){}function sl(){if(Kd===0){z2=console.log,K2=console.info,j2=console.warn,_2=console.error,V2=console.group,Z2=console.groupCollapsed,k2=console.groupEnd;var e={configurable:!0,enumerable:!0,value:dl,writable:!0};Object.defineProperties(console,{info:e,log:e,warn:e,error:e,group:e,groupCollapsed:e,groupEnd:e})}Kd++}function Fl(){if(Kd--,Kd===0){var e={configurable:!0,enumerable:!0,writable:!0};Object.defineProperties(console,{log:ge({},e,{value:z2}),info:ge({},e,{value:K2}),warn:ge({},e,{value:j2}),error:ge({},e,{value:_2}),group:ge({},e,{value:V2}),groupCollapsed:ge({},e,{value:Z2}),groupEnd:ge({},e,{value:k2})})}0>Kd&&console.error("disabledDepth fell below zero. This is a bug in React. Please file an issue.")}function zl(e){var t=Error.prepareStackTrace;if(Error.prepareStackTrace=void 0,e=e.stack,Error.prepareStackTrace=t,e.startsWith(`Error: react-stack-top-frame
`)&&(e=e.slice(29)),t=e.indexOf(`
`),t!==-1&&(e=e.slice(t+1)),t=e.indexOf("react_stack_bottom_frame"),t!==-1&&(t=e.lastIndexOf(`
`,t)),t!==-1)e=e.slice(0,t);else return"";return e}function Jt(e){if(k1===void 0)try{throw Error()}catch(a){var t=a.stack.trim().match(/\n( *(at )?)/);k1=t&&t[1]||"",W2=-1<a.stack.indexOf(`
    at`)?" (<anonymous>)":-1<a.stack.indexOf("@")?"@unknown:0:0":""}return`
`+k1+e+W2}function xa(e,t){if(!e||W1)return"";var a=eh.get(e);if(a!==void 0)return a;W1=!0,a=Error.prepareStackTrace,Error.prepareStackTrace=void 0;var l=null;l=v.H,v.H=null,sl();try{var n={DetermineComponentFrameRoot:function(){try{if(t){var C=function(){throw Error()};if(Object.defineProperty(C.prototype,"props",{set:function(){throw Error()}}),typeof Reflect==="object"&&Reflect.construct){try{Reflect.construct(C,[])}catch(ae){var x=ae}Reflect.construct(e,[],C)}else{try{C.call()}catch(ae){x=ae}C=!1;try{var G=Object.getOwnPropertyDescriptor(e.prototype,"props");Object.defineProperty(e.prototype,"props",{configurable:!0,set:function(){throw Error()}}),C=!0,new e}finally{C&&(G!==void 0?Object.defineProperty(e.prototype,"props",G):delete e.prototype.props)}}}else{try{throw Error()}catch(ae){x=ae}(C=e())&&typeof C.catch==="function"&&C.catch(function(){})}}catch(ae){if(ae&&x&&typeof ae.stack==="string")return[ae.stack,x.stack]}return[null,null]}};n.DetermineComponentFrameRoot.displayName="DetermineComponentFrameRoot";var r=Object.getOwnPropertyDescriptor(n.DetermineComponentFrameRoot,"name");r&&r.configurable&&Object.defineProperty(n.DetermineComponentFrameRoot,"name",{value:"DetermineComponentFrameRoot"});var d=n.DetermineComponentFrameRoot(),s=d[0],p=d[1];if(s&&p){var b=s.split(`
`),P=p.split(`
`);for(d=r=0;r<b.length&&!b[r].includes("DetermineComponentFrameRoot");)r++;for(;d<P.length&&!P[d].includes("DetermineComponentFrameRoot");)d++;if(r===b.length||d===P.length)for(r=b.length-1,d=P.length-1;1<=r&&0<=d&&b[r]!==P[d];)d--;for(;1<=r&&0<=d;r--,d--)if(b[r]!==P[d]){if(r!==1||d!==1)do if(r--,d--,0>d||b[r]!==P[d]){var F=`
`+b[r].replace(" at new "," at ");return e.displayName&&F.includes("<anonymous>")&&(F=F.replace("<anonymous>",e.displayName)),typeof e==="function"&&eh.set(e,F),F}while(1<=r&&0<=d);break}}}finally{W1=!1,v.H=l,Fl(),Error.prepareStackTrace=a}return b=(b=e?e.displayName||e.name:"")?Jt(b):"",typeof e==="function"&&eh.set(e,b),b}function uo(e,t){switch(e.tag){case 26:case 27:case 5:return Jt(e.type);case 16:return Jt("Lazy");case 13:return e.child!==t&&t!==null?Jt("Suspense Fallback"):Jt("Suspense");case 19:return Jt("SuspenseList");case 0:case 15:return xa(e.type,!1);case 11:return xa(e.type.render,!1);case 1:return xa(e.type,!0);case 31:return Jt("Activity");case 30:return Jt("ViewTransition");default:return""}}function Wt(e){try{var t="",a=null;do{t+=uo(e,a);var l=e._debugInfo;if(l)for(var n=l.length-1;0<=n;n--){var r=l[n];if(typeof r.name==="string"){var d=t;e:{var{name:s,env:p,debugLocation:b}=r;if(b!=null){var P=zl(b),F=P.lastIndexOf(`
`),C=F===-1?P:P.slice(F+1);if(C.indexOf(s)!==-1){var x=`
`+C;break e}}x=Jt(s+(p?" ["+p+"]":""))}t=d+x}}a=e,e=e.return}while(e);return t}catch(G){return`
Error generating stack: `+G.message+`
`+G.stack}}function Jn(e){return(e=e?e.displayName||e.name:"")?Jt(e):""}function gn(){if(Al===null)return null;var e=Al._debugOwner;return e!=null?ut(e):null}function Se(){if(Al===null)return"";var e=Al;try{var t="";switch(e.tag===6&&(e=e.return),e.tag){case 26:case 27:case 5:t+=Jt(e.type);break;case 13:t+=Jt("Suspense");break;case 19:t+=Jt("SuspenseList");break;case 31:t+=Jt("Activity");break;case 30:t+=Jt("ViewTransition");break;case 0:case 15:case 1:e._debugOwner||t!==""||(t+=Jn(e.type));break;case 11:e._debugOwner||t!==""||(t+=Jn(e.type.render))}for(;e;)if(typeof e.tag==="number"){var a=e;e=a._debugOwner;var l=a._debugStack;if(e&&l){var n=zl(l);n!==""&&(t+=`
`+n)}}else if(e.debugStack!=null){var r=e.debugStack;(e=e.owner)&&r&&(t+=`
`+zl(r))}else break;var d=t}catch(s){d=`
Error generating stack: `+s.message+`
`+s.stack}return d}function te(e,t,a,l,n,r,d){var s=Al;Mn(e);try{return e!==null&&e._debugTask?e._debugTask.run(t.bind(null,a,l,n,r,d)):t(a,l,n,r,d)}finally{Mn(s)}throw Error("runWithFiberInDEV should never be called in production. This is a bug in React.")}function Mn(e){v.getCurrentStack=e===null?null:Se,So=!1,Al=e}function ko(e){return typeof Symbol==="function"&&Symbol.toStringTag&&e[Symbol.toStringTag]||e.constructor.name||"Object"}function Wo(e){try{return $o(e),!1}catch(t){return!0}}function $o(e){return""+e}function nt(e,t){if(Wo(e))return console.error("The provided `%s` attribute is an unsupported type %s. This value must be coerced to a string before using it here.",t,ko(e)),$o(e)}function Xn(e,t){if(Wo(e))return console.error("The provided `%s` CSS property is an unsupported type %s. This value must be coerced to a string before using it here.",t,ko(e)),$o(e)}function en(e){if(Wo(e))return console.error("Form field values (value, checked, defaultValue, or defaultChecked props) must be strings, not %s. This value must be coerced to a string before using it here.",ko(e)),$o(e)}function yr(e){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u")return!1;var t=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(t.isDisabled)return!0;if(!t.supportsFiber)return console.error("The installed version of React DevTools is too old and will not work with the current version of React. Please update React DevTools. https://react.dev/link/react-devtools"),!0;try{c0=t.inject(e),Ia=t}catch(a){console.error("React instrumentation encountered an error: %o.",a)}return t.checkDCE?!0:!1}function $t(e){if(typeof ZF==="function"&&kF(e),Ia&&typeof Ia.setStrictMode==="function")try{Ia.setStrictMode(c0,e)}catch(t){xo||(xo=!0,console.error("React instrumentation encountered an error: %o",t))}}function Qi(e){return e>>>=0,e===0?32:31-(WF(e)/eT|0)|0}function ja(e){var t=e&42;if(t!==0)return t;switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return e&-e;case 262144:case 524288:case 1048576:case 2097152:return e&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return e&62914560;case 67108864:return 67108864;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 0;default:return console.error("Should have found matching lanes. This is a bug in React."),e}}function _(e,t,a){var l=e.pendingLanes;if(l===0)return 0;var n=0,r=e.suspendedLanes,d=e.pingedLanes;e=e.warmLanes;var s=l&134217727;return s!==0?(l=s&~r,l!==0?n=ja(l):(d&=s,d!==0?n=ja(d):a||(a=s&~e,a!==0&&(n=ja(a))))):(s=l&~r,s!==0?n=ja(s):d!==0?n=ja(d):a||(a=l&~e,a!==0&&(n=ja(a)))),n===0?0:t!==0&&t!==n&&(t&r)===0&&(r=n&-n,a=t&-t,r>=a||r===32&&(a&4194048)!==0)?t:n}function Be(e,t){return(e.pendingLanes&~(e.suspendedLanes&~e.pingedLanes)&t)===0}function _e(e,t){(t&8)!==0&&(t|=t&32);var a=e.entangledLanes;if(a!==0)for(e=e.entanglements,a&=t;0<a;){var l=31-qa(a),n=1<<l;t|=e[l],a&=~n}return t}function jt(e,t){switch(e){case 1:case 2:case 4:case 8:case 64:return t+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5000;case 4194304:case 8388608:case 16777216:case 33554432:return-1;case 67108864:case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return console.error("Should have found matching lanes. This is a bug in React."),-1}}function gt(){var e=Eu;return Eu<<=1,(Eu&62914560)===0&&(Eu=4194304),e}function f(e){for(var t=[],a=0;31>a;a++)t.push(e);return t}function Q(e,t){e.pendingLanes|=t,t!==268435456&&(e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0)}function K(e,t,a,l,n,r){var d=e.pendingLanes;e.pendingLanes=a,e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0,e.expiredLanes&=a,e.entangledLanes&=a,e.errorRecoveryDisabledLanes&=a,e.shellSuspendCounter=0;var{entanglements:s,expirationTimes:p,hiddenUpdates:b}=e;for(a=d&~a;0<a;){var P=31-qa(a),F=1<<P;s[P]=0,p[P]=-1;var C=b[P];if(C!==null)for(b[P]=null,P=0;P<C.length;P++){var x=C[P];x!==null&&(x.lane&=-536870913)}a&=~F}l!==0&&j(e,l,0),r!==0&&n===0&&e.tag!==0&&(e.suspendedLanes|=r&~(d&~t))}function j(e,t,a){e.pendingLanes|=t,e.suspendedLanes&=~t;var l=31-qa(t);e.entangledLanes|=t,e.entanglements[l]=e.entanglements[l]|1073741824|a&261930}function oe(e,t){var a=e.entangledLanes|=t;for(e=e.entanglements;a;){var l=31-qa(a),n=1<<l;n&t|e[l]&t&&(e[l]|=t),a&=~n}}function at(e,t){var a=t&-t;return a=(a&42)!==0?1:De(a),(a&(e.suspendedLanes|t))!==0?0:a}function De(e){switch(e){case 2:e=1;break;case 8:e=4;break;case 32:e=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:e=128;break;case 268435456:e=134217728;break;default:e=0}return e}function xe(e,t,a){if(Qo)for(e=e.pendingUpdatersLaneMap;0<a;){var l=31-qa(a),n=1<<l;e[l].add(t),a&=~n}}function et(e,t){if(Qo)for(var a=e.pendingUpdatersLaneMap,l=e.memoizedUpdaters;0<t;){var n=31-qa(t);e=1<<n,n=a[n],0<n.size&&(n.forEach(function(r){var d=r.alternate;d!==null&&l.has(d)||l.add(r)}),n.clear()),t&=~e}}function Tl(e){return e&=-e,Na!==0&&Na<e?Wl!==0&&Wl<e?(e&134217727)!==0?Jo:mu:Wl:Na}function Do(){var e=it.p;if(e!==0)return e;return e=window.event,e===void 0?Jo:q2(e.type)}function oc(e,t){var a=it.p;try{return it.p=e,t()}finally{it.p=a}}function Ji(e){delete e[ba],delete e[va],delete e[tT],delete e[aT]}function Sr(e){var t;if(t=e[ba])return t;for(var a=e.parentNode;a;){if(t=a[tr]||a[ba]){if(a=t.alternate,t.child!==null||a!==null&&a.child!==null)for(e=H2(e);e!==null;){if(a=e[ba])return a;e=H2(e)}return t}e=a,a=e.parentNode}return null}function po(e){if(e=e[ba]||e[tr]){var t=e.tag;if(t===5||t===6||t===13||t===31||t===26||t===27||t===3)return e}return null}function sd(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e.stateNode;throw Error("getNodeFromInstance: Invalid argument.")}function gi(e){var t=e[tP];return t||(t=e[tP]={hoistableStyles:new Map,hoistableScripts:new Map}),t}function ia(e){e[jd]=!0}function Af(e){e[Cu]=void 0}function xr(e,t){Mi(e,t),Mi(e+"Capture",t)}function Mi(e,t){_r[e]&&console.error("EventRegistry: More than one plugin attempted to publish the same registration name, `%s`.",e),_r[e]=t;var a=e.toLowerCase();nh[a]=e,e==="onDoubleClick"&&(nh.ondblclick=e);for(e=0;e<t.length;e++)aP.add(t[e])}function Xi(e,t){lT[t.type]||t.onChange||t.onInput||t.readOnly||t.disabled||t.value==null||(e==="select"?console.error("You provided a `value` prop to a form field without an `onChange` handler. This will render a read-only field. If the field should be mutable use `defaultValue`. Otherwise, set `onChange`."):console.error("You provided a `value` prop to a form field without an `onChange` handler. This will render a read-only field. If the field should be mutable use `defaultValue`. Otherwise, set either `onChange` or `readOnly`.")),t.onChange||t.readOnly||t.disabled||t.checked==null||console.error("You provided a `checked` prop to a form field without an `onChange` handler. This will render a read-only field. If the field should be mutable use `defaultChecked`. Otherwise, set either `onChange` or `readOnly`.")}function HD(e){if(Ql.call(oP,e))return!0;if(Ql.call(lP,e))return!1;if(oT.test(e))return oP[e]=!0;return lP[e]=!0,console.error("Invalid attribute name: `%s`",e),!1}function Hf(){var e=lt;return lt=!1,e}function Pf(e,t,a){if(HD(t)){if(!e.hasAttribute(t)){switch(typeof a){case"symbol":case"object":return a;case"function":return a;case"boolean":if(a===!1)return a}return a===void 0?void 0:null}if(e=t.toLowerCase()==="nonce"?e.nonce:e.getAttribute(t),e===""&&a===!0)return!0;return nt(a,t),e===""+a?a:e}}function nc(e,t,a){if(HD(t))if(a===null)e.removeAttribute(t);else{switch(typeof a){case"undefined":case"function":case"symbol":e.removeAttribute(t);return;case"boolean":var l=t.toLowerCase().slice(0,5);if(l!=="data-"&&l!=="aria-"){e.removeAttribute(t);return}}nt(a,t),e.setAttribute(t,a)}}function rc(e,t,a){if(a===null)e.removeAttribute(t);else{switch(typeof a){case"undefined":case"function":case"symbol":case"boolean":e.removeAttribute(t);return}nt(a,t),e.setAttribute(t,a)}}function tn(e,t,a,l){if(l===null)e.removeAttribute(a);else{switch(typeof l){case"undefined":case"function":case"symbol":case"boolean":e.removeAttribute(a);return}nt(l,a),e.setAttributeNS(t,a,l)}}function cl(e){switch(typeof e){case"bigint":case"boolean":case"number":case"string":case"undefined":return e;case"object":return en(e),e;default:return""}}function Lf(e){var t=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(t==="checkbox"||t==="radio")}function TC(e,t,a){var l=Object.getOwnPropertyDescriptor(e.constructor.prototype,t);if(!e.hasOwnProperty(t)&&typeof l<"u"&&typeof l.get==="function"&&typeof l.set==="function"){var{get:n,set:r}=l;return Object.defineProperty(e,t,{configurable:!0,get:function(){return n.call(this)},set:function(d){en(d),a=""+d,r.call(this,d)}}),Object.defineProperty(e,t,{enumerable:l.enumerable}),{getValue:function(){return a},setValue:function(d){en(d),a=""+d},stopTracking:function(){e._valueTracker=null,delete e[t]}}}}function PD(e){if(!e._valueTracker){var t=Lf(e)?"checked":"value";e._valueTracker=TC(e,t,""+e[t])}}function If(e){if(!e)return!1;var t=e._valueTracker;if(!t)return!0;var a=t.getValue(),l="";return e&&(l=Lf(e)?e.checked?"true":"false":e.value),e=l,e!==a?(t.setValue(e),!0):!1}function Rl(e){return e.replace(nT,function(t){return"\\"+t.charCodeAt(0).toString(16)+" "})}function Ef(e,t){t.checked===void 0||t.defaultChecked===void 0||rP||(console.error("%s contains an input of type %s with both checked and defaultChecked props. Input elements must be either controlled or uncontrolled (specify either the checked prop, or the defaultChecked prop, but not both). Decide between using a controlled or uncontrolled input element and remove one of these props. More info: https://react.dev/link/controlled-components",gn()||"A component",t.type),rP=!0),t.value===void 0||t.defaultValue===void 0||nP||(console.error("%s contains an input of type %s with both value and defaultValue props. Input elements must be either controlled or uncontrolled (specify either the value prop, or the defaultValue prop, but not both). Decide between using a controlled or uncontrolled input element and remove one of these props. More info: https://react.dev/link/controlled-components",gn()||"A component",t.type),nP=!0)}function LD(e,t,a,l,n,r,d,s){if(e.name="",d!=null&&typeof d!=="function"&&typeof d!=="symbol"&&typeof d!=="boolean"?(nt(d,"type"),e.type=d):e.removeAttribute("type"),t!=null)if(d==="number"){if(t===0&&e.value===""||e.value!=t)e.value=""+cl(t)}else e.value!==""+cl(t)&&(e.value=""+cl(t));else d!=="submit"&&d!=="reset"||e.removeAttribute("value");t!=null?d==="number"&&e.value==t?ID(e,cl(e.value)):ID(e,cl(t)):a!=null?ID(e,cl(a)):l!=null&&e.removeAttribute("value"),n==null&&r!=null&&(e.defaultChecked=!!r),n!=null&&(e.checked=n&&typeof n!=="function"&&typeof n!=="symbol"),s!=null&&typeof s!=="function"&&typeof s!=="symbol"&&typeof s!=="boolean"?(nt(s,"name"),e.name=""+cl(s)):e.removeAttribute("name")}function mf(e,t,a,l,n,r,d,s){if(r!=null&&typeof r!=="function"&&typeof r!=="symbol"&&typeof r!=="boolean"&&(nt(r,"type"),e.type=r),t!=null||a!=null){if(!(r!=="submit"&&r!=="reset"||t!==void 0&&t!==null)){PD(e);return}a=a!=null?""+cl(a):"",t=t!=null?""+cl(t):a,s||t===e.value||(e.value=t),e.defaultValue=t}l=l!=null?l:n,l=typeof l!=="function"&&typeof l!=="symbol"&&!!l,e.checked=s?e.checked:!!l,e.defaultChecked=!!l,d!=null&&typeof d!=="function"&&typeof d!=="symbol"&&typeof d!=="boolean"&&(nt(d,"name"),e.name=d),PD(e)}function ID(e,t){e.defaultValue!==""+t&&(e.defaultValue=""+t)}function Cf(e,t){t.value==null&&(typeof t.children==="object"&&t.children!==null?_0.Children.forEach(t.children,function(a){a==null||typeof a==="string"||typeof a==="number"||typeof a==="bigint"||dP||(dP=!0,console.error("Cannot infer the option value of complex children. Pass a `value` prop or use a plain string as children to <option>."))}):t.dangerouslySetInnerHTML==null||sP||(sP=!0,console.error("Pass a `value` prop if you set dangerouslyInnerHTML so React knows which value should be selected."))),t.selected==null||iP||(console.error("Use the `defaultValue` or `value` props on <select> instead of setting `selected` on <option>."),iP=!0)}function Ff(){var e=gn();return e?`

Check the render method of \``+e+"`.":""}function qi(e,t,a,l){if(e=e.options,t){t={};for(var n=0;n<a.length;n++)t["$"+a[n]]=!0;for(a=0;a<e.length;a++)n=t.hasOwnProperty("$"+e[a].value),e[a].selected!==n&&(e[a].selected=n),n&&l&&(e[a].defaultSelected=!0)}else{a=""+cl(a),t=null;for(n=0;n<e.length;n++){if(e[n].value===a){e[n].selected=!0,l&&(e[n].defaultSelected=!0);return}t!==null||e[n].disabled||(t=e[n])}t!==null&&(t.selected=!0)}}function Tf(e,t){for(e=0;e<uP.length;e++){var a=uP[e];if(t[a]!=null){var l=ta(t[a]);t.multiple&&!l?console.error("The `%s` prop supplied to <select> must be an array if `multiple` is true.%s",a,Ff()):!t.multiple&&l&&console.error("The `%s` prop supplied to <select> must be a scalar value if `multiple` is false.%s",a,Ff())}}t.value===void 0||t.defaultValue===void 0||cP||(console.error("Select elements must be either controlled or uncontrolled (specify either the value prop, or the defaultValue prop, but not both). Decide between using a controlled or uncontrolled select element and remove one of these props. More info: https://react.dev/link/controlled-components"),cP=!0)}function Rf(e,t){t.value===void 0||t.defaultValue===void 0||$P||(console.error("%s contains a textarea with both value and defaultValue props. Textarea elements must be either controlled or uncontrolled (specify either the value prop, or the defaultValue prop, but not both). Decide between using a controlled or uncontrolled textarea and remove one of these props. More info: https://react.dev/link/controlled-components",gn()||"A component"),$P=!0),t.children!=null&&t.value==null&&console.error("Use the `defaultValue` or `value` props instead of setting children on <textarea>.")}function yf(e,t,a){if(t!=null&&(t=""+cl(t),t!==e.value&&(e.value=t),a==null)){e.defaultValue!==t&&(e.defaultValue=t);return}e.defaultValue=a!=null?""+cl(a):""}function Sf(e,t,a,l){if(t==null){if(l!=null){if(a!=null)throw Error("If you supply `defaultValue` on a <textarea>, do not pass children.");if(ta(l)){if(1<l.length)throw Error("<textarea> can only have at most one child.");l=l[0]}a=l}a==null&&(a=""),t=a}a=cl(t),e.defaultValue=a,l=e.textContent,l===a&&l!==""&&l!==null&&(e.value=l),PD(e)}function xf(e,t){return e.serverProps===void 0&&e.serverTail.length===0&&e.children.length===1&&3<e.distanceFromLeaf&&e.distanceFromLeaf>15-t?xf(e.children[0],t):e}function ul(e){return"  "+"  ".repeat(e)}function Ni(e){return"+ "+"  ".repeat(e)}function Qr(e){return"- "+"  ".repeat(e)}function Qf(e){switch(e.tag){case 26:case 27:case 5:return e.type;case 16:return"Lazy";case 31:return"Activity";case 13:return"Suspense";case 19:return"SuspenseList";case 0:case 15:return e=e.type,e.displayName||e.name||null;case 11:return e=e.type.render,e.displayName||e.name||null;case 1:return e=e.type,e.displayName||e.name||null;default:return null}}function cd(e,t){return DP.test(e)?(e=JSON.stringify(e),e.length>t-2?8>t?'{"..."}':"{"+e.slice(0,t-7)+'..."}':"{"+e+"}"):e.length>t?5>t?'{"..."}':e.slice(0,t-3)+"...":e}function ic(e,t,a){var l=120-2*a;if(t===null)return Ni(a)+cd(e,l)+`
`;if(typeof t==="string"){for(var n=0;n<t.length&&n<e.length&&t.charCodeAt(n)===e.charCodeAt(n);n++);return n>l-8&&10<n&&(e="..."+e.slice(n-8),t="..."+t.slice(n-8)),Ni(a)+cd(e,l)+`
`+Qr(a)+cd(t,l)+`
`}return ul(a)+cd(e,l)+`
`}function ED(e){return Object.prototype.toString.call(e).replace(/^\[object (.*)\]$/,function(t,a){return a})}function ud(e,t){switch(typeof e){case"string":return e=JSON.stringify(e),e.length>t?5>t?'"..."':e.slice(0,t-4)+'..."':e;case"object":if(e===null)return"null";if(ta(e))return"[...]";if(e.$$typeof===yo)return(t=$e(e.type))?"<"+t+">":"<...>";var a=ED(e);if(a==="Object"){a="",t-=2;for(var l in e)if(e.hasOwnProperty(l)){var n=JSON.stringify(l);if(n!=='"'+l+'"'&&(l=n),t-=l.length-2,n=ud(e[l],15>t?t:15),t-=n.length,0>t){a+=a===""?"...":", ...";break}a+=(a===""?"":",")+l+":"+n}return"{"+a+"}"}return a;case"function":return(t=e.displayName||e.name)?"function "+t:"function";default:return String(e)}}function vi(e,t){return typeof e!=="string"||DP.test(e)?"{"+ud(e,t-2)+"}":e.length>t-2?5>t?'"..."':'"'+e.slice(0,t-5)+'..."':'"'+e+'"'}function mD(e,t,a){var l=120-a.length-e.length,n=[],r;for(r in t)if(t.hasOwnProperty(r)&&r!=="children"){var d=vi(t[r],120-a.length-r.length-1);l-=r.length+d.length+2,n.push(r+"="+d)}return n.length===0?a+"<"+e+`>
`:0<l?a+"<"+e+" "+n.join(" ")+`>
`:a+"<"+e+`
`+a+"  "+n.join(`
`+a+"  ")+`
`+a+`>
`}function RC(e,t,a){var l="",n=ge({},t),r;for(r in e)if(e.hasOwnProperty(r)){delete n[r];var d=120-2*a-r.length-2,s=ud(e[r],d);t.hasOwnProperty(r)?(d=ud(t[r],d),l+=Ni(a)+r+": "+s+`
`,l+=Qr(a)+r+": "+d+`
`):l+=Ni(a)+r+": "+s+`
`}for(var p in n)n.hasOwnProperty(p)&&(e=ud(n[p],120-2*a-p.length-2),l+=Qr(a)+p+": "+e+`
`);return l}function yC(e,t,a,l){var n="",r=new Map;for(b in a)a.hasOwnProperty(b)&&r.set(b.toLowerCase(),b);if(r.size===1&&r.has("children"))n+=mD(e,t,ul(l));else{for(var d in t)if(t.hasOwnProperty(d)&&d!=="children"){var s=120-2*(l+1)-d.length-1,p=r.get(d.toLowerCase());if(p!==void 0){r.delete(d.toLowerCase());var b=t[d];p=a[p];var P=vi(b,s);s=vi(p,s),typeof b==="object"&&b!==null&&typeof p==="object"&&p!==null&&ED(b)==="Object"&&ED(p)==="Object"&&(2<Object.keys(b).length||2<Object.keys(p).length||-1<P.indexOf("...")||-1<s.indexOf("..."))?n+=ul(l+1)+d+`={{
`+RC(b,p,l+2)+ul(l+1)+`}}
`:(n+=Ni(l+1)+d+"="+P+`
`,n+=Qr(l+1)+d+"="+s+`
`)}else n+=ul(l+1)+d+"="+vi(t[d],s)+`
`}r.forEach(function(F){if(F!=="children"){var C=120-2*(l+1)-F.length-1;n+=Qr(l+1)+F+"="+vi(a[F],C)+`
`}}),n=n===""?ul(l)+"<"+e+`>
`:ul(l)+"<"+e+`
`+n+ul(l)+`>
`}if(e=a.children,t=t.children,typeof e==="string"||typeof e==="number"||typeof e==="bigint"){if(r="",typeof t==="string"||typeof t==="number"||typeof t==="bigint")r=""+t;n+=ic(r,""+e,l+1)}else if(typeof t==="string"||typeof t==="number"||typeof t==="bigint")n=e==null?n+ic(""+t,null,l+1):n+ic(""+t,void 0,l+1);return n}function Jf(e,t){var a=Qf(e);if(a===null){a="";for(e=e.child;e;)a+=Jf(e,t),e=e.sibling;return a}return ul(t)+"<"+a+`>
`}function CD(e,t){var a=xf(e,t);if(a!==e&&(e.children.length!==1||e.children[0]!==a))return ul(t)+`...
`+CD(a,t+1);a="";var l=e.fiber._debugInfo;if(l)for(var n=0;n<l.length;n++){var r=l[n].name;typeof r==="string"&&(a+=ul(t)+"<"+r+`>
`,t++)}if(l="",n=e.fiber.pendingProps,e.fiber.tag===6)l=ic(n,e.serverProps,t),t++;else if(r=Qf(e.fiber),r!==null)if(e.serverProps===void 0){l=t;var d=120-2*l-r.length-2,s="";for(b in n)if(n.hasOwnProperty(b)&&b!=="children"){var p=vi(n[b],15);if(d-=b.length+p.length+2,0>d){s+=" ...";break}s+=" "+b+"="+p}l=ul(l)+"<"+r+s+`>
`,t++}else e.serverProps===null?(l=mD(r,n,Ni(t)),t++):typeof e.serverProps==="string"?console.error("Should not have matched a non HostText fiber to a Text node. This is a bug in React."):(l=yC(r,n,e.serverProps,t),t++);var b="";n=e.fiber.child;for(r=0;n&&r<e.children.length;)d=e.children[r],d.fiber===n?(b+=CD(d,t),r++):b+=Jf(n,t),n=n.sibling;n&&0<e.children.length&&(b+=ul(t)+`...
`),n=e.serverTail,e.serverProps===null&&t--;for(e=0;e<n.length;e++)r=n[e],b=typeof r==="string"?b+(Qr(t)+cd(r,120-2*t)+`
`):b+mD(r.type,r.props,Qr(t));return a+l+b}function FD(e){try{return`

`+CD(e,0)}catch(t){return""}}function gf(e,t,a){for(var l=t,n=null,r=0;l;)l===e&&(r=0),n={fiber:l,children:n!==null?[n]:[],serverProps:l===t?a:l===e?null:void 0,serverTail:[],distanceFromLeaf:r},r++,l=l.return;return n!==null?FD(n).replaceAll(/^[+-]/gm,">"):""}function Mf(e,t){var a=ge({},e||hP),l={tag:t};if(pP.indexOf(t)!==-1&&(a.aTagInScope=null,a.buttonTagInScope=null,a.nobrTagInScope=null),iT.indexOf(t)!==-1&&(a.pTagInButtonScope=null),rT.indexOf(t)!==-1&&t!=="address"&&t!=="div"&&t!=="p"&&(a.listItemTagAutoclosing=null,a.dlItemTagAutoclosing=null),a.current=l,t==="form"&&(a.formTag=l),t==="a"&&(a.aTagInScope=l),t==="button"&&(a.buttonTagInScope=l),t==="nobr"&&(a.nobrTagInScope=l),t==="p"&&(a.pTagInButtonScope=l),t==="li"&&(a.listItemTagAutoclosing=l),t==="dd"||t==="dt")a.dlItemTagAutoclosing=l;return t==="#document"||t==="html"?a.containerTagInScope=null:a.containerTagInScope||(a.containerTagInScope=l),e!==null||t!=="#document"&&t!=="html"&&t!=="body"?a.implicitRootScope===!0&&(a.implicitRootScope=!1):a.implicitRootScope=!0,a}function Xf(e,t,a){switch(t){case"tr":return e==="th"||e==="td"||e==="style"||e==="script"||e==="template";case"tbody":case"thead":case"tfoot":return e==="tr"||e==="style"||e==="script"||e==="template";case"colgroup":return e==="col"||e==="template";case"table":return e==="caption"||e==="colgroup"||e==="tbody"||e==="tfoot"||e==="thead"||e==="style"||e==="script"||e==="template";case"head":return e==="base"||e==="basefont"||e==="bgsound"||e==="link"||e==="meta"||e==="title"||e==="noscript"||e==="noframes"||e==="style"||e==="script"||e==="template";case"html":if(a)break;return e==="head"||e==="body"||e==="frameset";case"frameset":return e==="frame";case"#document":if(!a)return e==="html"}switch(e){case"h1":case"h2":case"h3":case"h4":case"h5":case"h6":return t!=="h1"&&t!=="h2"&&t!=="h3"&&t!=="h4"&&t!=="h5"&&t!=="h6";case"rp":case"rt":return dT.indexOf(t)===-1;case"caption":case"col":case"colgroup":case"input":return t!=="select";case"frameset":case"frame":case"tbody":case"td":case"tfoot":case"th":case"thead":case"tr":return t==null;case"head":return a||t===null;case"html":return a&&t==="#document"||t===null;case"body":return a&&(t==="#document"||t==="html")||t===null}return!0}function SC(e,t){switch(e){case"address":case"article":case"aside":case"blockquote":case"center":case"details":case"dialog":case"dir":case"div":case"dl":case"fieldset":case"figcaption":case"figure":case"footer":case"header":case"hgroup":case"main":case"menu":case"nav":case"ol":case"p":case"section":case"summary":case"ul":case"pre":case"listing":case"table":case"hr":case"xmp":case"h1":case"h2":case"h3":case"h4":case"h5":case"h6":return t.pTagInButtonScope;case"form":return t.formTag||t.pTagInButtonScope;case"li":return t.listItemTagAutoclosing;case"dd":case"dt":return t.dlItemTagAutoclosing;case"button":return t.buttonTagInScope;case"a":return t.aTagInScope;case"nobr":return t.nobrTagInScope}return null}function qf(e,t){for(;e;){switch(e.tag){case 5:case 26:case 27:if(e.type===t)return e}e=e.return}return null}function TD(e,t){t=t||hP;var a=t.current;if(t=(a=Xf(e,a&&a.tag,t.implicitRootScope)?null:a)?null:SC(e,t),t=a||t,!t)return!0;var l=t.tag;if(t=String(!!a)+"|"+e+"|"+l,Fu[t])return!1;Fu[t]=!0;var n=(t=Al)?qf(t.return,l):null,r=t!==null&&n!==null?gf(n,t,null):"",d="<"+e+">";return a?(a="",l==="table"&&e==="tr"&&(a+=" Add a <tbody>, <thead> or <tfoot> to your code to match the DOM tree generated by the browser."),console.error(`In HTML, %s cannot be a child of <%s>.%s
This will cause a hydration error.%s`,d,l,a,r)):console.error(`In HTML, %s cannot be a descendant of <%s>.
This will cause a hydration error.%s`,d,l,r),t&&(e=t.return,n===null||e===null||n===e&&e._debugOwner===t._debugOwner||te(n,function(){console.error(`<%s> cannot contain a nested %s.
See this log for the ancestor stack trace.`,l,d)})),!1}function dc(e,t,a){if(a||Xf("#text",t,!1))return!0;if(a="#text|"+t,Fu[a])return!1;Fu[a]=!0;var l=(a=Al)?qf(a,t):null;return a=a!==null&&l!==null?gf(l,a,a.tag!==6?{children:null}:null):"",/\S/.test(e)?console.error(`In HTML, text nodes cannot be a child of <%s>.
This will cause a hydration error.%s`,t,a):console.error(`In HTML, whitespace text nodes cannot be a child of <%s>. Make sure you don't have any extra whitespace between tags on each line of your source code.
This will cause a hydration error.%s`,t,a),!1}function $d(e,t){if(t){var a=e.firstChild;if(a&&a===e.lastChild&&a.nodeType===3){a.nodeValue=t;return}}e.textContent=t}function xC(e){return e.replace(uT,function(t,a){return a.toUpperCase()})}function Nf(e,t,a){var l=t.indexOf("--")===0;l||(-1<t.indexOf("-")?u0.hasOwnProperty(t)&&u0[t]||(u0[t]=!0,console.error("Unsupported style property %s. Did you mean %s?",t,xC(t.replace(cT,"ms-")))):sT.test(t)?u0.hasOwnProperty(t)&&u0[t]||(u0[t]=!0,console.error("Unsupported vendor-prefixed style property %s. Did you mean %s?",t,t.charAt(0).toUpperCase()+t.slice(1))):!BP.test(a)||ih.hasOwnProperty(a)&&ih[a]||(ih[a]=!0,console.error(`Style property values shouldn't contain a semicolon. Try "%s: %s" instead.`,t,a.replace(BP,""))),typeof a==="number"&&(isNaN(a)?AP||(AP=!0,console.error("`NaN` is an invalid value for the `%s` css style property.",t)):isFinite(a)||HP||(HP=!0,console.error("`Infinity` is an invalid value for the `%s` css style property.",t)))),a==null||typeof a==="boolean"||a===""?l?e.setProperty(t,""):t==="float"?e.cssFloat="":e[t]="":l?e.setProperty(t,a):typeof a!=="number"||a===0||PP.has(t)?t==="float"?e.cssFloat=a:(Xn(a,t),e[t]=(""+a).trim()):e[t]=a+"px"}function vf(e,t,a){if(t!=null&&typeof t!=="object")throw Error("The `style` prop expects a mapping from style properties to values, not a string. For example, style={{marginRight: spacing + 'em'}} when using JSX.");if(t&&Object.freeze(t),e=e.style,a!=null){if(t){var l={};if(a){for(var n in a)if(a.hasOwnProperty(n)&&!t.hasOwnProperty(n))for(var r=rh[n]||[n],d=0;d<r.length;d++)l[r[d]]=n}for(var s in t)if(t.hasOwnProperty(s)&&(!a||a[s]!==t[s]))for(n=rh[s]||[s],r=0;r<n.length;r++)l[n[r]]=s;s={};for(var p in t)for(n=rh[p]||[p],r=0;r<n.length;r++)s[n[r]]=p;p={};for(var b in l)if(n=l[b],(r=s[b])&&n!==r&&(d=n+","+r,!p[d])){p[d]=!0,d=console;var P=t[n];d.error.call(d,"%s a style property during rerender (%s) when a conflicting property is set (%s) can lead to styling bugs. To avoid this, don't mix shorthand and non-shorthand properties for the same value; instead, replace the shorthand with separate values.",P==null||typeof P==="boolean"||P===""?"Removing":"Updating",n,r)}}for(var F in a)!a.hasOwnProperty(F)||t!=null&&t.hasOwnProperty(F)||(F.indexOf("--")===0?e.setProperty(F,""):F==="float"?e.cssFloat="":e[F]="",lt=!0);for(var C in t)b=t[C],t.hasOwnProperty(C)&&a[C]!==b&&(Nf(e,C,b),lt=!0)}else for(l in t)t.hasOwnProperty(l)&&Nf(e,l,t[l])}function Dd(e){if(e.indexOf("-")===-1)return!1;switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}function Yf(e){return $T.get(e)||e}function QC(e,t){if(Ql.call(D0,t)&&D0[t])return!0;if(pT.test(t)){if(e="aria-"+t.slice(4).toLowerCase(),e=LP.hasOwnProperty(e)?e:null,e==null)return console.error("Invalid ARIA attribute `%s`. ARIA attributes follow the pattern aria-* and must be lowercase.",t),D0[t]=!0;if(t!==e)return console.error("Invalid ARIA attribute `%s`. Did you mean `%s`?",t,e),D0[t]=!0}if(DT.test(t)){if(e=t.toLowerCase(),e=LP.hasOwnProperty(e)?e:null,e==null)return D0[t]=!0,!1;t!==e&&(console.error("Unknown ARIA attribute `%s`. Did you mean `%s`?",t,e),D0[t]=!0)}return!0}function JC(e,t){var a=[],l;for(l in t)QC(e,l)||a.push(l);t=a.map(function(n){return"`"+n+"`"}).join(", "),a.length===1?console.error("Invalid aria prop %s on <%s> tag. For details, see https://react.dev/link/invalid-aria-props",t,e):1<a.length&&console.error("Invalid aria props %s on <%s> tag. For details, see https://react.dev/link/invalid-aria-props",t,e)}function gC(e,t,a,l){if(Ql.call(Ya,t)&&Ya[t])return!0;var n=t.toLowerCase();if(n==="onfocusin"||n==="onfocusout")return console.error("React uses onFocus and onBlur instead of onFocusIn and onFocusOut. All React events are normalized to bubble, so onFocusIn and onFocusOut are not needed/supported by React."),Ya[t]=!0;if(typeof a==="function"&&(e==="form"&&t==="action"||e==="input"&&t==="formAction"||e==="button"&&t==="formAction"))return!0;if(l!=null){if(e=l.possibleRegistrationNames,l.registrationNameDependencies.hasOwnProperty(t))return!0;if(l=e.hasOwnProperty(n)?e[n]:null,l!=null)return console.error("Invalid event handler property `%s`. Did you mean `%s`?",t,l),Ya[t]=!0;if(EP.test(t))return console.error("Unknown event handler property `%s`. It will be ignored.",t),Ya[t]=!0}else if(EP.test(t))return hT.test(t)&&console.error("Invalid event handler property `%s`. React events use the camelCase naming convention, for example `onClick`.",t),Ya[t]=!0;if(bT.test(t)||fT.test(t))return!0;if(n==="innerhtml")return console.error("Directly setting property `innerHTML` is not permitted. For more information, lookup documentation on `dangerouslySetInnerHTML`."),Ya[t]=!0;if(n==="aria")return console.error("The `aria` attribute is reserved for future use in React. Pass individual `aria-` attributes instead."),Ya[t]=!0;if(n==="is"&&a!==null&&a!==void 0&&typeof a!=="string")return console.error("Received a `%s` for a string attribute `is`. If this is expected, cast the value to a string.",typeof a),Ya[t]=!0;if(typeof a==="number"&&isNaN(a))return console.error("Received NaN for the `%s` attribute. If this is expected, cast the value to a string.",t),Ya[t]=!0;if(Ru.hasOwnProperty(n)){if(n=Ru[n],n!==t)return console.error("Invalid DOM property `%s`. Did you mean `%s`?",t,n),Ya[t]=!0}else if(t!==n)return console.error("React does not recognize the `%s` prop on a DOM element. If you intentionally want it to appear in the DOM as a custom attribute, spell it as lowercase `%s` instead. If you accidentally passed it from a parent component, remove it from the DOM element.",t,n),Ya[t]=!0;switch(t){case"dangerouslySetInnerHTML":case"children":case"style":case"suppressContentEditableWarning":case"suppressHydrationWarning":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":return!0;case"innerText":case"textContent":return!0}switch(typeof a){case"boolean":switch(t){case"autoFocus":case"checked":case"multiple":case"muted":case"selected":case"contentEditable":case"spellCheck":case"draggable":case"value":case"autoReverse":case"externalResourcesRequired":case"focusable":case"preserveAlpha":case"allowFullScreen":case"async":case"autoPlay":case"controls":case"credentialless":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":case"capture":case"download":case"inert":return!0;default:if(n=t.toLowerCase().slice(0,5),n==="data-"||n==="aria-")return!0;return a?console.error('Received `%s` for a non-boolean attribute `%s`.\n\nIf you want to write it to the DOM, pass a string instead: %s="%s" or %s={value.toString()}.',a,t,t,a,t):console.error('Received `%s` for a non-boolean attribute `%s`.\n\nIf you want to write it to the DOM, pass a string instead: %s="%s" or %s={value.toString()}.\n\nIf you used to conditionally omit it with %s={condition && value}, pass %s={condition ? value : undefined} instead.',a,t,t,a,t,t,t),Ya[t]=!0}case"function":case"symbol":return Ya[t]=!0,!1;case"string":if(a==="false"||a==="true"){switch(t){case"checked":case"selected":case"multiple":case"muted":case"allowFullScreen":case"async":case"autoPlay":case"controls":case"credentialless":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":case"inert":break;default:return!0}console.error("Received the string `%s` for the boolean attribute `%s`. %s Did you mean %s={%s}?",a,t,a==="false"?"The browser will interpret it as a truthy value.":'Although this works, it will not work as expected if you pass the string "false".',t,a),Ya[t]=!0}}return!0}function MC(e,t,a){var l=[],n;for(n in t)gC(e,n,t[n],a)||l.push(n);t=l.map(function(r){return"`"+r+"`"}).join(", "),l.length===1?console.error("Invalid value for prop %s on <%s> tag. Either remove it from the element, or pass a string or number value to keep it in the DOM. For details, see https://react.dev/link/attribute-behavior ",t,e):1<l.length&&console.error("Invalid values for props %s on <%s> tag. Either remove them from the element, or pass a string or number value to keep them in the DOM. For details, see https://react.dev/link/attribute-behavior ",t,e)}function pd(e){return BT.test(""+e)?"javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')":e}function ho(){}function RD(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}function Gf(e){var t=po(e);if(t&&(e=t.stateNode)){var a=e[va]||null;e:switch(e=t.stateNode,t.type){case"input":if(LD(e,a.value,a.defaultValue,a.defaultValue,a.checked,a.defaultChecked,a.type,a.name),t=a.name,a.type==="radio"&&t!=null){for(a=e;a.parentNode;)a=a.parentNode;nt(t,"name"),a=a.querySelectorAll('input[name="'+Rl(""+t)+'"][type="radio"]');for(t=0;t<a.length;t++){var l=a[t];if(l!==e&&l.form===e.form){var n=l[va]||null;if(!n)throw Error("ReactDOMInput: Mixing React and non-React radio inputs with the same `name` is not supported.");LD(l,n.value,n.defaultValue,n.defaultValue,n.checked,n.defaultChecked,n.type,n.name)}}for(t=0;t<a.length;t++)l=a[t],l.form===e.form&&If(l)}break e;case"textarea":yf(e,a.value,a.defaultValue);break e;case"select":t=a.value,t!=null&&qi(e,!!a.multiple,t,!1)}}}function wf(e,t,a){if(dh)return e(t,a);dh=!0;try{var l=e(t);return l}finally{if(dh=!1,p0!==null||h0!==null){if(Wi(),p0&&(t=p0,e=h0,h0=p0=null,Gf(t),e))for(t=0;t<e.length;t++)Gf(e[t])}}}function hd(e,t){var a=e.stateNode;if(a===null)return null;var l=a[va]||null;if(l===null)return null;a=l[t];e:switch(t){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(l=!l.disabled)||(e=e.type,l=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!l;break e;default:e=!1}if(e)return null;if(a&&typeof a!=="function")throw Error("Expected `"+t+"` listener to be a function, instead got a value of `"+typeof a+"` type.");return a}function Of(){if(yu)return yu;var e,t=ch,a=t.length,l,n="value"in ar?ar.value:ar.textContent,r=n.length;for(e=0;e<a&&t[e]===n[e];e++);var d=a-e;for(l=1;l<=d&&t[a-l]===n[r-l];l++);return yu=n.slice(e,1<l?1-l:void 0)}function sc(e){var t=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&t===13&&(e=13)):e=t,e===10&&(e=13),32<=e||e===13?e:0}function cc(){return!0}function Uf(){return!1}function Qa(e){function t(a,l,n,r,d){this._reactName=a,this._targetInst=n,this.type=l,this.nativeEvent=r,this.target=d,this.currentTarget=null;for(var s in e)e.hasOwnProperty(s)&&(a=e[s],this[s]=a?a(r):r[s]);return this.isDefaultPrevented=(r.defaultPrevented!=null?r.defaultPrevented:r.returnValue===!1)?cc:Uf,this.isPropagationStopped=Uf,this}return ge(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var a=this.nativeEvent;a&&(a.preventDefault?a.preventDefault():typeof a.returnValue!=="unknown"&&(a.returnValue=!1),this.isDefaultPrevented=cc)},stopPropagation:function(){var a=this.nativeEvent;a&&(a.stopPropagation?a.stopPropagation():typeof a.cancelBubble!=="unknown"&&(a.cancelBubble=!0),this.isPropagationStopped=cc)},persist:function(){},isPersistent:cc}),t}function XC(e){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(e):(e=ST[e])?!!t[e]:!1}function yD(){return XC}function zf(e,t){switch(e){case"keyup":return UT.indexOf(t.keyCode)!==-1;case"keydown":return t.keyCode!==TP;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function Kf(e){return e=e.detail,typeof e==="object"&&"data"in e?e.data:null}function qC(e,t){switch(e){case"compositionend":return Kf(t);case"keypress":if(t.which!==yP)return null;return xP=!0,SP;case"textInput":return e=t.data,e===SP&&xP?null:e;default:return null}}function NC(e,t){if(b0)return e==="compositionend"||!ph&&zf(e,t)?(e=Of(),yu=ch=ar=null,b0=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case"compositionend":return RP&&t.locale!=="ko"?null:t.data;default:return null}}function jf(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t==="input"?!!KT[e.type]:t==="textarea"?!0:!1}function vC(e){if(!go)return!1;e="on"+e;var t=e in document;return t||(t=document.createElement("div"),t.setAttribute(e,"return;"),t=typeof t[e]==="function"),t}function _f(e,t,a,l){p0?h0?h0.push(l):h0=[l]:p0=l,t=uu(t,"onChange"),0<t.length&&(a=new Su("onChange","change",null,a,l),e.push({event:a,listeners:t}))}function YC(e){YH(e,0)}function uc(e){var t=sd(e);if(If(t))return e}function Vf(e,t){if(e==="change")return t}function Zf(){es&&(es.detachEvent("onpropertychange",kf),ts=es=null)}function kf(e){if(e.propertyName==="value"&&uc(ts)){var t=[];_f(t,ts,e,RD(e)),wf(YC,t)}}function GC(e,t,a){e==="focusin"?(Zf(),es=t,ts=a,es.attachEvent("onpropertychange",kf)):e==="focusout"&&Zf()}function wC(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return uc(ts)}function OC(e,t){if(e==="click")return uc(t)}function UC(e,t){if(e==="input"||e==="change")return uc(t)}function zC(e,t){return e===t&&(e!==0||1/e===1/t)||e!==e&&t!==t}function bd(e,t){if(Ga(e,t))return!0;if(typeof e!=="object"||e===null||typeof t!=="object"||t===null)return!1;var a=Object.keys(e),l=Object.keys(t);if(a.length!==l.length)return!1;for(l=0;l<a.length;l++){var n=a[l];if(!Ql.call(t,n)||!Ga(e[n],t[n]))return!1}return!0}function SD(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch(t){return e.body}}function Wf(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function eB(e,t){var a=Wf(e);e=0;for(var l;a;){if(a.nodeType===3){if(l=e+a.textContent.length,e<=t&&l>=t)return{node:a,offset:t-e};e=l}e:{for(;a;){if(a.nextSibling){a=a.nextSibling;break e}a=a.parentNode}a=void 0}a=Wf(a)}}function tB(e,t){return e&&t?e===t?!0:e&&e.nodeType===3?!1:t&&t.nodeType===3?tB(e,t.parentNode):("contains"in e)?e.contains(t):e.compareDocumentPosition?!!(e.compareDocumentPosition(t)&16):!1:!1}function aB(e){e=e!=null&&e.ownerDocument!=null&&e.ownerDocument.defaultView!=null?e.ownerDocument.defaultView:window;for(var t=SD(e.document);t instanceof e.HTMLIFrameElement;){try{var a=typeof t.contentWindow.location.href==="string"}catch(l){a=!1}if(a)e=t.contentWindow;else break;t=SD(e.document)}return t}function xD(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t&&(t==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||t==="textarea"||e.contentEditable==="true")}function lB(e,t,a){var l=a.window===a?a.document:a.nodeType===9?a:a.ownerDocument;bh||f0==null||f0!==SD(l)||(l=f0,("selectionStart"in l)&&xD(l)?l={start:l.selectionStart,end:l.selectionEnd}:(l=(l.ownerDocument&&l.ownerDocument.defaultView||window).getSelection(),l={anchorNode:l.anchorNode,anchorOffset:l.anchorOffset,focusNode:l.focusNode,focusOffset:l.focusOffset}),as&&bd(as,l)||(as=l,l=uu(hh,"onSelect"),0<l.length&&(t=new Su("onSelect","select",null,t,a),e.push({event:t,listeners:l}),t.target=f0)))}function Jr(e,t){var a={};return a[e.toLowerCase()]=t.toLowerCase(),a["Webkit"+e]="webkit"+t,a["Moz"+e]="moz"+t,a}function gr(e){if(fh[e])return fh[e];if(!B0[e])return e;var t=B0[e],a;for(a in t)if(t.hasOwnProperty(a)&&a in JP)return fh[e]=t[a];return e}function Kl(e,t){NP.set(e,t),xr(t,[e])}function an(e,t){if(e.name!=null&&e.name!=="auto")return e.name;if(t.autoName!==null)return t.autoName;e=ro.identifierPrefix;var a=kT++;return e="_"+e+"t_"+a.toString(32)+"_",t.autoName=e}function oB(e){if(e==null||typeof e==="string")return e;var t=null,a=N0;if(a!==null)for(var l=0;l<a.length;l++){var n=e[a[l]];if(n!=null){if(n==="none")return"none";t=t==null?n:t+(" "+n)}}return t==null?e.default:t}function ln(e,t){return e=oB(e),t=oB(t),t==null?e==="auto"?null:e:t==="auto"?null:t}function KC(e){for(var t=Qu,a=0;a<e.length&&a<Jl;a++){var l=e[a];if(typeof l==="object"&&l!==null)if(ta(l)&&l.length===2&&typeof l[0]==="string"){if(t!==Qu&&t!==Lh)return Hh;t=Lh}else return Hh;else{if(typeof l==="function"||typeof l==="string"&&50<l.length||t!==Qu&&t!==Ph||typeof l==="bigint")return Hh;t=Ph}}return t}function QD(e,t,a,l){if(!ArrayBuffer.isView(e)){var n=0,r;for(r in e)if(Ql.call(e,r)&&r[0]!=="_"&&(n++,jl(r,e[r],t,a,l),n>=Jl)){t.push([l+"  ".repeat(a)+"Only "+Jl+" properties are shown. React will not log more properties of this object.",""]);break}}}function $c(e){return"$$typeof"in e&&Ql.call(e,"$$typeof")?e.$$typeof:void 0}function jl(e,t,a,l,n){switch(typeof t){case"object":if(t===null){t="null";break}else{if($c(t)===yo){var r=$e(t.type)||"…",d=t.key;t=t.props;var s=Object.keys(t),p=s.length;if(d==null&&p===0){t="<"+r+" />";break}if(3>l||p===1&&s[0]==="children"&&d==null){t="<"+r+" … />";break}a.push([n+"  ".repeat(l)+e,"<"+r]),d!==null&&jl("key",d,a,l+1,n),e=!1,d=0;for(var b in t)if(d++,b==="children"?t.children!=null&&(!ta(t.children)||0<t.children.length)&&(e=!0):Ql.call(t,b)&&b[0]!=="_"&&jl(b,t[b],a,l+1,n),d>=Jl)break;a.push(["",e?">…</"+r+">":"/>"]);return}if(r=Object.prototype.toString.call(t),r=r.slice(8,r.length-1),ArrayBuffer.isView(t)){t=t.length,t=typeof t==="number"?r+"("+t+")":r;break}if(r==="Array"){if(b=t.length>Jl,d=KC(t),d===Ph||d===Qu){t=JSON.stringify(b?t.slice(0,Jl).concat("…"):t);break}else if(d===Lh){a.push([n+"  ".repeat(l)+e,""]);for(e=0;e<t.length&&e<Jl;e++)r=t[e],jl(r[0],r[1],a,l+1,n);b&&jl(Jl.toString(),"…",a,l+1,n);return}}if(r==="Promise"){if(t.status==="fulfilled"){if(r=a.length,jl(e,t.value,a,l,n),a.length>r){a=a[r],a[1]="Promise<"+(a[1]||"Object")+">";return}}else if(t.status==="rejected"&&(r=a.length,jl(e,t.reason,a,l,n),a.length>r)){a=a[r],a[1]="Rejected Promise<"+a[1]+">";return}a.push(["  ".repeat(l)+e,"Promise"]);return}r==="Object"&&(b=Object.getPrototypeOf(t))&&typeof b.constructor==="function"&&(r=b.constructor.name),a.push([n+"  ".repeat(l)+e,r==="Object"?3>l?"":"…":r]),3>l&&QD(t,a,l+1,n);return}case"function":t=t.name,t=t===""||typeof t!=="string"?"() => {}":t+"() {}";break;case"string":t=t===tR?"…":JSON.stringify(1024<=t.length?t.slice(0,1023)+"…":t);break;case"undefined":t="undefined";break;case"boolean":t=t?"true":"false";break;default:t=String(t)}a.push([n+"  ".repeat(l)+e,t])}function nB(e,t,a,l){var n=!0,r=0;for(s in e){if(r>Jl){a.push(["Previous object has more than "+Jl+" properties. React will not attempt to diff objects with too many properties.",""]),n=!1;break}s in t||(a.push([Ju+"  ".repeat(l)+s,"…"]),n=!1),r++}r=0;for(var d in t){if(r>Jl){a.push(["Next object has more than "+Jl+" properties. React will not attempt to diff objects with too many properties.",""]),n=!1;break}if(d in e){var s=e[d],p=t[d];if(s!==p){if(l===0&&d==="children"){n="  ".repeat(l)+d,a.push([Ju+n,"…"],[gu+n,"…"]),n=!1;continue}if(!(3<=l)){if(typeof s==="object"&&typeof p==="object"&&s!==null&&p!==null&&$c(s)===$c(p))if($c(p)===yo){if(s.type===p.type&&s.key===p.key){s=$e(p.type)||"…",n="  ".repeat(l)+d,s="<"+s+" … />",a.push([Ju+n,s],[gu+n,s]),n=!1;continue}}else{var b=Object.prototype.toString.call(s),P=Object.prototype.toString.call(p);if(b===P&&(P==="[object Object]"||P==="[object Array]")){b=[GP+"  ".repeat(l)+d,P==="[object Array]"?"Array":""],a.push(b),P=a.length,nB(s,p,a,l+1)?P===a.length&&(b[1]="Referentially unequal but deeply equal objects. Consider memoization."):n=!1;continue}}else if(typeof s==="function"&&typeof p==="function"&&s.name===p.name&&s.length===p.length&&(b=Function.prototype.toString.call(s),P=Function.prototype.toString.call(p),b===P)){s=p.name===""?"() => {}":p.name+"() {}",a.push([GP+"  ".repeat(l)+d,s+" Referentially unequal function closure. Consider memoization."]);continue}}jl(d,s,a,l,Ju),jl(d,p,a,l,gu),n=!1}}else a.push([gu+"  ".repeat(l)+d,"…"]),n=!1;r++}return n}function Pa(e){ze=e&63?"Blocking":e&64?"Gesture":e&4194176?"Transition":e&62914560?"Suspense":e&2080374784?"Idle":"Other"}function bo(e,t,a,l){It&&(nr.start=t,nr.end=a,Dn.color="warning",Dn.tooltipText=l,Dn.properties=null,(e=e._debugTask)?e.run(performance.measure.bind(performance,l,nr)):performance.measure(l,nr),performance.clearMeasures(l))}function Dc(e,t,a){bo(e,t,a,"Reconnect")}function pc(e,t,a,l,n){var r=J(e);if(r!==null&&It){var d=e.alternate,s=e.actualDuration;if(d===null||d.child!==e.child)for(var p=e.child;p!==null;p=p.sibling)s-=p.actualDuration;s=0.5>s?l?"tertiary-light":"primary-light":10>s?l?"tertiary":"primary":100>s?l?"tertiary-dark":"primary-dark":"error";var b=e.memoizedProps;l=e._debugTask,b!==null&&d!==null&&d.memoizedProps!==b?(p=[aR],b=nB(d.memoizedProps,b,p,0),1<p.length?(b&&!or&&(d.lanes&n)===0&&100<e.actualDuration?(or=!0,p[0]=lR,Dn.color="warning",Dn.tooltipText=wP):(Dn.color=s,Dn.tooltipText=r),Dn.properties=p,nr.start=t,nr.end=a,e="​"+r,l!=null?l.run(performance.measure.bind(performance,e,nr)):performance.measure(e,nr),performance.clearMeasures(e)):l!=null?l.run(console.timeStamp.bind(console,r,t,a,Za,void 0,s)):console.timeStamp(r,t,a,Za,void 0,s)):l!=null?l.run(console.timeStamp.bind(console,r,t,a,Za,void 0,s)):console.timeStamp(r,t,a,Za,void 0,s)}}function JD(e,t,a,l){if(It){var n=J(e);if(n!==null){for(var r=null,d=[],s=0;s<l.length;s++){var p=l[s];r==null&&p.source!==null&&(r=p.source._debugTask),p=p.value,d.push(["Error",typeof p==="object"&&p!==null&&typeof p.message==="string"?String(p.message):String(p)])}e.key!==null&&jl("key",e.key,d,0,""),e.memoizedProps!==null&&QD(e.memoizedProps,d,0,""),r==null&&(r=e._debugTask),e={start:t,end:a,detail:{devtools:{color:"error",track:Za,tooltipText:e.tag===13?"Hydration failed":"Error boundary caught an error",properties:d}}},n="​"+n,r?r.run(performance.measure.bind(performance,n,e)):performance.measure(n,e),performance.clearMeasures(n)}}}function fo(e,t,a,l,n){if(n!==null){if(It){var r=J(e);if(r!==null){l=[];for(var d=0;d<n.length;d++){var s=n[d].value;l.push(["Error",typeof s==="object"&&s!==null&&typeof s.message==="string"?String(s.message):String(s)])}e.key!==null&&jl("key",e.key,l,0,""),e.memoizedProps!==null&&QD(e.memoizedProps,l,0,""),t={start:t,end:a,detail:{devtools:{color:"error",track:Za,tooltipText:"A lifecycle or effect errored",properties:l}}},e=e._debugTask,a="​"+r,e?e.run(performance.measure.bind(performance,a,t)):performance.measure(a,t),performance.clearMeasures(a)}}}else r=J(e),r!==null&&It&&(n=1>l?"secondary-light":100>l?"secondary":500>l?"secondary-dark":"error",(e=e._debugTask)?e.run(console.timeStamp.bind(console,r,t,a,Za,void 0,n)):console.timeStamp(r,t,a,Za,void 0,n))}function rB(e,t,a,l){!It||t<=e||(a=(a&738197653)===a?"tertiary-dark":"primary-dark",l?l.run(console.timeStamp.bind(console,"Prewarm",e,t,ze,we,a)):console.timeStamp("Prewarm",e,t,ze,we,a))}function iB(e,t,a,l){!It||t<=e||(a=(a&738197653)===a?"tertiary-dark":"primary-dark",l?l.run(console.timeStamp.bind(console,"Suspended",e,t,ze,we,a)):console.timeStamp("Suspended",e,t,ze,we,a))}function gD(e,t,a,l){!It||t<=e||(l?l.run(console.timeStamp.bind(console,"Errored",e,t,ze,we,"error")):console.timeStamp("Errored",e,t,ze,we,"error"))}function jC(e,t,a,l){!It||t<=e||(l?l.run(console.timeStamp.bind(console,a,e,t,ze,we,"secondary-light")):console.timeStamp(a,e,t,ze,we,"secondary-light"))}function dB(e,t,a,l,n){if(It&&!(t<=e)){for(var r=[],d=0;d<a.length;d++){var s=a[d].value;r.push(["Error",typeof s==="object"&&s!==null&&typeof s.message==="string"?String(s.message):String(s)])}e={start:e,end:t,detail:{devtools:{color:"error",track:ze,trackGroup:we,tooltipText:l?"Remaining Effects Errored":"Commit Errored",properties:r}}},n?n.run(performance.measure.bind(performance,"Errored",e)):performance.measure("Errored",e),performance.clearMeasures("Errored")}}function sB(e,t,a,l,n){a!==null?dB(e,t,a,!1,n):!It||t<=e||(n?n.run(console.timeStamp.bind(console,l?"Commit Interrupted View Transition":"Commit",e,t,ze,we,l?"error":"secondary-dark")):console.timeStamp(l?"Commit Interrupted View Transition":"Commit",e,t,ze,we,l?"error":"secondary-dark"))}function qn(e,t,a){!It||t<=e||(a?a.run(console.timeStamp.bind(console,"Animating",e,t,ze,we,"secondary-dark")):console.timeStamp("Animating",e,t,ze,we,"secondary-dark"))}function hc(){for(var e=A0,t=Ih=A0=0;t<e;){var a=gl[t];gl[t++]=null;var l=gl[t];gl[t++]=null;var n=gl[t];gl[t++]=null;var r=gl[t];if(gl[t++]=null,l!==null&&n!==null){var d=l.pending;d===null?n.next=n:(n.next=d.next,d.next=n),l.pending=n}r!==0&&cB(a,n,r)}}function bc(e,t,a,l){gl[A0++]=e,gl[A0++]=t,gl[A0++]=a,gl[A0++]=l,Ih|=l,e.lanes|=l,e=e.alternate,e!==null&&(e.lanes|=l)}function MD(e,t,a,l){return bc(e,t,a,l),fc(e)}function La(e,t){return bc(e,null,null,t),fc(e)}function cB(e,t,a){e.lanes|=a;var l=e.alternate;l!==null&&(l.lanes|=a);for(var n=!1,r=e.return;r!==null;)r.childLanes|=a,l=r.alternate,l!==null&&(l.childLanes|=a),r.tag===22&&(e=r.stateNode,e===null||e._visibility&ls||(n=!0)),e=r,r=r.return;return e.tag===3?(r=e.stateNode,n&&t!==null&&(n=31-qa(a),e=r.hiddenUpdates,l=e[n],l===null?e[n]=[t]:l.push(t),t.lane=a|536870912),r):null}function fc(e){if(Js>BR)throw Di=Js=0,gs=p$=null,Error("Maximum update depth exceeded. This can happen when a component repeatedly calls setState inside componentWillUpdate or componentDidUpdate. React limits the number of nested updates to prevent infinite loops.");Di>AR&&(Di=0,gs=null,console.error("Maximum update depth exceeded. This can happen when a component calls setState inside useEffect, but useEffect either doesn't have a dependency array, or one of the dependencies changes on every render.")),e.alternate===null&&(e.flags&4098)!==0&&gH(e);for(var t=e,a=t.return;a!==null;)t.alternate===null&&(t.flags&4098)!==0&&gH(e),t=a,a=t.return;return t.tag===3?t.stateNode:null}function Yi(e){if(hn===null)return e;var t=hn(e);return t===void 0?e:t.current}function uB(e,t){if(hn===null)return!1;var a=hn,l=e.elementType;t=t.type;var n=!1,r=typeof t==="object"&&t!==null?t.$$typeof:null;switch(e.tag){case 1:typeof t==="function"&&(n=!0);break;case 0:typeof t==="function"?n=!0:r===Va&&(n=!0);break;case 11:r===Au?n=!0:r===Va&&(n=!0);break;case 14:case 15:r===Hu?n=!0:r===Va&&(n=!0);break;default:return!1}return n&&(e=a(l),e!==void 0&&e===a(t))?!0:!1}function $B(e){hn!==null&&typeof WeakSet==="function"&&(H0===null&&(H0=new WeakSet),H0.add(e))}function DB(e,t,a){do{var l=e,n=l.alternate,r=l.child,d=l.sibling,s=l.tag,p=l.type,b=l.elementType,P=null;switch(l=null,s){case 0:case 1:P=p;break;case 15:P=p,l=b;break;case 14:l=b;break;case 11:P=p.render,l=b}if(hn===null)throw Error("Expected resolveFamily to be set during hot reload.");var F=hn;if(p=b=!1,P!==null&&(P=F(P),P!==void 0&&(a.has(P)?p=!0:t.has(P)&&(s===1?p=!0:b=!0))),p||l===null||(s=F(l),s!==void 0&&a.has(s)?p=!0:typeof l==="object"&&l.$$typeof===Va&&(s=l._payload,s._status===1&&(s=F(s._result.default),s!==void 0&&a.has(s)&&(p=!0)))),H0!==null&&(H0.has(e)||n!==null&&H0.has(n))&&(p=!0),p&&(e._debugNeedsRemount=!0),p||b)n=La(e,2),n!==null&&Mt(n,e,2);if(r===null||p||DB(r,t,a),d===null)break;e=d}while(1)}function _C(e,t,a,l){this.tag=e,this.key=a,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=l,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null,this.actualDuration=-0,this.actualStartTime=-1.1,this.treeBaseDuration=this.selfBaseDuration=-0,this._debugTask=this._debugStack=this._debugOwner=this._debugInfo=null,this._debugNeedsRemount=!1,this._debugHookTypes=null,UP||typeof Object.preventExtensions!=="function"||Object.preventExtensions(this)}function XD(e){return e=e.prototype,!(!e||!e.isReactComponent)}function on(e,t){var a=e.alternate;switch(a===null?(a=I(e.tag,t,e.key,e.mode),a.elementType=e.elementType,a.type=e.type,a.stateNode=e.stateNode,a._debugOwner=e._debugOwner,a._debugStack=e._debugStack,a._debugTask=e._debugTask,a._debugHookTypes=e._debugHookTypes,a.alternate=e,e.alternate=a):(a.pendingProps=t,a.type=e.type,a.flags=0,a.subtreeFlags=0,a.deletions=null,a.actualDuration=-0,a.actualStartTime=-1.1),a.flags=e.flags&1206910976,a.childLanes=e.childLanes,a.lanes=e.lanes,a.child=e.child,a.memoizedProps=e.memoizedProps,a.memoizedState=e.memoizedState,a.updateQueue=e.updateQueue,t=e.dependencies,a.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext,_debugThenableState:t._debugThenableState},a.sibling=e.sibling,a.index=e.index,a.ref=e.ref,a.refCleanup=e.refCleanup,a.selfBaseDuration=e.selfBaseDuration,a.treeBaseDuration=e.treeBaseDuration,a._debugInfo=e._debugInfo,a._debugNeedsRemount=e._debugNeedsRemount,a.tag){case 0:case 15:case 14:case 1:case 11:a.type=Yi(e.type)}return a}function pB(e,t){e.flags&=1206910978;var a=e.alternate;return a===null?(e.childLanes=0,e.lanes=t,e.child=null,e.subtreeFlags=0,e.memoizedProps=null,e.memoizedState=null,e.updateQueue=null,e.dependencies=null,e.stateNode=null,e.selfBaseDuration=0,e.treeBaseDuration=0):(e.childLanes=a.childLanes,e.lanes=a.lanes,e.child=a.child,e.subtreeFlags=0,e.deletions=null,e.memoizedProps=a.memoizedProps,e.memoizedState=a.memoizedState,e.updateQueue=a.updateQueue,e.type=a.type,t=a.dependencies,e.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext,_debugThenableState:t._debugThenableState},e.selfBaseDuration=a.selfBaseDuration,e.treeBaseDuration=a.treeBaseDuration),e}function qD(e,t,a,l,n,r){var d=0,s=Yi(e);if(typeof s==="function")XD(s)&&(d=1);else if(typeof s==="string")d=At(),d=RF(e,a,d)?26:e==="html"||e==="head"||e==="body"?27:5;else e:switch(s){case j1:return t=I(31,a,t,n),t.elementType=j1,t.lanes=r,t;case d0:return Mr(a.children,n,r,t);case Bu:d=8,n|=Ea,n|=eo;break;case O1:return e=a,l=n,typeof e.id!=="string"&&console.error('Profiler must specify an "id" of type `string` as a prop. Received the type `%s` instead.',typeof e.id),t=I(12,e,t,l|Me),t.elementType=O1,t.lanes=r,t.stateNode={effectDuration:0,passiveEffectDuration:0},t;case z1:return t=I(13,a,t,n),t.elementType=z1,t.lanes=r,t;case K1:return t=I(19,a,t,n),t.elementType=K1,t.lanes=r,t;case YF:case _1:return e=n|OP,t=I(30,a,t,e),t.elementType=_1,t.lanes=r,t.stateNode={autoName:null,paired:null,clones:null,ref:null},t;default:if(typeof s==="object"&&s!==null)switch(s.$$typeof){case kl:d=10;break e;case U1:d=9;break e;case Au:d=11;break e;case Hu:d=14;break e;case Va:d=16,s=null;break e}if(a="",e===void 0||typeof e==="object"&&e!==null&&Object.keys(e).length===0)a+=" You likely forgot to export your component from the file it's defined in, or you might have mixed up default and named imports.";e===null?s="null":ta(e)?s="array":e!==void 0&&e.$$typeof===yo?(s="<"+($e(e.type)||"Unknown")+" />",a=" Did you accidentally export a JSX literal instead of a component?"):s=typeof e,(d=l?ut(l):null)&&(a+=`

Check the render method of \``+d+"`."),d=29,a=Error("Element type is invalid: expected a string (for built-in components) or a class/function (for composite components) but got: "+(s+"."+a)),s=null}return t=I(d,a,t,n),t.elementType=e,t.type=s,t.lanes=r,t._debugOwner=l,t}function Bc(e,t,a){return t=qD(e.type,e.key,e.props,e._owner,t,a),t._debugOwner=e._owner,t._debugStack=e._debugStack,t._debugTask=e._debugTask,t}function Mr(e,t,a,l){return e=I(7,e,l,t),e.lanes=a,e}function ND(e,t,a){return e=I(6,e,null,t),e.lanes=a,e}function hB(e){var t=I(18,null,null,me);return t.stateNode=e,t}function vD(e,t,a){return t=I(4,e.children!==null?e.children:[],e.key,t),t.lanes=a,t.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},t}function $l(e,t){if(typeof e==="object"&&e!==null){var a=Eh.get(e);if(a!==void 0)return a;return t={value:e,source:t,stack:Wt(t)},Eh.set(e,t),t}return{value:e,source:t,stack:Wt(t)}}function nn(e,t){Nn(),P0[L0++]=os,P0[L0++]=Mu,Mu=e,os=t}function bB(e,t,a){Nn(),Ml[Xl++]=bn,Ml[Xl++]=fn,Ml[Xl++]=Vr,Vr=e;var l=bn;e=fn;var n=32-qa(l)-1;l&=~(1<<n),a+=1;var r=32-qa(t)+n;if(30<r){var d=n-n%5;r=(l&(1<<d)-1).toString(32),l>>=d,n-=d,bn=1<<32-qa(t)+n|a<<n|l,fn=r+e}else bn=1<<r|a<<n|l,fn=e}function Ac(e){Nn(),e.return!==null&&(nn(e,1),bB(e,1,0))}function YD(e){for(;e===Mu;)Mu=P0[--L0],P0[L0]=null,os=P0[--L0],P0[L0]=null;for(;e===Vr;)Vr=Ml[--Xl],Ml[Xl]=null,fn=Ml[--Xl],Ml[Xl]=null,bn=Ml[--Xl],Ml[Xl]=null}function fB(){return Nn(),Vr!==null?{id:bn,overflow:fn}:null}function BB(e,t){Nn(),Ml[Xl++]=bn,Ml[Xl++]=fn,Ml[Xl++]=Vr,bn=t.id,fn=t.overflow,Vr=e}function Nn(){Xe||console.error("Expected to be hydrating. This is a bug in React. Please file an issue.")}function Xr(e,t){if(e.return===null){if(Hl===null)Hl={fiber:e,children:[],serverProps:void 0,serverTail:[],distanceFromLeaf:t};else{if(Hl.fiber!==e)throw Error("Saw multiple hydration diff roots in a pass. This is a bug in React.");Hl.distanceFromLeaf>t&&(Hl.distanceFromLeaf=t)}return Hl}var a=Xr(e.return,t+1).children;if(0<a.length&&a[a.length-1].fiber===e)return a=a[a.length-1],a.distanceFromLeaf>t&&(a.distanceFromLeaf=t),a;return t={fiber:e,children:[],serverProps:void 0,serverTail:[],distanceFromLeaf:t},a.push(t),t}function AB(){Xe&&console.error("We should not be hydrating here. This is a bug in React. Please file a bug.")}function Hc(e,t){Mo||(e=Xr(e,0),e.serverProps=null,t!==null&&(t=B2(t),e.serverTail.push(t)))}function vn(e){var t=1<arguments.length&&arguments[1]!==void 0?arguments[1]:!1,a="",l=Hl;throw l!==null&&(Hl=null,a=FD(l)),fd($l(Error("Hydration failed because the server rendered "+(t?"text":"HTML")+` didn't match the client. As a result this tree will be regenerated on the client. This can happen if a SSR-ed Client Component used:

- A server/client branch \`if (typeof window !== 'undefined')\`.
- Variable input such as \`Date.now()\` or \`Math.random()\` which changes each time it's called.
- Date formatting in a user's locale which doesn't match the server.
- External changing data without sending a snapshot of it along with the HTML.
- Invalid HTML tag nesting.

It can also happen if the client has a browser extension installed which messes with the HTML before React loaded.

https://react.dev/link/hydration-mismatch`+a),e)),mh}function HB(e){var{stateNode:t,type:a,memoizedProps:l}=e;switch(t[ba]=e,t[va]=l,P1(a,l),a){case"dialog":Ke("cancel",t),Ke("close",t);break;case"iframe":case"object":case"embed":Ke("load",t);break;case"video":case"audio":for(a=0;a<Ms.length;a++)Ke(Ms[a],t);break;case"source":Ke("error",t);break;case"img":case"image":case"link":Ke("error",t),Ke("load",t);break;case"details":Ke("toggle",t);break;case"input":Xi("input",l),Ke("invalid",t),Ef(t,l),mf(t,l.value,l.defaultValue,l.checked,l.defaultChecked,l.type,l.name,!0);break;case"option":Cf(t,l);break;case"select":Xi("select",l),Ke("invalid",t),Tf(t,l);break;case"textarea":Xi("textarea",l),Ke("invalid",t),Rf(t,l),Sf(t,l.value,l.defaultValue,l.children)}a=l.children,typeof a!=="string"&&typeof a!=="number"&&typeof a!=="bigint"||t.textContent===""+a||l.suppressHydrationWarning===!0||KH(t.textContent,a)?(l.popover!=null&&(Ke("beforetoggle",t),Ke("toggle",t)),l.onScroll!=null&&Ke("scroll",t),l.onScrollEnd!=null&&Ke("scrollend",t),l.onClick!=null&&(t.onclick=ho),t=!0):t=!1,t||vn(e,!0)}function Pc(e){for(sa=e.return;sa;)switch(sa.tag){case 5:case 31:case 13:ql=!1;return;case 27:case 3:ql=!0;return;default:sa=sa.return}}function Gi(e){if(e!==sa)return!1;if(!Xe)return Pc(e),Xe=!0,!1;var t=e.tag,a;if(a=t!==3&&t!==27){if(a=t===5)a=e.type,a=!(a!=="form"&&a!=="button")||C1(e.type,e.memoizedProps);a=!a}if(a&&Ht){for(a=Ht;a;){var l=Xr(e,0),n=B2(a);l.serverTail.push(n),a=n.type==="Suspense"?x1(a):Bl(a.nextSibling)}vn(e)}if(Pc(e),t===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error("Expected to have a hydrated suspense instance. This error is likely caused by a bug in React. Please file an issue.");Ht=x1(e)}else if(t===31){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error("Expected to have a hydrated suspense instance. This error is likely caused by a bug in React. Please file an issue.");Ht=x1(e)}else t===27?(t=Ht,kn(e.type)?(e=Pb,Pb=null,Ht=e):Ht=t):Ht=sa?Bl(e.stateNode.nextSibling):null;return!0}function qr(){Ht=sa=null,Mo=Xe=!1}function GD(){var e=ir;return e!==null&&(Ua===null?Ua=e:Ua.push.apply(Ua,e),ir=null),e}function fd(e){ir===null?ir=[e]:ir.push(e)}function wD(){var e=Hl;if(e!==null){Hl=null;for(var t=FD(e);0<e.children.length;)e=e.children[0];te(e.fiber,function(){console.error(`A tree hydrated but some attributes of the server rendered HTML didn't match the client properties. This won't be patched up. This can happen if a SSR-ed Client Component used:

- A server/client branch \`if (typeof window !== 'undefined')\`.
- Variable input such as \`Date.now()\` or \`Math.random()\` which changes each time it's called.
- Date formatting in a user's locale which doesn't match the server.
- External changing data without sending a snapshot of it along with the HTML.
- Invalid HTML tag nesting.

It can also happen if the client has a browser extension installed which messes with the HTML before React loaded.

%s%s`,"https://react.dev/link/hydration-mismatch",t)})}}function Lc(){I0=Xu=null,E0=!1}function Yn(e,t,a){ce(Ch,t._currentValue,e),t._currentValue=a,ce(Fh,t._currentRenderer,e),t._currentRenderer!==void 0&&t._currentRenderer!==null&&t._currentRenderer!==KP&&console.error("Detected multiple renderers concurrently rendering the same context provider. This is currently unsupported."),t._currentRenderer=KP}function rn(e,t){e._currentValue=Ch.current;var a=Fh.current;se(Fh,t),e._currentRenderer=a,se(Ch,t)}function Ic(e,t,a){for(;e!==null;){var l=e.alternate;if((e.childLanes&t)!==t?(e.childLanes|=t,l!==null&&(l.childLanes|=t)):l!==null&&(l.childLanes&t)!==t&&(l.childLanes|=t),e===a)break;e=e.return}e!==a&&console.error("Expected to find the propagation root when scheduling context work. This error is likely caused by a bug in React. Please file an issue.")}function OD(e,t,a,l){var n=e.child;n!==null&&(n.return=e);for(;n!==null;){var r=n.dependencies;if(r!==null){var d=n.child;r=r.firstContext;e:for(;r!==null;){var s=r;r=n;for(var p=0;p<t.length;p++)if(s.context===t[p]){r.lanes|=a,s=r.alternate,s!==null&&(s.lanes|=a),Ic(r.return,a,e),l||(d=null);break e}r=s.next}}else if(n.tag===18){if(d=n.return,d===null)throw Error("We just came from a parent so we must have had a parent. This is a bug in React.");d.lanes|=a,r=d.alternate,r!==null&&(r.lanes|=a),Ic(d,a,e),d=null}else n.tag===13&&n.memoizedState!==null&&n.memoizedState.dehydrated===null?(n.lanes|=a,d=n.alternate,d!==null&&(d.lanes|=a),Ic(n.return,a,e),d=n.child,d=d!==null?d.sibling:null):d=n.child;if(d!==null)d.return=n;else for(d=n;d!==null;){if(d===e){d=null;break}if(n=d.sibling,n!==null){n.return=d.return,d=n;break}d=d.return}n=d}}function Nr(e,t,a,l){e=null;for(var n=t,r=!1;n!==null;){if(!r){if((n.flags&524288)!==0)r=!0;else if((n.flags&262144)!==0)break}if(n.tag===10){var d=n.alternate;if(d===null)throw Error("Should have a current fiber. This is a bug in React.");if(d=d.memoizedProps,d!==null){var s=n.type;Ga(n.pendingProps.value,d.value)||(e!==null?e.push(s):e=[s])}}else if(n===Pu.current){if(d=n.alternate,d===null)throw Error("Should have a current fiber. This is a bug in React.");d.memoizedState.memoizedState!==n.memoizedState.memoizedState&&(e!==null?e.push(z0):e=[z0])}n=n.return}return e!==null&&OD(t,e,a,l),t.flags|=262144,e!==null}function Ec(e){for(e=e.firstContext;e!==null;){if(!Ga(e.context._currentValue,e.memoizedValue))return!0;e=e.next}return!1}function vr(e){Xu=e,I0=null,e=e.dependencies,e!==null&&(e.firstContext=null)}function mt(e){return E0&&console.error("Context can only be read while React is rendering. In classes, you can read it in the render method or getDerivedStateFromProps. In function components, you can read it directly in the function body, but not inside Hooks like useReducer() or useMemo()."),PB(Xu,e)}function mc(e,t){return Xu===null&&vr(e),PB(e,t)}function PB(e,t){var a=t._currentValue;if(t={context:t,memoizedValue:a,next:null},I0===null){if(e===null)throw Error("Context can only be read while React is rendering. In classes, you can read it in the render method or getDerivedStateFromProps. In function components, you can read it directly in the function body, but not inside Hooks like useReducer() or useMemo().");I0=t,e.dependencies={lanes:0,firstContext:t,_debugThenableState:null},e.flags|=524288}else I0=I0.next=t;return a}function UD(){return{controller:new nR,data:new Map,refCount:0}}function Yr(e){e.controller.signal.aborted&&console.warn("A cache instance was retained after it was already freed. This likely indicates a bug in React."),e.refCount++}function Bd(e){e.refCount--,0>e.refCount&&console.warn("A cache instance was released after it was already freed. This likely indicates a bug in React."),e.refCount===0&&rR(iR,function(){e.controller.abort()})}function LB(e,t){if((e.pendingLanes&4194048)!==0){var a=e.transitionTypes;a===null&&(a=e.transitionTypes=[]);for(e=0;e<t.length;e++){var l=t[e];a.indexOf(l)===-1&&a.push(l)}}}function VC(e){var t=e.transitionTypes;return e.transitionTypes=null,t}function Bo(e,t,a){if((e&127)!==0)0>Xo&&(Xo=wt(),is=qu(t),Th=t,a!=null&&(Rh=J(a)),(ke&(la|Il))!==Da&&(Xt=!0,sr=rs),e=vd(),t=Nd(),e!==m0||t!==ds?m0=-1.1:t!==null&&(sr=rs),kr=e,ds=t);else if((e&4194048)!==0&&0>Nl&&(Nl=wt(),ss=qu(t),jP=t,a!=null&&(_P=J(a)),0>Hn)){if(e=vd(),t=Nd(),e!==ur||t!==Wr)ur=-1.1;cr=e,Wr=t}}function ZC(e){if(0>Xo){Xo=wt(),is=e._debugTask!=null?e._debugTask:null,(ke&(la|Il))!==Da&&(sr=rs);var t=vd(),a=Nd();t!==m0||a!==ds?m0=-1.1:a!==null&&(sr=rs),kr=t,ds=a}if(0>Nl&&(Nl=wt(),ss=e._debugTask!=null?e._debugTask:null,0>Hn)){if(e=vd(),t=Nd(),e!==ur||t!==Wr)ur=-1.1;cr=e,Wr=t}}function dn(){var e=Zr;return Zr=0,e}function Cc(e){var t=Zr;return Zr=e,t}function Ad(e){var t=Zr;return Zr+=e,t}function Fc(){Le=Ae=-1.1}function Dl(){var e=Ae;return Ae=-1.1,e}function pl(e){0<=e&&(Ae=e)}function Ao(){var e=Tt;return Tt=-0,e}function Ho(e){0<=e&&(Tt=e)}function Po(){var e=Ct;return Ct=null,e}function Lo(){var e=Xt;return Xt=!1,e}function zD(e){wa=wt(),0>e.actualStartTime&&(e.actualStartTime=wa)}function KD(e){if(0<=wa){var t=wt()-wa;e.actualDuration+=t,e.selfBaseDuration=t,wa=-1}}function IB(e){if(0<=wa){var t=wt()-wa;e.actualDuration+=t,wa=-1}}function Io(){if(0<=wa){var e=wt(),t=e-wa;wa=-1,Zr+=t,Tt+=t,Le=e}}function EB(e){Ct===null&&(Ct=[]),Ct.push(e),An===null&&(An=[]),An.push(e)}function Eo(){wa=wt(),0>Ae&&(Ae=wa)}function Hd(e){for(var t=e.child;t;)e.actualDuration+=t.actualDuration,t=t.sibling}function kC(e,t){if(us===null){var a=us=[];Qh=0,$r=f1(),C0={status:"pending",value:void 0,then:function(l){a.push(l)}}}return Qh++,t.then(mB,mB),t}function mB(){if(--Qh===0&&(-1<Nl||(Hn=-1.1),ns=null,us!==null)){C0!==null&&(C0.status="fulfilled");var e=us;us=null,$r=0,C0=null;for(var t=0;t<e.length;t++)(0,e[t])()}}function WC(e,t){var a=[],l={status:"pending",value:null,reason:null,then:function(n){a.push(n)}};return e.then(function(){l.status="fulfilled",l.value=t;for(var n=0;n<a.length;n++)(0,a[n])(t)},function(n){l.status="rejected",l.reason=n;for(n=0;n<a.length;n++)(0,a[n])(void 0)}),l}function jD(){var e=ti.current;return e!==null?e:Bt.pooledCache}function Tc(e,t){t===null?ce(ti,ti.current,e):ce(ti,t.pool,e)}function CB(){var e=jD();return e===null?null:{parent:_t._currentValue,pool:e}}function FB(){return{didWarnAboutUncachedPromise:!1,thenables:[]}}function TB(e){return e=e.status,e==="fulfilled"||e==="rejected"}function RB(e,t,a,l){v.actQueue!==null&&(v.didUsePromise=!0);var n=e.thenables;if(a=n[a],a===void 0?n.push(t):a!==t&&(e.didWarnAboutUncachedPromise||(e.didWarnAboutUncachedPromise=!0,console.error("A component was suspended by an uncached promise. Creating promises inside a Client Component or hook is not yet supported, except via a Suspense-compatible library or framework.")),t.then(ho,ho),t=a),t._debugInfo===void 0){e=performance.now(),n=t.displayName;var r={name:typeof n==="string"?n:"Promise",start:e,end:e,value:t};t._debugInfo=[{awaited:r}],t.status!=="fulfilled"&&t.status!=="rejected"&&(e=function(){r.end=performance.now()},t.then(e,e))}switch(t.status){case"fulfilled":return t.value;case"rejected":if(l=t.reason,SB(l),l===void 0&&!("reason"in t))throw Error("A rejected Promise was passed to React without a `reason` property. React threw a generic error from where the Promise was used to assist in identifying the problematic Promise. Make sure that instrumented Promises correctly set the `reason` property when setting `status` to `'rejected'`.");throw l;default:if(typeof t.status==="string")t.then(ho,ho);else{if(e=Bt,e!==null&&100<e.shellSuspendCounter)throw Error("An unknown Component is an async Client Component. Only Server Components can be async at the moment. This error is often caused by accidentally adding `'use client'` to a module that was originally written for the server.");e=t,e.status="pending",e.then(function(d){if(t.status==="pending"){var s=t;s.status="fulfilled",s.value=d}},function(d){if(t.status==="pending"){var s=t;s.status="rejected",s.reason=d}})}switch(t.status){case"fulfilled":return t.value;case"rejected":throw l=t.reason,SB(l),l}throw oi=t,Bs=!0,Xh||l===null||l.alternate!==null||(li=l,Ku=Error("This library called use() to suspend in a previous render but did not call use() when it finished. This indicates an incorrect use of use(). Learn more: https://react.dev/warnings/conditional-use-of-use")),F0}}function Gn(e){try{return $R(e)}catch(t){if(t!==null&&typeof t==="object"&&typeof t.then==="function")throw oi=t,Bs=!0,F0;throw t}}function yB(){if(oi===null)throw Error("Expected a suspended thenable. This is a bug in React. Please file an issue.");var e=oi;return oi=null,Bs=!1,e}function SB(e){if(e===F0||e===Uu)throw Error("Hooks are not supported inside an async component. This error is often caused by accidentally adding `'use client'` to a module that was originally written for the server.")}function xB(e,t){return e===t?!0:e.tag!==t.tag||e.type!==t.type||e.key!==t.key||e.index!==t.index||e.tag===3&&e.stateNode!==t.stateNode||e.return===null||t.return===null?!1:xB(e.return,t.return)}function Ja(e){var t=Oe;return e!=null&&(Oe=t===null?e:t.concat(e)),t}function _D(){var e=Oe;if(e!=null){for(var t=e.length-1;0<=t;t--)if(e[t].name!=null){var a=e[t].debugTask;if(a!=null)return a}}return null}function Rc(e,t,a){for(var l=Object.keys(e.props),n=0;n<l.length;n++){var r=l[n];if(r!=="children"&&r!=="key"&&r!=="ref"){t===null&&(t=Bc(e,a.mode,0),t._debugInfo=Oe,t.return=a),te(t,function(d){console.error("Invalid prop `%s` supplied to `React.Fragment`. React.Fragment can only have `key`, `ref`, and `children` props.",d)},r);break}}}function yc(e){var t=As;return As+=1,T0===null&&(T0=FB()),RB(T0,e,t,null)}function wn(e,t){t=t.props.ref,e.ref=t!==void 0?t:null}function QB(e,t){if(t.$$typeof===vF)throw Error(`A React Element from an older version of React was rendered. This is not supported. It can happen if:
- Multiple copies of the "react" package is used.
- A library pre-bundled an old copy of "react" or "react/jsx-runtime".
- A compiler tries to "inline" JSX instead of using the runtime.`);throw e=Object.prototype.toString.call(t),Error("Objects are not valid as a React child (found: "+(e==="[object Object]"?"object with keys {"+Object.keys(t).join(", ")+"}":e)+"). If you meant to render a collection of children, use an array instead.")}function Sc(e,t){var a=_D();a!==null?a.run(QB.bind(null,e,t)):QB(e,t)}function JB(e,t){var a=J(e)||"Component";DL[a]||(DL[a]=!0,t=t.displayName||t.name||"Component",e.tag===3?console.error(`Functions are not valid as a React child. This may happen if you return %s instead of <%s /> from render. Or maybe you meant to call this function rather than return it.
  root.render(%s)`,t,t,t):console.error(`Functions are not valid as a React child. This may happen if you return %s instead of <%s /> from render. Or maybe you meant to call this function rather than return it.
  <%s>{%s}</%s>`,t,t,a,t,a))}function xc(e,t){var a=_D();a!==null?a.run(JB.bind(null,e,t)):JB(e,t)}function gB(e,t){var a=J(e)||"Component";pL[a]||(pL[a]=!0,t=String(t),e.tag===3?console.error(`Symbols are not valid as a React child.
  root.render(%s)`,t):console.error(`Symbols are not valid as a React child.
  <%s>%s</%s>`,a,t,a))}function Qc(e,t){var a=_D();a!==null?a.run(gB.bind(null,e,t)):gB(e,t)}function MB(e){function t(E,m){if(e){var T=E.deletions;T===null?(E.deletions=[m],E.flags|=16):T.push(m)}}function a(E,m){if(!e)return null;for(;m!==null;)t(E,m),m=m.sibling;return null}function l(E){for(var m=new Map;E!==null;)E.key===null?m.set(E.index,E):m.set(E.key,E),E=E.sibling;return m}function n(E,m){return E=on(E,m),E.index=0,E.sibling=null,E}function r(E,m,T){if(E.index=T,!e)return E.flags|=1048576,m;if(T=E.alternate,T!==null)return T=T.index,T<m?(E.flags|=2,m):T;return E.flags|=134217730,m}function d(E){return e&&E.alternate===null&&(E.flags|=134217730),E}function s(E,m,T,q){if(m===null||m.tag!==6)return m=ND(T,E.mode,q),m.return=E,m._debugOwner=E,m._debugTask=E._debugTask,m._debugInfo=Oe,m;return m=n(m,T),m.return=E,m._debugInfo=Oe,m}function p(E,m,T,q){var U=T.type;if(U===d0)return m=P(E,m,T.props.children,q,T.key),wn(m,T),Rc(T,m,E),m;if(m!==null&&(m.elementType===U||uB(m,T)||typeof U==="object"&&U!==null&&U.$$typeof===Va&&Gn(U)===m.type))return m=n(m,T.props),wn(m,T),m.return=E,m._debugOwner=T._owner,m._debugInfo=Oe,m;return m=Bc(T,E.mode,q),wn(m,T),m.return=E,m._debugInfo=Oe,m}function b(E,m,T,q){if(m===null||m.tag!==4||m.stateNode.containerInfo!==T.containerInfo||m.stateNode.implementation!==T.implementation)return m=vD(T,E.mode,q),m.return=E,m._debugInfo=Oe,m;return m=n(m,T.children||[]),m.return=E,m._debugInfo=Oe,m}function P(E,m,T,q,U){if(m===null||m.tag!==7)return m=Mr(T,E.mode,q,U),m.return=E,m._debugOwner=E,m._debugTask=E._debugTask,m._debugInfo=Oe,m;return m=n(m,T),m.return=E,m._debugInfo=Oe,m}function F(E,m,T){if(typeof m==="string"&&m!==""||typeof m==="number"||typeof m==="bigint")return m=ND(""+m,E.mode,T),m.return=E,m._debugOwner=E,m._debugTask=E._debugTask,m._debugInfo=Oe,m;if(typeof m==="object"&&m!==null){switch(m.$$typeof){case yo:return T=Bc(m,E.mode,T),wn(T,m),T.return=E,E=Ja(m._debugInfo),T._debugInfo=Oe,Oe=E,T;case i0:return m=vD(m,E.mode,T),m.return=E,m._debugInfo=Oe,m;case Va:var q=Ja(m._debugInfo);return m=Gn(m),E=F(E,m,T),Oe=q,E}if(ta(m)||Ce(m))return T=Mr(m,E.mode,T,null),T.return=E,T._debugOwner=E,T._debugTask=E._debugTask,E=Ja(m._debugInfo),T._debugInfo=Oe,Oe=E,T;if(typeof m.then==="function")return q=Ja(m._debugInfo),E=F(E,yc(m),T),Oe=q,E;if(m.$$typeof===kl)return F(E,mc(E,m),T);Sc(E,m)}return typeof m==="function"&&xc(E,m),typeof m==="symbol"&&Qc(E,m),null}function C(E,m,T,q){var U=m!==null?m.key:null;if(typeof T==="string"&&T!==""||typeof T==="number"||typeof T==="bigint")return U!==null?null:s(E,m,""+T,q);if(typeof T==="object"&&T!==null){switch(T.$$typeof){case yo:return T.key===U?(U=Ja(T._debugInfo),E=p(E,m,T,q),Oe=U,E):null;case i0:return T.key===U?b(E,m,T,q):null;case Va:return U=Ja(T._debugInfo),T=Gn(T),E=C(E,m,T,q),Oe=U,E}if(ta(T)||Ce(T)){if(U!==null)return null;return U=Ja(T._debugInfo),E=P(E,m,T,q,null),Oe=U,E}if(typeof T.then==="function")return U=Ja(T._debugInfo),E=C(E,m,yc(T),q),Oe=U,E;if(T.$$typeof===kl)return C(E,m,mc(E,T),q);Sc(E,T)}return typeof T==="function"&&xc(E,T),typeof T==="symbol"&&Qc(E,T),null}function x(E,m,T,q,U){if(typeof q==="string"&&q!==""||typeof q==="number"||typeof q==="bigint")return E=E.get(T)||null,s(m,E,""+q,U);if(typeof q==="object"&&q!==null){switch(q.$$typeof){case yo:return T=E.get(q.key===null?T:q.key)||null,E=Ja(q._debugInfo),m=p(m,T,q,U),Oe=E,m;case i0:return E=E.get(q.key===null?T:q.key)||null,b(m,E,q,U);case Va:var Ie=Ja(q._debugInfo);return q=Gn(q),m=x(E,m,T,q,U),Oe=Ie,m}if(ta(q)||Ce(q))return T=E.get(T)||null,E=Ja(q._debugInfo),m=P(m,T,q,U,null),Oe=E,m;if(typeof q.then==="function")return Ie=Ja(q._debugInfo),m=x(E,m,T,yc(q),U),Oe=Ie,m;if(q.$$typeof===kl)return x(E,m,T,mc(m,q),U);Sc(m,q)}return typeof q==="function"&&xc(m,q),typeof q==="symbol"&&Qc(m,q),null}function G(E,m,T,q){if(typeof T!=="object"||T===null)return q;switch(T.$$typeof){case yo:case i0:S(E,m,T);var U=T.key;if(typeof U!=="string")break;if(q===null){q=new Set,q.add(U);break}if(!q.has(U)){q.add(U);break}te(m,function(){console.error("Encountered two children with the same key, `%s`. Keys should be unique so that components maintain their identity across updates. Non-unique keys may cause children to be duplicated and/or omitted — the behavior is unsupported and could change in a future version.",U)});break;case Va:T=Gn(T),G(E,m,T,q)}return q}function ae(E,m,T,q){for(var U=null,Ie=null,he=null,Qe=m,Ne=m=0,St=null;Qe!==null&&Ne<T.length;Ne++){Qe.index>Ne?(St=Qe,Qe=null):St=Qe.sibling;var pt=C(E,Qe,T[Ne],q);if(pt===null){Qe===null&&(Qe=St);break}U=G(E,pt,T[Ne],U),e&&Qe&&pt.alternate===null&&t(E,Qe),m=r(pt,m,Ne),he===null?Ie=pt:he.sibling=pt,he=pt,Qe=St}if(Ne===T.length)return a(E,Qe),Xe&&nn(E,Ne),Ie;if(Qe===null){for(;Ne<T.length;Ne++)Qe=F(E,T[Ne],q),Qe!==null&&(U=G(E,Qe,T[Ne],U),m=r(Qe,m,Ne),he===null?Ie=Qe:he.sibling=Qe,he=Qe);return Xe&&nn(E,Ne),Ie}for(Qe=l(Qe);Ne<T.length;Ne++)St=x(Qe,E,Ne,T[Ne],q),St!==null&&(U=G(E,St,T[Ne],U),e&&(pt=St.alternate,pt!==null&&Qe.delete(pt.key===null?Ne:pt.key)),m=r(St,m,Ne),he===null?Ie=St:he.sibling=St,he=St);return e&&Qe.forEach(function(Fn){return t(E,Fn)}),Xe&&nn(E,Ne),Ie}function pe(E,m,T,q){if(T==null)throw Error("An iterable object provided no iterator.");for(var U=null,Ie=null,he=m,Qe=m=0,Ne=null,St=null,pt=T.next();he!==null&&!pt.done;Qe++,pt=T.next()){he.index>Qe?(Ne=he,he=null):Ne=he.sibling;var Fn=C(E,he,pt.value,q);if(Fn===null){he===null&&(he=Ne);break}St=G(E,Fn,pt.value,St),e&&he&&Fn.alternate===null&&t(E,he),m=r(Fn,m,Qe),Ie===null?U=Fn:Ie.sibling=Fn,Ie=Fn,he=Ne}if(pt.done)return a(E,he),Xe&&nn(E,Qe),U;if(he===null){for(;!pt.done;Qe++,pt=T.next())he=F(E,pt.value,q),he!==null&&(St=G(E,he,pt.value,St),m=r(he,m,Qe),Ie===null?U=he:Ie.sibling=he,Ie=he);return Xe&&nn(E,Qe),U}for(he=l(he);!pt.done;Qe++,pt=T.next())Ne=x(he,E,Qe,pt.value,q),Ne!==null&&(St=G(E,Ne,pt.value,St),e&&(pt=Ne.alternate,pt!==null&&he.delete(pt.key===null?Qe:pt.key)),m=r(Ne,m,Qe),Ie===null?U=Ne:Ie.sibling=Ne,Ie=Ne);return e&&he.forEach(function(XR){return t(E,XR)}),Xe&&nn(E,Qe),U}function Je(E,m,T,q){if(typeof T==="object"&&T!==null&&T.type===d0&&T.key===null&&T.props.ref===void 0&&(Rc(T,null,E),T=T.props.children),typeof T==="object"&&T!==null){switch(T.$$typeof){case yo:var U=Ja(T._debugInfo);e:{for(var Ie=T.key;m!==null;){if(m.key===Ie){if(Ie=T.type,Ie===d0){if(m.tag===7){a(E,m.sibling),q=n(m,T.props.children),wn(q,T),q.return=E,q._debugOwner=T._owner,q._debugInfo=Oe,Rc(T,q,E),E=q;break e}}else if(m.elementType===Ie||uB(m,T)||typeof Ie==="object"&&Ie!==null&&Ie.$$typeof===Va&&Gn(Ie)===m.type){a(E,m.sibling),q=n(m,T.props),wn(q,T),q.return=E,q._debugOwner=T._owner,q._debugInfo=Oe,E=q;break e}a(E,m);break}else t(E,m);m=m.sibling}T.type===d0?(q=Mr(T.props.children,E.mode,q,T.key),wn(q,T),q.return=E,q._debugOwner=E,q._debugTask=E._debugTask,q._debugInfo=Oe,Rc(T,q,E),E=q):(q=Bc(T,E.mode,q),wn(q,T),q.return=E,q._debugInfo=Oe,E=q)}return E=d(E),Oe=U,E;case i0:e:{U=T;for(T=U.key;m!==null;){if(m.key===T)if(m.tag===4&&m.stateNode.containerInfo===U.containerInfo&&m.stateNode.implementation===U.implementation){a(E,m.sibling),q=n(m,U.children||[]),q.return=E,E=q;break e}else{a(E,m);break}else t(E,m);m=m.sibling}q=vD(U,E.mode,q),q.return=E,E=q}return d(E);case Va:return U=Ja(T._debugInfo),T=Gn(T),E=Je(E,m,T,q),Oe=U,E}if(ta(T))return ae(E,m,T,q);if(Ce(T)){if(U=T,T=Ce(U),typeof T!=="function")throw Error("An object is not an iterable. This error is likely caused by a bug in React. Please file an issue.");if(Ie=T.call(U),Ie===U){if(E.tag!==0||Object.prototype.toString.call(E.type)!=="[object GeneratorFunction]"||Object.prototype.toString.call(Ie)!=="[object Generator]")uL||console.error("Using Iterators as children is unsupported and will likely yield unexpected results because enumerating a generator mutates it. You may convert it to an array with `Array.from()` or the `[...spread]` operator before rendering. You can also use an Iterable that can iterate multiple times over the same items."),uL=!0}else U.entries!==T||qh||(console.error("Using Maps as children is not supported. Use an array of keyed ReactElements instead."),qh=!0);return pe(E,m,Ie,q)}if(typeof T.then==="function")return U=Ja(T._debugInfo),E=Je(E,m,yc(T),q),Oe=U,E;if(T.$$typeof===kl)return Je(E,m,mc(E,T),q);Sc(E,T)}if(typeof T==="string"&&T!==""||typeof T==="number"||typeof T==="bigint")return U=""+T,m!==null&&m.tag===6?(a(E,m.sibling),q=n(m,U),q.return=E,E=q):(a(E,m),q=ND(U,E.mode,q),q.return=E,q._debugOwner=E,q._debugTask=E._debugTask,q._debugInfo=Oe,E=q),d(E);return typeof T==="function"&&xc(E,T),typeof T==="symbol"&&Qc(E,T),a(E,m)}return function(E,m,T,q){var U=Oe;Oe=null;try{As=0;var Ie=Je(E,m,T,q);return T0=null,Ie}catch(St){if(St===F0||St===Uu)throw St;var he=I(29,St,null,E.mode);he.lanes=q,he.return=E;var Qe=he._debugInfo=Oe;if(he._debugOwner=E._debugOwner,he._debugTask=E._debugTask,Qe!=null){for(var Ne=Qe.length-1;0<=Ne;Ne--)if(typeof Qe[Ne].stack==="string"){he._debugOwner=Qe[Ne],he._debugTask=Qe[Ne].debugTask;break}}return he}finally{Oe=U}}}function XB(e,t){var a=ta(e);return e=!a&&typeof Ce(e)==="function",a||e?(a=a?"array":"iterable",console.error("A nested %s was passed to row #%s in <SuspenseList />. Wrap it in an additional SuspenseList to configure its revealOrder: <SuspenseList revealOrder=...> ... <SuspenseList revealOrder=...>{%s}</SuspenseList> ... </SuspenseList>",a,t,a),!1):!0}function VD(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function ZD(e,t){e=e.updateQueue,t.updateQueue===e&&(t.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,callbacks:null})}function On(e){return{lane:e,tag:bL,payload:null,callback:null,next:null}}function Un(e,t,a){var l=e.updateQueue;if(l===null)return null;if(l=l.shared,vh===l&&!AL){var n=J(e);console.error(`An update (setState, replaceState, or forceUpdate) was scheduled from inside an update function. Update functions should be pure, with zero side-effects. Consider using componentDidUpdate or a callback.

Please update the following component: %s`,n),AL=!0}if((ke&la)!==Da)return n=l.pending,n===null?t.next=t:(t.next=n.next,n.next=t),l.pending=t,t=fc(e),cB(e,null,a),t;return bc(e,l,t,a),fc(e)}function Pd(e,t,a){if(t=t.updateQueue,t!==null&&(t=t.shared,(a&4194048)!==0)){var l=t.lanes;l&=e.pendingLanes,a|=l,t.lanes=a,oe(e,a)}}function Jc(e,t){var a=e.updateQueue,l=e.alternate;if(l!==null&&(l=l.updateQueue,a===l)){var n=null,r=null;if(a=a.firstBaseUpdate,a!==null){do{var d={lane:a.lane,tag:a.tag,payload:a.payload,callback:null,next:null};r===null?n=r=d:r=r.next=d,a=a.next}while(a!==null);r===null?n=r=t:r=r.next=t}else n=r=t;a={baseState:l.baseState,firstBaseUpdate:n,lastBaseUpdate:r,shared:l.shared,callbacks:l.callbacks},e.updateQueue=a;return}e=a.lastBaseUpdate,e===null?a.firstBaseUpdate=t:e.next=t,a.lastBaseUpdate=t}function Ld(){if(Yh){var e=C0;if(e!==null)throw e}}function Id(e,t,a,l){Yh=!1;var n=e.updateQueue;Dr=!1,vh=n.shared;var{firstBaseUpdate:r,lastBaseUpdate:d}=n,s=n.shared.pending;if(s!==null){n.shared.pending=null;var p=s,b=p.next;p.next=null,d===null?r=b:d.next=b,d=p;var P=e.alternate;P!==null&&(P=P.updateQueue,s=P.lastBaseUpdate,s!==d&&(s===null?P.firstBaseUpdate=b:s.next=b,P.lastBaseUpdate=p))}if(r!==null){var F=n.baseState;d=0,P=b=p=null,s=r;do{var C=s.lane&-536870913,x=C!==s.lane;if(x?(ye&C)===C:(l&C)===C){C!==0&&C===$r&&(Yh=!0),P!==null&&(P=P.next={lane:0,tag:s.tag,payload:s.payload,callback:null,next:null});e:{C=e;var G=s,ae=t,pe=a;switch(G.tag){case fL:if(G=G.payload,typeof G==="function"){E0=!0;var Je=G.call(pe,F,ae);if(C.mode&Ea){$t(!0);try{G.call(pe,F,ae)}finally{$t(!1)}}E0=!1,F=Je;break e}F=G;break e;case Nh:C.flags=C.flags&-65537|128;case bL:if(Je=G.payload,typeof Je==="function"){if(E0=!0,G=Je.call(pe,F,ae),C.mode&Ea){$t(!0);try{Je.call(pe,F,ae)}finally{$t(!1)}}E0=!1}else G=Je;if(G===null||G===void 0)break e;F=ge({},F,G);break e;case BL:Dr=!0}}C=s.callback,C!==null&&(e.flags|=64,x&&(e.flags|=8192),x=n.callbacks,x===null?n.callbacks=[C]:x.push(C))}else x={lane:C,tag:s.tag,payload:s.payload,callback:s.callback,next:null},P===null?(b=P=x,p=F):P=P.next=x,d|=C;if(s=s.next,s===null)if(s=n.shared.pending,s===null)break;else x=s,s=x.next,x.next=null,n.lastBaseUpdate=x,n.shared.pending=null}while(1);P===null&&(p=F),n.baseState=p,n.firstBaseUpdate=b,n.lastBaseUpdate=P,r===null&&(n.shared.lanes=0),br|=d,e.lanes=d,e.memoizedState=F}vh=null}function qB(e,t){if(typeof e!=="function")throw Error("Invalid argument passed as callback. Expected a function. Instead received: "+e);e.call(t)}function e4(e,t){var a=e.shared.hiddenCallbacks;if(a!==null)for(e.shared.hiddenCallbacks=null,e=0;e<a.length;e++)qB(a[e],t)}function NB(e,t){var a=e.callbacks;if(a!==null)for(e.callbacks=null,e=0;e<a.length;e++)qB(a[e],t)}function vB(e,t){var a=wo;ce(ju,a,e),ce(pr,t,e),wo=a|t.baseLanes}function kD(e){ce(ju,wo,e),ce(pr,pr.current,e)}function WD(e){wo=ju.current,se(pr,e),se(ju,e)}function zn(e){var t=e.alternate;ce(Ba,Ba.current&R0,e),ce(fa,e,e),ma===null&&(t===null||pr.current!==null?ma=e:t.memoizedState!==null&&(ma=e))}function ep(e){ce(Ba,Ba.current,e),ce(fa,e,e),ma===null&&(ma=e)}function YB(e){e.tag===22?(ce(Ba,Ba.current,e),ce(fa,e,e),ma===null&&(ma=e)):Kn(e)}function Kn(e){ce(Ba,Ba.current,e),ce(fa,fa.current,e)}function hl(e){se(fa,e),ma===e&&(ma=null),se(Ba,e)}function Ed(e,t){ce(fa,fa.current,e),ce(Ba,t,e)}function tp(e){se(Ba,e),se(fa,e),ma===e&&(ma=null)}function gc(e){for(var t=e;t!==null;){if(t.tag===13){var a=t.memoizedState;if(a!==null&&(a=a.dehydrated,a===null||y1(a)||S1(a)))return t}else if(t.tag===19&&t.memoizedProps.revealOrder!=="independent"){if((t.flags&128)!==0)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}function Ge(){var e=X;Yl===null?Yl=[e]:Yl.push(e)}function O(){var e=X;if(Yl!==null&&(Ln++,Yl[Ln]!==e)){var t=J(Fe);if(!HL.has(t)&&(HL.add(t),Yl!==null)){for(var a="",l=0;l<=Ln;l++){var n=Yl[l],r=l===Ln?e:n;for(n=l+1+". "+n;30>n.length;)n+=" ";n+=r+`
`,a+=n}console.error(`React has detected a change in the order of Hooks called by %s. This will lead to bugs and errors if not fixed. For more information, read the Rules of Hooks: https://react.dev/link/rules-of-hooks

   Previous render            Next render
   ------------------------------------------------------
%s   ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
`,t,a)}}}function wi(e){e===void 0||e===null||ta(e)||console.error("%s received a final argument that is not an array (instead, received `%s`). When specified, the final argument must be an array.",X,typeof e)}function Mc(){var e=J(Fe);LL.has(e)||(LL.add(e),console.error("ReactDOM.useFormState has been renamed to React.useActionState. Please update %s to use React.useActionState.",e))}function vt(){throw Error(`Invalid hook call. Hooks can only be called inside of the body of a function component. This could happen for one of the following reasons:
1. You might have mismatching versions of React and the renderer (such as React DOM)
2. You might be breaking the Rules of Hooks
3. You might have more than one copy of React in the same app
See https://react.dev/link/invalid-hook-call for tips about how to debug and fix this problem.`)}function ap(e,t){if(Is)return!1;if(t===null)return console.error("%s received a final argument during this render, but not during the previous render. Even though the final argument is optional, its type cannot change between renders.",X),!1;e.length!==t.length&&console.error(`The final argument passed to %s changed size between renders. The order and size of this array must remain constant.

Previous: %s
Incoming: %s`,X,"["+t.join(", ")+"]","["+e.join(", ")+"]");for(var a=0;a<t.length&&a<e.length;a++)if(!Ga(e[a],t[a]))return!1;return!0}function lp(e,t,a,l,n,r){if(Pn=r,Fe=t,Yl=e!==null?e._debugHookTypes:null,Ln=-1,Is=e!==null&&e.type!==t.type,Object.prototype.toString.call(a)==="[object AsyncFunction]"||Object.prototype.toString.call(a)==="[object AsyncGeneratorFunction]")r=J(Fe),Gh.has(r)||(Gh.add(r),console.error("%s is an async Client Component. Only Server Components can be async at the moment. This error is often caused by accidentally adding `'use client'` to a module that was originally written for the server.",r===null?"An unknown Component":"<"+r+">"));t.memoizedState=null,t.updateQueue=null,t.lanes=0,v.H=e!==null&&e.memoizedState!==null?Oh:Yl!==null?IL:wh,ri=r=(t.mode&Ea)!==me;var d=Jh(a,l,n);if(ri=!1,S0&&(d=op(t,a,l,n)),r){$t(!0);try{d=op(t,a,l,n)}finally{$t(!1)}}return GB(e,t),d}function GB(e,t){t._debugHookTypes=Yl,t.dependencies===null?qo!==null&&(t.dependencies={lanes:0,firstContext:null,_debugThenableState:qo}):t.dependencies._debugThenableState=qo;var a=qo;if(li!==null&&xB(li,t)&&(a!==null||Ku===null||Xh||(Xh=!0,console.error(Ku)),Ku=li=null),v.H=Zu,a=ft!==null&&ft.next!==null,Pn=0,Yl=X=Vt=ft=Fe=null,Ln=-1,e!==null&&(e.flags&1206910976)!==(t.flags&1206910976)&&console.error("Internal React error: Expected static flag was missing. Please notify the React team."),_u=!1,Ls=0,qo=null,a)throw Error("Rendered fewer hooks than expected. This may be caused by an accidental early return statement.");e===null||Ot||(e=e.dependencies,e!==null&&Ec(e)&&(Ot=!0)),Bs?(Bs=!1,e=!0):e=!1,e&&(t=J(t)||"Unknown",PL.has(t)||Gh.has(t)||(PL.add(t),console.error("`use` was called from inside a try/catch block. This is not allowed and can lead to unexpected behavior. To handle errors triggered by `use`, wrap your component in a error boundary.")))}function op(e,t,a,l){Fe=e;var n=0;do{if(S0&&(qo=null),Ls=0,S0=!1,n>=pR)throw Error("Too many re-renders. React limits the number of renders to prevent an infinite loop.");if(n+=1,Is=!1,Vt=ft=null,e.updateQueue!=null){var r=e.updateQueue;r.lastEffect=null,r.events=null,r.stores=null,r.memoCache!=null&&(r.memoCache.index=0)}Ln=-1,v.H=EL,r=Jh(t,a,l)}while(S0);return r}function t4(){var e=v.H,t=e.useState()[0];return t=typeof t.then==="function"?md(t):t,e=e.useState()[0],(ft!==null?ft.memoizedState:null)!==e&&(Fe.flags|=1024),t}function np(){var e=Vu!==0;return Vu=0,e}function rp(e,t,a){t.updateQueue=e.updateQueue,t.flags=(t.mode&eo)!==me?t.flags&-805308421:t.flags&-2053,e.lanes&=~a}function ip(e){if(_u){for(e=e.memoizedState;e!==null;){var t=e.queue;t!==null&&(t.pending=null),e=e.next}_u=!1}Pn=0,Yl=Vt=ft=Fe=null,Ln=-1,X=null,S0=!1,Ls=Vu=0,qo=null}function ga(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return Vt===null?Fe.memoizedState=Vt=e:Vt=Vt.next=e,Vt}function dt(){if(ft===null){var e=Fe.alternate;e=e!==null?e.memoizedState:null}else e=ft.next;var t=Vt===null?Fe.memoizedState:Vt.next;if(t!==null)Vt=t,ft=e;else{if(e===null){if(Fe.alternate===null)throw Error("Update hook called on initial render. This is likely a bug in React. Please file an issue.");throw Error("Rendered more hooks than during the previous render.")}ft=e,e={memoizedState:ft.memoizedState,baseState:ft.baseState,baseQueue:ft.baseQueue,queue:ft.queue,next:null},Vt===null?Fe.memoizedState=Vt=e:Vt=Vt.next=e}return Vt}function Xc(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function md(e){var t=Ls;return Ls+=1,qo===null&&(qo=FB()),e=RB(qo,e,t,Fe),t=Fe,(Vt===null?t.memoizedState:Vt.next)===null&&(t=t.alternate,v.H=t!==null&&t.memoizedState!==null?Oh:wh),e}function jn(e){if(e!==null&&typeof e==="object"){if(typeof e.then==="function")return md(e);if(e.$$typeof===wF)return;if(e.$$typeof===kl)return mt(e)}throw Error("An unsupported type was passed to use(): "+String(e))}function Gr(e){var t=null,a=Fe.updateQueue;if(a!==null&&(t=a.memoCache),t==null){var l=Fe.alternate;l!==null&&(l=l.updateQueue,l!==null&&(l=l.memoCache,l!=null&&(t={data:l.data.map(function(n){return n.slice()}),index:0})))}if(t==null&&(t={data:[],index:0}),a===null&&(a=Xc(),Fe.updateQueue=a),a.memoCache=t,a=t.data[t.index],a===void 0||Is)for(a=t.data[t.index]=Array(e),l=0;l<e;l++)a[l]=GF;else a.length!==e&&console.error("Expected a constant size argument for each invocation of useMemoCache. The previous cache was allocated with size %s but size %s was requested.",a.length,e);return t.index++,a}function _l(e,t){return typeof t==="function"?t(e):t}function dp(e,t,a){var l=ga();if(a!==void 0){var n=a(t);if(ri){$t(!0);try{a(t)}finally{$t(!1)}}}else n=t;return l.memoizedState=l.baseState=n,e={pending:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:n},l.queue=e,e=e.dispatch=r4.bind(null,Fe,e),[l.memoizedState,e]}function Oi(e){var t=dt();return sp(t,ft,e)}function sp(e,t,a){var l=e.queue;if(l===null)throw Error("Should have a queue. You are likely calling Hooks conditionally, which is not allowed. (https://react.dev/link/invalid-hook-call)");l.lastRenderedReducer=a;var n=e.baseQueue,r=l.pending;if(r!==null){if(n!==null){var d=n.next;n.next=r.next,r.next=d}t.baseQueue!==n&&console.error("Internal error: Expected work-in-progress queue to be a clone. This is a bug in React."),t.baseQueue=n=r,l.pending=null}if(r=e.baseState,n===null)e.memoizedState=r;else{t=n.next;var s=d=null,p=null,b=t,P=!1;do{var F=b.lane&-536870913;if(F!==b.lane?(ye&F)===F:(Pn&F)===F){var C=b.revertLane;if(C===0)p!==null&&(p=p.next={lane:0,revertLane:0,gesture:null,action:b.action,hasEagerState:b.hasEagerState,eagerState:b.eagerState,next:null}),F===$r&&(P=!0);else if((Pn&C)===C){b=b.next,C===$r&&(P=!0);continue}else F={lane:0,revertLane:b.revertLane,gesture:null,action:b.action,hasEagerState:b.hasEagerState,eagerState:b.eagerState,next:null},p===null?(s=p=F,d=r):p=p.next=F,Fe.lanes|=C,br|=C;F=b.action,ri&&a(r,F),r=b.hasEagerState?b.eagerState:a(r,F)}else C={lane:F,revertLane:b.revertLane,gesture:b.gesture,action:b.action,hasEagerState:b.hasEagerState,eagerState:b.eagerState,next:null},p===null?(s=p=C,d=r):p=p.next=C,Fe.lanes|=F,br|=F;b=b.next}while(b!==null&&b!==t);if(p===null?d=r:p.next=s,!Ga(r,e.memoizedState)&&(Ot=!0,P&&(a=C0,a!==null)))throw a;e.memoizedState=r,e.baseState=d,e.baseQueue=p,l.lastRenderedState=r}return n===null&&(l.lanes=0),[e.memoizedState,l.dispatch]}function Cd(e){var t=dt(),a=t.queue;if(a===null)throw Error("Should have a queue. You are likely calling Hooks conditionally, which is not allowed. (https://react.dev/link/invalid-hook-call)");a.lastRenderedReducer=e;var{dispatch:l,pending:n}=a,r=t.memoizedState;if(n!==null){a.pending=null;var d=n=n.next;do r=e(r,d.action),d=d.next;while(d!==n);Ga(r,t.memoizedState)||(Ot=!0),t.memoizedState=r,t.baseQueue===null&&(t.baseState=r),a.lastRenderedState=r}return[r,l]}function cp(e,t,a){var l=Fe,n=ga();if(Xe){if(a===void 0)throw Error("Missing getServerSnapshot, which is required for server-rendered content. Will revert to client rendering.");var r=a();y0||r===a()||(console.error("The result of getServerSnapshot should be cached to avoid an infinite loop"),y0=!0)}else{if(r=t(),y0||(a=t(),Ga(r,a)||(console.error("The result of getSnapshot should be cached to avoid an infinite loop"),y0=!0)),Bt===null)throw Error("Expected a work-in-progress root. This is a bug in React. Please file an issue.");(ye&127)!==0||wB(l,t,r)}return n.memoizedState=r,a={value:r,getSnapshot:t},n.queue=a,Yc(UB.bind(null,l,a,e),[e]),l.flags|=2048,zi(vl|Ca,{destroy:void 0},OB.bind(null,l,a,r,t),null),r}function qc(e,t,a){var l=Fe,n=dt(),r=Xe;if(r){if(a===void 0)throw Error("Missing getServerSnapshot, which is required for server-rendered content. Will revert to client rendering.");a=a()}else if(a=t(),!y0){var d=t();Ga(a,d)||(console.error("The result of getSnapshot should be cached to avoid an infinite loop"),y0=!0)}if(d=!Ga((ft||n).memoizedState,a))n.memoizedState=a,Ot=!0;n=n.queue;var s=UB.bind(null,l,n,e);if(_a(2048,Ca,s,[e]),e=n.getSnapshot!==t||d||Vt!==null&&(Vt.memoizedState.tag&vl)!==Ps,zi(e?vl|Ca:Ca,{destroy:void 0},OB.bind(null,l,n,a,t),null),e){if(l.flags|=2048,Bt===null)throw Error("Expected a work-in-progress root. This is a bug in React. Please file an issue.");r||(Pn&127)!==0||wB(l,t,a)}return a}function wB(e,t,a){e.flags|=16384,e={getSnapshot:t,value:a},t=Fe.updateQueue,t===null?(t=Xc(),Fe.updateQueue=t,t.stores=[e]):(a=t.stores,a===null?t.stores=[e]:a.push(e))}function OB(e,t,a,l){t.value=a,t.getSnapshot=l,zB(t)&&KB(e)}function UB(e,t,a){return a(function(){zB(t)&&(Bo(2,"updateSyncExternalStore()",e),KB(e))})}function zB(e){var t=e.getSnapshot;e=e.value;try{var a=t();return!Ga(e,a)}catch(l){return!0}}function KB(e){var t=La(e,2);t!==null&&Mt(t,e,2)}function up(e){var t=ga();if(typeof e==="function"){var a=e;if(e=a(),ri){$t(!0);try{a()}finally{$t(!1)}}}return t.memoizedState=t.baseState=e,t.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:_l,lastRenderedState:e},t}function $p(e){e=up(e);var t=e.queue,a=$A.bind(null,Fe,t);return t.dispatch=a,[e.memoizedState,a]}function Dp(e){var t=ga();t.memoizedState=t.baseState=e;var a={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return t.queue=a,t=Fp.bind(null,Fe,!0,a),a.dispatch=t,[e,t]}function jB(e,t){var a=dt();return _B(a,ft,e,t)}function _B(e,t,a,l){return e.baseState=a,sp(e,ft,typeof l==="function"?l:_l)}function VB(e,t){var a=dt();if(ft!==null)return _B(a,ft,e,t);return a.baseState=e,[e,a.queue.dispatch]}function a4(e,t,a,l,n){if(Kc(e))throw Error("Cannot update action state while rendering.");if(e=t.action,e!==null){var r={payload:n,action:e,next:null,isTransition:!0,status:"pending",value:null,reason:null,listeners:[],then:function(d){r.listeners.push(d)}};v.T!==null?a(!0):r.isTransition=!1,l(r),a=t.pending,a===null?(r.next=t.pending=r,ZB(t,r)):(r.next=a.next,t.pending=a.next=r)}}function ZB(e,t){var{action:a,payload:l}=t,n=e.state;if(t.isTransition){var r=v.T,d={};d.types=r!==null?r.types:null,d._updatedFibers=new Set,v.T=d;try{var s=a(n,l),p=v.S;p!==null&&p(d,s),kB(e,t,s)}catch(b){pp(e,t,b)}finally{r!==null&&d.types!==null&&(r.types!==null&&r.types!==d.types&&console.error("We expected inner Transitions to have transferred the outer types set and that you cannot add to the outer Transition while inside the inner.This is a bug in React."),r.types=d.types),v.T=r,r===null&&d._updatedFibers&&(e=d._updatedFibers.size,d._updatedFibers.clear(),10<e&&console.warn("Detected a large number of updates inside startTransition. If this is due to a subscription please re-write it to use React provided hooks. Otherwise concurrent mode guarantees are off the table."))}}else try{d=a(n,l),kB(e,t,d)}catch(b){pp(e,t,b)}}function kB(e,t,a){a!==null&&typeof a==="object"&&typeof a.then==="function"?(v.asyncTransitions++,a.then(zc,zc),a.then(function(l){WB(e,t,l)},function(l){return pp(e,t,l)}),t.isTransition||console.error("An async function with useActionState was called outside of a transition. This is likely not what you intended (for example, isPending will not update correctly). Either call the returned function inside startTransition, or pass it to an `action` or `formAction` prop.")):WB(e,t,a)}function WB(e,t,a){t.status="fulfilled",t.value=a,eA(t),e.state=a,t=e.pending,t!==null&&(a=t.next,a===t?e.pending=null:(a=a.next,t.next=a,ZB(e,a)))}function pp(e,t,a){var l=e.pending;if(e.pending=null,l!==null){l=l.next;do t.status="rejected",t.reason=a,eA(t),t=t.next;while(t!==l)}e.action=null}function eA(e){e=e.listeners;for(var t=0;t<e.length;t++)(0,e[t])()}function tA(e,t){return t}function Ui(e,t){if(Xe){var a=Bt.formState;if(a!==null){e:{var l=Fe;if(Xe){if(Ht){t:{var n=Ht;for(var r=ql;n.nodeType!==8;){if(!r){n=null;break t}if(n=Bl(n.nextSibling),n===null){n=null;break t}}r=n.data,n=r===hb||r===dI?n:null}if(n){Ht=Bl(n.nextSibling),l=n.data===hb;break e}}vn(l)}l=!1}l&&(t=a[0])}}return a=ga(),a.memoizedState=a.baseState=t,l={pending:null,lanes:0,dispatch:null,lastRenderedReducer:tA,lastRenderedState:t},a.queue=l,a=$A.bind(null,Fe,l),l.dispatch=a,l=up(!1),r=Fp.bind(null,Fe,!1,l.queue),l=ga(),n={state:t,dispatch:null,action:e,pending:null},l.queue=n,a=a4.bind(null,Fe,n,r,a),n.dispatch=a,l.memoizedState=e,[t,a,!1]}function Nc(e){var t=dt();return aA(t,ft,e)}function aA(e,t,a){if(t=sp(e,t,tA)[0],e=Oi(_l)[0],typeof t==="object"&&t!==null&&typeof t.then==="function")try{var l=md(t)}catch(d){if(d===F0)throw Uu;throw d}else l=t;t=dt();var n=t.queue,r=n.dispatch;return a!==t.memoizedState&&(Fe.flags|=2048,zi(vl|Ca,{destroy:void 0},l4.bind(null,n,a),null)),[l,r,e]}function l4(e,t){e.action=t}function vc(e){var t=dt(),a=ft;if(a!==null)return aA(t,a,e);dt(),t=t.memoizedState,a=dt();var l=a.queue.dispatch;return a.memoizedState=e,[t,l,!1]}function zi(e,t,a,l){return e={tag:e,create:a,deps:l,inst:t,next:null},t=Fe.updateQueue,t===null&&(t=Xc(),Fe.updateQueue=t),a=t.lastEffect,a===null?t.lastEffect=e.next=e:(l=a.next,a.next=e,e.next=l,t.lastEffect=e),e}function hp(e){var t=ga();return e={current:e},t.memoizedState=e}function wr(e,t,a,l){var n=ga();Fe.flags|=e,n.memoizedState=zi(vl|t,{destroy:void 0},a,l===void 0?null:l)}function _a(e,t,a,l){var n=dt();l=l===void 0?null:l;var r=n.memoizedState.inst;ft!==null&&l!==null&&ap(l,ft.memoizedState.deps)?n.memoizedState=zi(t,r,a,l):(Fe.flags|=e,n.memoizedState=zi(vl|t,r,a,l))}function Yc(e,t){(Fe.mode&eo)!==me?wr(545261568,Ca,e,t):wr(8390656,Ca,e,t)}function o4(e){Fe.flags|=4;var t=Fe.updateQueue;if(t===null)t=Xc(),Fe.updateQueue=t,t.events=[e];else{var a=t.events;a===null?t.events=[e]:a.push(e)}}function bp(e){var t=ga(),a={impl:e};return t.memoizedState=a,function(){if((ke&la)!==Da)throw Error("A function wrapped in useEffectEvent can't be called during rendering.");return a.impl.apply(void 0,arguments)}}function Gc(e){var t=dt().memoizedState;return o4({ref:t,nextImpl:e}),function(){if((ke&la)!==Da)throw Error("A function wrapped in useEffectEvent can't be called during rendering.");return t.impl.apply(void 0,arguments)}}function fp(e,t){var a=4194308;return(Fe.mode&eo)!==me&&(a|=268435456),wr(a,Pl,e,t)}function lA(e,t){if(typeof t==="function"){e=e();var a=t(e);return function(){typeof a==="function"?a():t(null)}}if(t!==null&&t!==void 0)return t.hasOwnProperty("current")||console.error("Expected useImperativeHandle() first argument to either be a ref callback or React.createRef() object. Instead received: %s.","an object with keys {"+Object.keys(t).join(", ")+"}"),e=e(),t.current=e,function(){t.current=null}}function Bp(e,t,a){typeof t!=="function"&&console.error("Expected useImperativeHandle() second argument to be a function that creates a handle. Instead received: %s.",t!==null?typeof t:"null"),a=a!==null&&a!==void 0?a.concat([e]):null;var l=4194308;(Fe.mode&eo)!==me&&(l|=268435456),wr(l,Pl,lA.bind(null,t,e),a)}function wc(e,t,a){typeof t!=="function"&&console.error("Expected useImperativeHandle() second argument to be a function that creates a handle. Instead received: %s.",t!==null?typeof t:"null"),a=a!==null&&a!==void 0?a.concat([e]):null,_a(4,Pl,lA.bind(null,t,e),a)}function Ap(e,t){return ga().memoizedState=[e,t===void 0?null:t],e}function Oc(e,t){var a=dt();t=t===void 0?null:t;var l=a.memoizedState;if(t!==null&&ap(t,l[1]))return l[0];return a.memoizedState=[e,t],e}function Hp(e,t){var a=ga();t=t===void 0?null:t;var l=e();if(ri){$t(!0);try{e()}finally{$t(!1)}}return a.memoizedState=[l,t],l}function Uc(e,t){var a=dt();t=t===void 0?null:t;var l=a.memoizedState;if(t!==null&&ap(t,l[1]))return l[0];if(l=e(),ri){$t(!0);try{e()}finally{$t(!1)}}return a.memoizedState=[l,t],l}function Pp(e,t){var a=ga();return Lp(a,e,t)}function oA(e,t){var a=dt();return rA(a,ft.memoizedState,e,t)}function nA(e,t){var a=dt();return ft===null?Lp(a,e,t):rA(a,ft.memoizedState,e,t)}function Lp(e,t,a){if(a===void 0||(Pn&1073741824)!==0&&(ye&261930)===0)return e.memoizedState=t;return e.memoizedState=a,e=BH(),Fe.lanes|=e,br|=e,a}function rA(e,t,a,l){if(Ga(a,t))return a;if(pr.current!==null)return e=Lp(e,a,l),Ga(e,t)||(Ot=!0),e;if((Pn&106)===0||(Pn&1073741824)!==0&&(ye&261930)===0)return Ot=!0,e.memoizedState=a;return e=BH(),Fe.lanes|=e,br|=e,t}function zc(){v.asyncTransitions--}function iA(e,t,a,l,n){var r=it.p;it.p=r!==0&&r<Wl?r:Wl;var d=v.T,s={};s.types=d!==null?d.types:null,s._updatedFibers=new Set,v.T=s,Fp(e,!1,t,a);try{var p=n(),b=v.S;if(b!==null&&b(s,p),p!==null&&typeof p==="object"&&typeof p.then==="function"){v.asyncTransitions++,p.then(zc,zc);var P=WC(p,l);Fd(e,t,P,bl(e))}else Fd(e,t,l,bl(e))}catch(F){Fd(e,t,{then:function(){},status:"rejected",reason:F},bl(e))}finally{it.p=r,d!==null&&s.types!==null&&(d.types!==null&&d.types!==s.types&&console.error("We expected inner Transitions to have transferred the outer types set and that you cannot add to the outer Transition while inside the inner.This is a bug in React."),d.types=s.types),v.T=d,d===null&&s._updatedFibers&&(e=s._updatedFibers.size,s._updatedFibers.clear(),10<e&&console.warn("Detected a large number of updates inside startTransition. If this is due to a subscription please re-write it to use React provided hooks. Otherwise concurrent mode guarantees are off the table."))}}function Ip(e,t,a,l){if(e.tag!==5)throw Error("Expected the form instance to be a HostComponent. This is a bug in React.");var n=dA(e).queue;ZC(e),iA(e,n,t,Ai,a===null?y:function(){return sA(e),a(l)})}function dA(e){var t=e.memoizedState;if(t!==null)return t;t={memoizedState:Ai,baseState:Ai,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:_l,lastRenderedState:Ai},next:null};var a={};return t.next={memoizedState:a,baseState:a,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:_l,lastRenderedState:a},next:null},e.memoizedState=t,e=e.alternate,e!==null&&(e.memoizedState=t),t}function sA(e){v.T===null&&console.error("requestFormReset was called outside a transition or action. To fix, move to an action, or wrap with startTransition.");var t=dA(e);t.next===null&&(t=e.alternate.memoizedState),Fd(e,t.next.queue,{},bl(e))}function Ep(){var e=up(!1);return e=iA.bind(null,Fe,e.queue,!0,!1),ga().memoizedState=e,[!1,e]}function cA(){var e=Oi(_l)[0],t=dt().memoizedState;return[typeof e==="boolean"?e:md(e),t]}function uA(){var e=Cd(_l)[0],t=dt().memoizedState;return[typeof e==="boolean"?e:md(e),t]}function Or(){return mt(z0)}function mp(){var e=ga(),t=Bt.identifierPrefix;if(Xe){var a=fn,l=bn;a=(l&~(1<<32-qa(l)-1)).toString(32)+a,t="_"+t+"R_"+a,a=Vu++,0<a&&(t+="H"+a.toString(32)),t+="_"}else a=DR++,t="_"+t+"r_"+a.toString(32)+"_";return e.memoizedState=t}function Cp(){return ga().memoizedState=n4.bind(null,Fe)}function n4(e,t){for(var a=e.return;a!==null;){switch(a.tag){case 24:case 3:var l=bl(a),n=On(l),r=Un(a,n,l);r!==null&&(Bo(l,"refresh()",e),Mt(r,a,l),Pd(r,a,l)),e=UD(),t!==null&&t!==void 0&&r!==null&&console.error("The seed argument is not enabled outside experimental channels."),n.payload={cache:e};return}a=a.return}}function r4(e,t,a){var l=arguments;typeof l[3]==="function"&&console.error("State updates from the useState() and useReducer() Hooks don't support the second callback argument. To execute a side effect after rendering, declare it in the component body with useEffect()."),l=bl(e);var n={lane:l,revertLane:0,gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null};Kc(e)?DA(t,n):(n=MD(e,t,n,l),n!==null&&(Bo(l,"dispatch()",e),Mt(n,e,l),pA(n,t,l)))}function $A(e,t,a){var l=arguments;typeof l[3]==="function"&&console.error("State updates from the useState() and useReducer() Hooks don't support the second callback argument. To execute a side effect after rendering, declare it in the component body with useEffect()."),l=bl(e),Fd(e,t,a,l)&&Bo(l,"setState()",e)}function Fd(e,t,a,l){var n={lane:l,revertLane:0,gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null};if(Kc(e))DA(t,n);else{var r=e.alternate;if(e.lanes===0&&(r===null||r.lanes===0)&&(r=t.lastRenderedReducer,r!==null)){var d=v.H;v.H=oo;try{var s=t.lastRenderedState,p=r(s,a);if(n.hasEagerState=!0,n.eagerState=p,Ga(p,s))return bc(e,t,n,0),Bt===null&&hc(),!1}catch(b){}finally{v.H=d}}if(a=MD(e,t,n,l),a!==null)return Mt(a,e,l),pA(a,t,l),!0}return!1}function Fp(e,t,a,l){if(v.T===null&&$r===0&&console.error("An optimistic state update occurred outside a transition or action. To fix, move the update to an action, or wrap with startTransition."),l={lane:2,revertLane:f1(),gesture:null,action:l,hasEagerState:!1,eagerState:null,next:null},Kc(e)){if(t)throw Error("Cannot update optimistic state while rendering.");console.error("Cannot call startTransition while rendering.")}else t=MD(e,a,l,2),t!==null&&(Bo(2,"setOptimistic()",e),Mt(t,e,2))}function Kc(e){var t=e.alternate;return e===Fe||t!==null&&t===Fe}function DA(e,t){S0=_u=!0;var a=e.pending;a===null?t.next=t:(t.next=a.next,a.next=t),e.pending=t}function pA(e,t,a){if((a&4194048)!==0){var l=t.lanes;l&=e.pendingLanes,a|=l,t.lanes=a,oe(e,a)}}function Tp(e){if(e!==null&&typeof e!=="function"){var t=String(e);gL.has(t)||(gL.add(t),console.error("Expected the last optional `callback` argument to be a function. Instead received: %s.",e))}}function Rp(e,t,a,l){var n=e.memoizedState,r=a(l,n);if(e.mode&Ea){$t(!0);try{r=a(l,n)}finally{$t(!1)}}r===void 0&&(t=$e(t)||"Component",SL.has(t)||(SL.add(t),console.error("%s.getDerivedStateFromProps(): A valid state object (or null) must be returned. You have returned undefined.",t))),n=r===null||r===void 0?n:ge({},n,r),e.memoizedState=n,e.lanes===0&&(e.updateQueue.baseState=n)}function hA(e,t,a,l,n,r,d){var s=e.stateNode;if(typeof s.shouldComponentUpdate==="function"){if(a=s.shouldComponentUpdate(l,r,d),e.mode&Ea){$t(!0);try{a=s.shouldComponentUpdate(l,r,d)}finally{$t(!1)}}return a===void 0&&console.error("%s.shouldComponentUpdate(): Returned undefined instead of a boolean value. Make sure to return true or false.",$e(t)||"Component"),a}return t.prototype&&t.prototype.isPureReactComponent?!bd(a,l)||!bd(n,r):!0}function bA(e,t,a,l){var n=t.state;typeof t.componentWillReceiveProps==="function"&&t.componentWillReceiveProps(a,l),typeof t.UNSAFE_componentWillReceiveProps==="function"&&t.UNSAFE_componentWillReceiveProps(a,l),t.state!==n&&(e=J(e)||"Component",CL.has(e)||(CL.add(e),console.error("%s.componentWillReceiveProps(): Assigning directly to this.state is deprecated (except inside a component's constructor). Use setState instead.",e)),Uh.enqueueReplaceState(t,t.state,null))}function Ur(e,t){var a=t;if("ref"in t){a={};for(var l in t)l!=="ref"&&(a[l]=t[l])}if(e=e.defaultProps){a===t&&(a=ge({},a));for(var n in e)a[n]===void 0&&(a[n]=e[n])}return a}function fA(e){Ah(e),console.warn(`%s

%s
`,x0?"An error occurred in the <"+x0+"> component.":"An error occurred in one of your React components.",`Consider adding an error boundary to your tree to customize error handling behavior.
Visit https://react.dev/link/error-boundaries to learn more about error boundaries.`)}function BA(e){var t=x0?"The above error occurred in the <"+x0+"> component.":"The above error occurred in one of your React components.",a="React will try to recreate this component tree from scratch using the error boundary you provided, "+((zh||"Anonymous")+".");if(typeof e==="object"&&e!==null&&typeof e.environmentName==="string"){var l=e.environmentName;e=[`%o

%s

%s
`,e,t,a].slice(0),typeof e[0]==="string"?e.splice(0,1,BI+" "+e[0],AI,T$+l+T$,HI):e.splice(0,0,BI,AI,T$+l+T$,HI),e.unshift(console),l=gR.apply(console.error,e),l()}else console.error(`%o

%s

%s
`,e,t,a)}function AA(e){Ah(e)}function jc(e,t){try{x0=t.source?J(t.source):null,zh=null;var a=t.value;if(v.actQueue!==null)v.thrownErrors.push(a);else{var l=e.onUncaughtError;l(a,{componentStack:t.stack})}}catch(n){setTimeout(function(){throw n})}}function HA(e,t,a){try{x0=a.source?J(a.source):null,zh=J(t);var l=e.onCaughtError;l(a.value,{componentStack:a.stack,errorBoundary:t.tag===1?t.stateNode:null})}catch(n){setTimeout(function(){throw n})}}function yp(e,t,a){return a=On(a),a.tag=Nh,a.payload={element:null},a.callback=function(){te(t.source,jc,e,t)},a}function Sp(e){return e=On(e),e.tag=Nh,e}function xp(e,t,a,l){var n=a.type.getDerivedStateFromError;if(typeof n==="function"){var r=l.value;e.payload=function(){return n(r)},e.callback=function(){$B(a),te(l.source,HA,t,a,l)}}var d=a.stateNode;d!==null&&typeof d.componentDidCatch==="function"&&(e.callback=function(){$B(a),te(l.source,HA,t,a,l),typeof n!=="function"&&(Br===null?Br=new Set([this]):Br.add(this)),sR(this,l),typeof n==="function"||(a.lanes&2)===0&&console.error("%s: Error boundaries should implement getDerivedStateFromError(). In that method, return a state update to display an error message or fallback UI.",J(a)||"Unknown")})}function i4(e,t,a,l,n){if(a.flags|=32768,Qo&&gd(e,n),l!==null&&typeof l==="object"&&typeof l.then==="function"){if(t=a.alternate,t!==null&&Nr(t,a,n,!0),Xe&&(Mo=!0),a=fa.current,a!==null){switch(a.tag){case 31:case 13:case 19:return ma===null?du():a.alternate===null&&Rt===In&&(Rt=l$),a.flags&=-257,a.flags|=65536,a.lanes=n,l===zu?a.flags|=16384:(t=a.updateQueue,t===null?a.updateQueue=new Set([l]):t.add(l),D1(e,l,n)),!1;case 22:return a.flags|=65536,l===zu?a.flags|=16384:(t=a.updateQueue,t===null?(t={transitions:null,markerInstances:null,retryQueue:new Set([l])},a.updateQueue=t):(a=t.retryQueue,a===null?t.retryQueue=new Set([l]):a.add(l)),D1(e,l,n)),!1}throw Error("Unexpected Suspense handler tag ("+a.tag+"). This is a bug in React.")}return D1(e,l,n),du(),!1}if(Xe)return Mo=!0,t=fa.current,t!==null?(t.tag===19&&console.error("SuspenseList should never catch while hydrating. This is a bug in React."),(t.flags&65536)===0&&(t.flags|=256),t.flags|=65536,t.lanes=n,l!==mh&&fd($l(Error("There was an error while hydrating but React was able to recover by instead client rendering from the nearest Suspense boundary.",{cause:l}),a))):(l!==mh&&fd($l(Error("There was an error while hydrating but React was able to recover by instead client rendering the entire root.",{cause:l}),a)),e=e.current.alternate,e.flags|=65536,n&=-n,e.lanes|=n,l=$l(l,a),n=yp(e.stateNode,l,n),Jc(e,n),Rt!==hr&&(Rt=di)),!1;var r=$l(Error("There was an error during concurrent rendering but React was able to recover by instead synchronously rendering the entire root.",{cause:l}),a);if(Ss===null?Ss=[r]:Ss.push(r),Rt!==hr&&(Rt=di),t===null)return!0;l=$l(l,a),a=t;do{switch(a.tag){case 3:return a.flags|=65536,e=n&-n,a.lanes|=e,e=yp(a.stateNode,l,e),Jc(a,e),!1;case 1:if(t=a.type,r=a.stateNode,(a.flags&128)===0&&(typeof t.getDerivedStateFromError==="function"||r!==null&&typeof r.componentDidCatch==="function"&&(Br===null||!Br.has(r))))return a.flags|=65536,n&=-n,a.lanes|=n,n=Sp(n),xp(n,e,a,l),Jc(a,n),!1;break;case 22:if(a.memoizedState!==null)return a.flags|=65536,!1}a=a.return}while(a!==null);return!1}function ea(e,t,a,l){t.child=e===null?hL(t,null,a,l):ni(t,e.child,a,l)}function PA(e,t,a,l,n){a=a.render;var r=Yi(a);if(r!==a&&(a=r,e!==null&&(Ot=!0)),r=t.ref,"ref"in l){var d={};for(var s in l)s!=="ref"&&(d[s]=l[s])}else d=l;if(vr(t),l=lp(e,t,a,d,r,n),s=np(),e!==null&&!Ot)return rp(e,t,n),sn(e,t,n);return Xe&&s&&Ac(t),t.flags|=1,ea(e,t,l,n),t.child}function LA(e,t,a,l,n){if(e===null){var r=a.type;if(typeof r==="function"&&!XD(r)&&r.defaultProps===void 0&&a.compare===null)return a=Yi(r),t.tag=15,t.type=a,Jp(t,r),IA(e,t,a,l,n);return e=qD(a.type,null,l,t,t.mode,n),e.ref=t.ref,e.return=t,t.child=e}if(r=e.child,!vp(e,n)){var d=r.memoizedProps;if(a=a.compare,a=a!==null?a:bd,a(d,l)&&e.ref===t.ref)return sn(e,t,n)}return t.flags|=1,e=on(r,l),e.ref=t.ref,e.return=t,t.child=e}function IA(e,t,a,l,n){if(e!==null){var r=e.memoizedProps;if(bd(r,l)&&e.ref===t.ref&&t.type===e.type)if(Ot=!1,t.pendingProps=l=r,vp(e,n))(e.flags&131072)!==0&&(Ot=!0);else return t.lanes=e.lanes,sn(e,t,n)}return Qp(e,t,a,l,n)}function EA(e,t,a,l){var n=l.children,r=e!==null?e.memoizedState:null;if(e===null&&t.stateNode===null&&(t.stateNode={_visibility:ls,_pendingMarkers:null,_retryCache:null,_transitions:null}),l.mode==="hidden"){if((t.flags&128)!==0){if(r=r!==null?r.baseLanes|a:a,e!==null){l=t.child=e.child;for(n=0;l!==null;)n=n|l.lanes|l.childLanes,l=l.sibling;l=n&~r}else l=0,t.child=null;return mA(e,t,r,a,l)}if((a&536870912)!==0)t.memoizedState={baseLanes:0,cachePool:null},e!==null&&Tc(t,r!==null?r.cachePool:null),r!==null?vB(t,r):kD(t),YB(t);else return l=t.lanes=536870912,mA(e,t,r!==null?r.baseLanes|a:a,a,l)}else r!==null?(Tc(t,r.cachePool),vB(t,r),Kn(t),t.memoizedState=null):(e!==null&&Tc(t,null),kD(t),Kn(t));return ea(e,t,n,a),t.child}function Td(e,t){return e!==null&&e.tag===22||t.stateNode!==null||(t.stateNode={_visibility:ls,_pendingMarkers:null,_retryCache:null,_transitions:null}),t.sibling}function mA(e,t,a,l,n){var r=jD();return r=r===null?null:{parent:_t._currentValue,pool:r},t.memoizedState={baseLanes:a,cachePool:r},e!==null&&Tc(t,null),kD(t),YB(t),e!==null&&Nr(e,t,l,!0),t.childLanes=n,null}function _c(e,t){var a=t.hidden;return a!==void 0&&console.error(`<Activity> doesn't accept a hidden prop. Use mode="hidden" instead.
- <Activity %s>
+ <Activity %s>`,a===!0?"hidden":a===!1?"hidden={false}":"hidden={...}",a?'mode="hidden"':'mode="visible"'),t=Vc({mode:t.mode,children:t.children},e.mode),t.ref=e.ref,e.child=t,t.return=e,t}function CA(e,t,a){return ni(t,e.child,null,a),e=_c(t,t.pendingProps),e.flags|=2,hl(t),t.memoizedState=null,e}function d4(e,t,a){var l=t.pendingProps,n=(t.flags&128)!==0;if(t.flags&=-129,e===null){if(Xe){if(l.mode==="hidden")return e=_c(t,l),t.lanes=536870912,e.memoizedState={baseLanes:0,cachePool:null},Td(null,e);if(ep(t),(e=Ht)?(a=f2(e,ql),a=a!==null&&a.data===hi?a:null,a!==null&&(l={dehydrated:a,treeContext:fB(),retryLane:536870912,hydrationErrors:null},t.memoizedState=l,l=hB(a),l.return=t,t.child=l,sa=t,Ht=null)):a=null,a===null)throw Hc(t,e),vn(t);return t.lanes=536870912,null}return _c(t,l)}var r=e.memoizedState;if(r!==null){var d=r.dehydrated;if(ep(t),n)if(t.flags&256)t.flags&=-257,t=CA(e,t,a);else if(t.memoizedState!==null)t.child=e.child,t.flags|=128,t=null;else throw Error("Client rendering an Activity suspended it again. This is a bug in React.");else if(AB(),(a&536870912)!==0&&iu(t),Ot||Nr(e,t,a,!1),n=(a&e.childLanes)!==0,Ot||n){if(pr.current===null){if(l=Bt,l!==null&&(d=at(l,a),d!==0&&d!==r.retryLane))throw r.retryLane=d,La(e,d),Mt(l,e,d),Kh;du()}t=CA(e,t,a)}else e=r.treeContext,Ht=Bl(d.nextSibling),sa=t,Xe=!0,ir=null,Mo=!1,Hl=null,ql=!1,e!==null&&BB(t,e),t=_c(t,l),t.flags|=134221824;return t}return r=e.child,l={mode:l.mode,children:l.children},(a&536870912)!==0&&(a&e.lanes)!==0&&iu(t),e=on(r,l),e.ref=t.ref,t.child=e,e.return=t,e}function Ki(e,t){var a=t.ref;if(a===null)e!==null&&e.ref!==null&&(t.flags|=4194816);else{if(typeof a!=="function"&&typeof a!=="object")throw Error("Expected ref to be a function, an object returned by React.createRef(), or undefined/null.");if(e===null||e.ref!==a)t.flags|=4194816}}function Qp(e,t,a,l,n){if(a.prototype&&typeof a.prototype.render==="function"){var r=$e(a)||"Unknown";ML[r]||(console.error("The <%s /> component appears to have a render method, but doesn't extend React.Component. This is likely to cause errors. Change %s to extend React.Component instead.",r,r),ML[r]=!0)}if(t.mode&Ea&&lo.recordLegacyContextWarning(t,null),e===null&&(Jp(t,t.type),a.contextTypes&&(r=$e(a)||"Unknown",qL[r]||(qL[r]=!0,console.error("%s uses the legacy contextTypes API which was removed in React 19. Use React.createContext() with React.useContext() instead. (https://react.dev/link/legacy-context)",r)))),vr(t),a=lp(e,t,a,l,void 0,n),l=np(),e!==null&&!Ot)return rp(e,t,n),sn(e,t,n);return Xe&&l&&Ac(t),t.flags|=1,ea(e,t,a,n),t.child}function FA(e,t,a,l,n,r){if(vr(t),Ln=-1,Is=e!==null&&e.type!==t.type,t.updateQueue=null,a=op(t,l,a,n),GB(e,t),l=np(),e!==null&&!Ot)return rp(e,t,r),sn(e,t,r);return Xe&&l&&Ac(t),t.flags|=1,ea(e,t,a,r),t.child}function TA(e,t,a,l,n){switch(A(t)){case!1:var r=t.stateNode,d=new t.type(t.memoizedProps,r.context).state;r.updater.enqueueSetState(r,d,null);break;case!0:t.flags|=128,t.flags|=65536,r=Error("Simulated error coming from DevTools");var s=n&-n;if(t.lanes|=s,d=Bt,d===null)throw Error("Expected a work-in-progress root. This is a bug in React. Please file an issue.");s=Sp(s),xp(s,d,t,$l(r,t)),Jc(t,s)}if(vr(t),t.stateNode===null){if(d=rr,r=a.contextType,"contextType"in a&&r!==null&&(r===void 0||r.$$typeof!==kl)&&!JL.has(a)&&(JL.add(a),s=r===void 0?" However, it is set to undefined. This can be caused by a typo or by mixing up named and default imports. This can also happen due to a circular dependency, so try moving the createContext() call to a separate file.":typeof r!=="object"?" However, it is set to a "+typeof r+".":r.$$typeof===U1?" Did you accidentally pass the Context.Consumer instead?":" However, it is set to an object with keys {"+Object.keys(r).join(", ")+"}.",console.error("%s defines an invalid contextType. contextType should point to the Context object returned by React.createContext().%s",$e(a)||"Component",s)),typeof r==="object"&&r!==null&&(d=mt(r)),r=new a(l,d),t.mode&Ea){$t(!0);try{r=new a(l,d)}finally{$t(!1)}}if(d=t.memoizedState=r.state!==null&&r.state!==void 0?r.state:null,r.updater=Uh,t.stateNode=r,r._reactInternals=t,r._reactInternalInstance=mL,typeof a.getDerivedStateFromProps==="function"&&d===null&&(d=$e(a)||"Component",FL.has(d)||(FL.add(d),console.error("`%s` uses `getDerivedStateFromProps` but its initial state is %s. This is not recommended. Instead, define the initial state by assigning an object to `this.state` in the constructor of `%s`. This ensures that `getDerivedStateFromProps` arguments have a consistent shape.",d,r.state===null?"null":"undefined",d))),typeof a.getDerivedStateFromProps==="function"||typeof r.getSnapshotBeforeUpdate==="function"){var p=s=d=null;if(typeof r.componentWillMount==="function"&&r.componentWillMount.__suppressDeprecationWarning!==!0?d="componentWillMount":typeof r.UNSAFE_componentWillMount==="function"&&(d="UNSAFE_componentWillMount"),typeof r.componentWillReceiveProps==="function"&&r.componentWillReceiveProps.__suppressDeprecationWarning!==!0?s="componentWillReceiveProps":typeof r.UNSAFE_componentWillReceiveProps==="function"&&(s="UNSAFE_componentWillReceiveProps"),typeof r.componentWillUpdate==="function"&&r.componentWillUpdate.__suppressDeprecationWarning!==!0?p="componentWillUpdate":typeof r.UNSAFE_componentWillUpdate==="function"&&(p="UNSAFE_componentWillUpdate"),d!==null||s!==null||p!==null){r=$e(a)||"Component";var b=typeof a.getDerivedStateFromProps==="function"?"getDerivedStateFromProps()":"getSnapshotBeforeUpdate()";RL.has(r)||(RL.add(r),console.error(`Unsafe legacy lifecycles will not be called for components using new component APIs.

%s uses %s but also contains the following legacy lifecycles:%s%s%s

The above lifecycles should be removed. Learn more about this warning here:
https://react.dev/link/unsafe-component-lifecycles`,r,b,d!==null?`
  `+d:"",s!==null?`
  `+s:"",p!==null?`
  `+p:""))}}r=t.stateNode,d=$e(a)||"Component",r.render||(a.prototype&&typeof a.prototype.render==="function"?console.error("No `render` method found on the %s instance: did you accidentally return an object from the constructor?",d):console.error("No `render` method found on the %s instance: you may have forgotten to define `render`.",d)),!r.getInitialState||r.getInitialState.isReactClassApproved||r.state||console.error("getInitialState was defined on %s, a plain JavaScript class. This is only supported for classes created using React.createClass. Did you mean to define a state property instead?",d),r.getDefaultProps&&!r.getDefaultProps.isReactClassApproved&&console.error("getDefaultProps was defined on %s, a plain JavaScript class. This is only supported for classes created using React.createClass. Use a static property to define defaultProps instead.",d),r.contextType&&console.error("contextType was defined as an instance property on %s. Use a static property to define contextType instead.",d),a.childContextTypes&&!QL.has(a)&&(QL.add(a),console.error("%s uses the legacy childContextTypes API which was removed in React 19. Use React.createContext() instead. (https://react.dev/link/legacy-context)",d)),a.contextTypes&&!xL.has(a)&&(xL.add(a),console.error("%s uses the legacy contextTypes API which was removed in React 19. Use React.createContext() with static contextType instead. (https://react.dev/link/legacy-context)",d)),typeof r.componentShouldUpdate==="function"&&console.error("%s has a method called componentShouldUpdate(). Did you mean shouldComponentUpdate()? The name is phrased as a question because the function is expected to return a value.",d),a.prototype&&a.prototype.isPureReactComponent&&typeof r.shouldComponentUpdate<"u"&&console.error("%s has a method called shouldComponentUpdate(). shouldComponentUpdate should not be used when extending React.PureComponent. Please extend React.Component if shouldComponentUpdate is used.",$e(a)||"A pure component"),typeof r.componentDidUnmount==="function"&&console.error("%s has a method called componentDidUnmount(). But there is no such lifecycle method. Did you mean componentWillUnmount()?",d),typeof r.componentDidReceiveProps==="function"&&console.error("%s has a method called componentDidReceiveProps(). But there is no such lifecycle method. If you meant to update the state in response to changing props, use componentWillReceiveProps(). If you meant to fetch data or run side-effects or mutations after React has updated the UI, use componentDidUpdate().",d),typeof r.componentWillRecieveProps==="function"&&console.error("%s has a method called componentWillRecieveProps(). Did you mean componentWillReceiveProps()?",d),typeof r.UNSAFE_componentWillRecieveProps==="function"&&console.error("%s has a method called UNSAFE_componentWillRecieveProps(). Did you mean UNSAFE_componentWillReceiveProps()?",d),s=r.props!==l,r.props!==void 0&&s&&console.error("When calling super() in `%s`, make sure to pass up the same props that your component's constructor was passed.",d),r.defaultProps&&console.error("Setting defaultProps as an instance property on %s is not supported and will be ignored. Instead, define defaultProps as a static property on %s.",d,d),typeof r.getSnapshotBeforeUpdate!=="function"||typeof r.componentDidUpdate==="function"||TL.has(a)||(TL.add(a),console.error("%s: getSnapshotBeforeUpdate() should be used with componentDidUpdate(). This component defines getSnapshotBeforeUpdate() only.",$e(a))),typeof r.getDerivedStateFromProps==="function"&&console.error("%s: getDerivedStateFromProps() is defined as an instance method and will be ignored. Instead, declare it as a static method.",d),typeof r.getDerivedStateFromError==="function"&&console.error("%s: getDerivedStateFromError() is defined as an instance method and will be ignored. Instead, declare it as a static method.",d),typeof a.getSnapshotBeforeUpdate==="function"&&console.error("%s: getSnapshotBeforeUpdate() is defined as a static method and will be ignored. Instead, declare it as an instance method.",d),(s=r.state)&&(typeof s!=="object"||ta(s))&&console.error("%s.state: must be set to an object or null",d),typeof r.getChildContext==="function"&&typeof a.childContextTypes!=="object"&&console.error("%s.getChildContext(): childContextTypes must be defined in order to use getChildContext().",d),r=t.stateNode,r.props=l,r.state=t.memoizedState,r.refs={},VD(t),d=a.contextType,r.context=typeof d==="object"&&d!==null?mt(d):rr,r.state===l&&(d=$e(a)||"Component",yL.has(d)||(yL.add(d),console.error("%s: It is not recommended to assign props directly to state because updates to props won't be reflected in state. In most cases, it is better to use props directly.",d))),t.mode&Ea&&lo.recordLegacyContextWarning(t,r),lo.recordUnsafeLifecycleWarnings(t,r),r.state=t.memoizedState,d=a.getDerivedStateFromProps,typeof d==="function"&&(Rp(t,a,d,l),r.state=t.memoizedState),typeof a.getDerivedStateFromProps==="function"||typeof r.getSnapshotBeforeUpdate==="function"||typeof r.UNSAFE_componentWillMount!=="function"&&typeof r.componentWillMount!=="function"||(d=r.state,typeof r.componentWillMount==="function"&&r.componentWillMount(),typeof r.UNSAFE_componentWillMount==="function"&&r.UNSAFE_componentWillMount(),d!==r.state&&(console.error("%s.componentWillMount(): Assigning directly to this.state is deprecated (except inside a component's constructor). Use setState instead.",J(t)||"Component"),Uh.enqueueReplaceState(r,r.state,null)),Id(t,l,r,n),Ld(),r.state=t.memoizedState),typeof r.componentDidMount==="function"&&(t.flags|=4194308),(t.mode&eo)!==me&&(t.flags|=268435456),r=!0}else if(e===null){r=t.stateNode;var P=t.memoizedProps;s=Ur(a,P),r.props=s;var F=r.context;p=a.contextType,d=rr,typeof p==="object"&&p!==null&&(d=mt(p)),b=a.getDerivedStateFromProps,p=typeof b==="function"||typeof r.getSnapshotBeforeUpdate==="function",P=t.pendingProps!==P,p||typeof r.UNSAFE_componentWillReceiveProps!=="function"&&typeof r.componentWillReceiveProps!=="function"||(P||F!==d)&&bA(t,r,l,d),Dr=!1;var C=t.memoizedState;r.state=C,Id(t,l,r,n),Ld(),F=t.memoizedState,P||C!==F||Dr?(typeof b==="function"&&(Rp(t,a,b,l),F=t.memoizedState),(s=Dr||hA(t,a,s,l,C,F,d))?(p||typeof r.UNSAFE_componentWillMount!=="function"&&typeof r.componentWillMount!=="function"||(typeof r.componentWillMount==="function"&&r.componentWillMount(),typeof r.UNSAFE_componentWillMount==="function"&&r.UNSAFE_componentWillMount()),typeof r.componentDidMount==="function"&&(t.flags|=4194308),(t.mode&eo)!==me&&(t.flags|=268435456)):(typeof r.componentDidMount==="function"&&(t.flags|=4194308),(t.mode&eo)!==me&&(t.flags|=268435456),t.memoizedProps=l,t.memoizedState=F),r.props=l,r.state=F,r.context=d,r=s):(typeof r.componentDidMount==="function"&&(t.flags|=4194308),(t.mode&eo)!==me&&(t.flags|=268435456),r=!1)}else{r=t.stateNode,ZD(e,t),d=t.memoizedProps,p=Ur(a,d),r.props=p,b=t.pendingProps,C=r.context,F=a.contextType,s=rr,typeof F==="object"&&F!==null&&(s=mt(F)),P=a.getDerivedStateFromProps,(F=typeof P==="function"||typeof r.getSnapshotBeforeUpdate==="function")||typeof r.UNSAFE_componentWillReceiveProps!=="function"&&typeof r.componentWillReceiveProps!=="function"||(d!==b||C!==s)&&bA(t,r,l,s),Dr=!1,C=t.memoizedState,r.state=C,Id(t,l,r,n),Ld();var x=t.memoizedState;d!==b||C!==x||Dr||e!==null&&e.dependencies!==null&&Ec(e.dependencies)?(typeof P==="function"&&(Rp(t,a,P,l),x=t.memoizedState),(p=Dr||hA(t,a,p,l,C,x,s)||e!==null&&e.dependencies!==null&&Ec(e.dependencies))?(F||typeof r.UNSAFE_componentWillUpdate!=="function"&&typeof r.componentWillUpdate!=="function"||(typeof r.componentWillUpdate==="function"&&r.componentWillUpdate(l,x,s),typeof r.UNSAFE_componentWillUpdate==="function"&&r.UNSAFE_componentWillUpdate(l,x,s)),typeof r.componentDidUpdate==="function"&&(t.flags|=4),typeof r.getSnapshotBeforeUpdate==="function"&&(t.flags|=1024)):(typeof r.componentDidUpdate!=="function"||d===e.memoizedProps&&C===e.memoizedState||(t.flags|=4),typeof r.getSnapshotBeforeUpdate!=="function"||d===e.memoizedProps&&C===e.memoizedState||(t.flags|=1024),t.memoizedProps=l,t.memoizedState=x),r.props=l,r.state=x,r.context=s,r=p):(typeof r.componentDidUpdate!=="function"||d===e.memoizedProps&&C===e.memoizedState||(t.flags|=4),typeof r.getSnapshotBeforeUpdate!=="function"||d===e.memoizedProps&&C===e.memoizedState||(t.flags|=1024),r=!1)}if(s=r,Ki(e,t),d=(t.flags&128)!==0,s||d){if(s=t.stateNode,Mn(t),d&&typeof a.getDerivedStateFromError!=="function")a=null,wa=-1;else if(a=tL(s),t.mode&Ea){$t(!0);try{tL(s)}finally{$t(!1)}}t.flags|=1,e!==null&&d?(t.child=ni(t,e.child,null,n),t.child=ni(t,null,a,n)):ea(e,t,a,n),t.memoizedState=s.state,e=t.child}else e=sn(e,t,n);return n=t.stateNode,r&&n.props!==l&&(Q0||console.error("It looks like %s is reassigning its own `this.props` while rendering. This is not supported and can lead to confusing bugs.",J(t)||"a component"),Q0=!0),e}function RA(e,t,a,l){return qr(),t.flags|=256,ea(e,t,a,l),t.child}function Jp(e,t){t&&t.childContextTypes&&console.error(`childContextTypes cannot be defined on a function component.
  %s.childContextTypes = ...`,t.displayName||t.name||"Component"),typeof t.getDerivedStateFromProps==="function"&&(e=$e(t)||"Unknown",NL[e]||(console.error("%s: Function components do not support getDerivedStateFromProps.",e),NL[e]=!0)),typeof t.contextType==="object"&&t.contextType!==null&&(t=$e(t)||"Unknown",XL[t]||(console.error("%s: Function components do not support contextType.",t),XL[t]=!0))}function gp(e){return{baseLanes:e,cachePool:CB()}}function Mp(e,t,a){return e=e!==null?e.childLanes&~a:0,t&&(e|=al),e}function yA(e,t,a){var l=t.pendingProps;h(t)&&(t.flags|=128);var n=!1,r=(t.flags&128)!==0,d;if((d=r)||(d=e!==null&&e.memoizedState===null?!1:(Ba.current&Hs)!==0),d&&(n=!0,t.flags&=-129),d=(t.flags&32)!==0,t.flags&=-33,e===null){if(Xe){if(n?zn(t):Kn(t),(e=Ht)?(a=f2(e,ql),a=a!==null&&a.data!==hi?a:null,a!==null&&(d={dehydrated:a,treeContext:fB(),retryLane:536870912,hydrationErrors:null},t.memoizedState=d,d=hB(a),d.return=t,t.child=d,sa=t,Ht=null)):a=null,a===null)throw Hc(t,e),vn(t);return S1(a)?t.lanes=32:t.lanes=536870912,null}if(r=l.children,l=l.fallback,n)return Kn(t),n=t.mode,r=Vc({mode:"hidden",children:r},n),l=Mr(l,n,a,null),r.return=t,l.return=t,r.sibling=l,t.child=r,l=t.child,l.memoizedState=gp(a),l.childLanes=Mp(e,d,a),t.memoizedState=_h,Td(null,l);return zn(t),Xp(t,r)}var s=e.memoizedState;if(s!==null){var p=s.dehydrated;if(p!==null)return s4(e,t,r,d,l,p,s,a)}if(n)return Kn(t),n=l.fallback,r=t.mode,s=e.child,p=s.sibling,l=on(s,{mode:"hidden",children:l.children}),l.subtreeFlags=s.subtreeFlags&1206910976,p!==null?n=on(p,n):(n=Mr(n,r,a,null),n.flags|=2),n.return=t,l.return=t,l.sibling=n,t.child=l,Td(null,l),l=t.child,n=e.child.memoizedState,n===null?n=gp(a):(r=n.cachePool,r!==null?(s=_t._currentValue,r=r.parent!==s?{parent:s,pool:s}:r):r=CB(),n={baseLanes:n.baseLanes|a,cachePool:r}),l.memoizedState=n,l.childLanes=Mp(e,d,a),t.memoizedState=_h,Td(e.child,l);return s!==null&&(a&62914560)===a&&(a&e.lanes)!==0&&iu(t),zn(t),a=e.child,e=a.sibling,a=on(a,{mode:"visible",children:l.children}),a.return=t,a.sibling=null,e!==null&&(d=t.deletions,d===null?(t.deletions=[e],t.flags|=16):d.push(e)),t.child=a,t.memoizedState=null,a}function Xp(e,t){return t=Vc({mode:"visible",children:t},e.mode),t.return=e,e.child=t}function Vc(e,t){return e=I(22,e,null,t),e.lanes=0,e}function Zc(e,t,a){return ni(t,e.child,null,a),e=Xp(t,t.pendingProps.children),e.flags|=2,t.memoizedState=null,e}function s4(e,t,a,l,n,r,d,s){if(a){if(t.flags&256)return zn(t),t.flags&=-257,Zc(e,t,s);if(t.memoizedState!==null)return Kn(t),t.child=e.child,t.flags|=128,null;Kn(t);var p=n.fallback,b=t.mode,P=Vc({mode:"visible",children:n.children},b);return p=Mr(p,b,s,null),p.flags|=2,P.return=t,p.return=t,P.sibling=p,t.child=P,ni(t,e.child,null,s),p=t.child,p.memoizedState=gp(s),p.childLanes=Mp(e,l,s),t.memoizedState=_h,Td(null,p)}if(zn(t),AB(),(s&536870912)!==0&&iu(t),S1(r)){if(l=r.nextSibling&&r.nextSibling.dataset,l){p=l.dgst;var F=l.msg;b=l.stck,P=l.cstck}return r=F,d=p,n=b,l=P,p=d,b=r,P=n,n=l,p!==dR&&(l=b?Error(b):Error("The server could not finish this Suspense boundary, likely due to an error during server rendering. Switched to client rendering."),l.stack=P||"",l.digest=p,p=n===void 0?null:n,b={value:l,source:null,stack:p},typeof p==="string"&&Eh.set(l,b),fd(b)),Zc(e,t,s)}if(Ot||Nr(e,t,s,!1),l=(s&e.childLanes)!==0,Ot||l){if(pr.current!==null)return Zc(e,t,s);if(l=Bt,l!==null&&(p=at(l,s),p!==0&&p!==d.retryLane))throw d.retryLane=p,La(e,p),Mt(l,e,p),Kh;return y1(r)||du(),Zc(e,t,s)}if(y1(r))return t.flags|=192,t.child=e.child,null;return e=d.treeContext,Ht=Bl(r.nextSibling),sa=t,Xe=!0,ir=null,Mo=!1,Hl=null,ql=!1,e!==null&&BB(t,e),t=Xp(t,n.children),t.flags|=134221824,t}function SA(e,t,a){e.lanes|=t;var l=e.alternate;l!==null&&(l.lanes|=t),Ic(e.return,t,a)}function xA(e){for(var t=null;e!==null;){var a=e.alternate;a!==null&&gc(a)===null&&(t=e),e=e.sibling}return t}function kc(e,t,a,l,n,r){var d=e.memoizedState;d===null?e.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:l,tail:a,tailMode:n,treeForkCount:r}:(d.isBackwards=t,d.rendering=null,d.renderingStartTime=0,d.last=l,d.tail=a,d.tailMode=n,d.treeForkCount=r)}function qp(e){var t=e.child;for(e.child=null;t!==null;){var a=t.sibling;t.sibling=e.child,e.child=t,t=a}}function Np(e,t,a){var l=t.pendingProps,n=l.revealOrder,r=l.tail,d=l.children,s=Ba.current;if(t.flags&128)return Ed(t,s),null;if((l=(s&Hs)!==0)?(s=s&R0|Hs,t.flags|=128):s&=R0,Ed(t,s),s=n==null?"null":n,n!=null&&n!=="forwards"&&n!=="backwards"&&n!=="unstable_legacy-backwards"&&n!=="together"&&n!=="independent"&&!vL[s])if(vL[s]=!0,typeof n==="string")switch(n.toLowerCase()){case"together":case"forwards":case"backwards":case"independent":console.error('"%s" is not a valid value for revealOrder on <SuspenseList />. Use lowercase "%s" instead.',n,n.toLowerCase());break;case"forward":case"backward":console.error('"%s" is not a valid value for revealOrder on <SuspenseList />. React uses the -s suffix in the spelling. Use "%ss" instead.',n,n.toLowerCase());break;default:console.error('"%s" is not a supported revealOrder on <SuspenseList />. Did you mean "independent", "together", "forwards" or "backwards"?',n)}else console.error('%s is not a supported value for revealOrder on <SuspenseList />. Did you mean "independent", "together", "forwards" or "backwards"?',n);s=r==null?"null":r,jh[s]||r==null||(r!=="visible"&&r!=="collapsed"&&r!=="hidden"?(jh[s]=!0,console.error('"%s" is not a supported value for tail on <SuspenseList />. Did you mean "visible", "collapsed" or "hidden"?',r)):n!=null&&n!=="forwards"&&n!=="backwards"&&n!=="unstable_legacy-backwards"&&(jh[s]=!0,console.error('<SuspenseList tail="%s" /> is only valid if revealOrder is "forwards" (default) or "backwards". Did you mean to specify revealOrder="forwards"?',r)));e:if((n==null||n==="forwards"||n==="backwards"||n==="unstable_legacy-backwards")&&d!==void 0&&d!==null&&d!==!1)if(ta(d)){for(s=0;s<d.length;s++)if(!XB(d[s],s))break e}else if(s=Ce(d),typeof s==="function"){if(s=s.call(d))for(var p=s.next(),b=0;!p.done;p=s.next()){if(!XB(p.value,b))break e;b++}}else console.error('A single row was passed to a <SuspenseList revealOrder="%s" />. This is not useful since it needs multiple rows. Did you mean to pass multiple children or an array?',n);if(n==="backwards"&&e!==null?(qp(e),ea(e,t,d,a),qp(e)):ea(e,t,d,a),Xe?(Nn(),d=os):d=0,!l&&e!==null&&(e.flags&128)!==0)e:for(e=t.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&SA(e,a,t);else if(e.tag===19)SA(e,a,t);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break e;for(;e.sibling===null;){if(e.return===null||e.return===t)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}switch(n){case"backwards":a=xA(t.child),a===null?(n=t.child,t.child=null):(n=a.sibling,a.sibling=null,qp(t)),kc(t,!0,n,null,r,d);break;case"unstable_legacy-backwards":a=null,n=t.child;for(t.child=null;n!==null;){if(e=n.alternate,e!==null&&gc(e)===null){t.child=n;break}e=n.sibling,n.sibling=a,a=n,n=e}kc(t,!0,a,null,r,d);break;case"together":kc(t,!1,null,null,void 0,d);break;case"independent":t.memoizedState=null;break;default:a=xA(t.child),a===null?(n=t.child,t.child=null):(n=a.sibling,a.sibling=null),kc(t,!1,n,a,r,d)}return t.child}function QA(e,t,a){var{type:l,pendingProps:n}=t,r=n.value;return"value"in n||GL||(GL=!0,console.error("The `value` prop is required for the `<Context.Provider>`. Did you misspell it or forget to pass it?")),Yn(t,l,r),ea(e,t,n.children,a),t.child}function sn(e,t,a){if(e!==null&&(t.dependencies=e.dependencies),wa=-1,br|=t.lanes,(a&t.childLanes)===0)if(e!==null){if(Nr(e,t,a,!1),(a&t.childLanes)===0)return null}else return null;if(e!==null&&t.child!==e.child)throw Error("Resuming work not yet implemented.");if(t.child!==null){e=t.child,a=on(e,e.pendingProps),t.child=a;for(a.return=t;e.sibling!==null;)e=e.sibling,a=a.sibling=on(e,e.pendingProps),a.return=t;a.sibling=null}return t.child}function vp(e,t){if((e.lanes&t)!==0)return!0;return e=e.dependencies,e!==null&&Ec(e)?!0:!1}function c4(e,t,a){switch(t.tag){case 3:Ze(t,t.stateNode.containerInfo),Yn(t,_t,e.memoizedState.cache),qr();break;case 27:case 5:Lt(t);break;case 4:Ze(t,t.stateNode.containerInfo);break;case 10:Yn(t,t.type,t.memoizedProps.value);break;case 12:(a&t.childLanes)!==0&&(t.flags|=4),t.flags|=2048;var l=t.stateNode;l.effectDuration=-0,l.passiveEffectDuration=-0;break;case 31:if(t.memoizedState!==null)return t.flags|=128,ep(t),null;break;case 13:if(l=t.memoizedState,l!==null){if(l.dehydrated!==null)return zn(t),t.flags|=128,null;l=Nr(e,t,a,!1);var n=t.child.childLanes;if(l||(a&n)!==0)return yA(e,t,a);return zn(t),e=sn(e,t,a),e!==null?e.sibling:null}zn(t);break;case 19:if(t.flags&128)return Np(e,t,a);if(n=(e.flags&128)!==0,l=(a&t.childLanes)!==0,l||(Nr(e,t,a,!1),l=(a&t.childLanes)!==0),n){if(l)return Np(e,t,a);t.flags|=128}if(n=t.memoizedState,n!==null&&(n.rendering=null,n.tail=null,n.lastEffect=null),Ed(t,Ba.current),l)break;else return null;case 22:return t.lanes=0,EA(e,t,a,t.pendingProps);case 24:Yn(t,_t,e.memoizedState.cache)}return sn(e,t,a)}function Yp(e,t,a){if(t._debugNeedsRemount&&e!==null){a=qD(Yi(t.elementType),t.key,t.pendingProps,t._debugOwner||null,t.mode,t.lanes),a._debugStack=t._debugStack,a._debugTask=t._debugTask;var l=t.return;if(l===null)throw Error("Cannot swap the root fiber.");if(e.alternate=null,t.alternate=null,a.index=t.index,a.sibling=t.sibling,a.return=t.return,a.ref=t.ref,a._debugInfo=t._debugInfo,t===l.child)l.child=a;else{var n=l.child;if(n===null)throw Error("Expected parent to have a child.");for(;n.sibling!==t;)if(n=n.sibling,n===null)throw Error("Expected to find the previous sibling.");n.sibling=a}return t=l.deletions,t===null?(l.deletions=[e],l.flags|=16):t.push(e),a.flags|=134217730,a}if(e!==null)if(e.memoizedProps!==t.pendingProps||t.type!==e.type)Ot=!0;else{if(!vp(e,a)&&(t.flags&128)===0)return Ot=!1,c4(e,t,a);Ot=(e.flags&131072)!==0?!0:!1}else{if(Ot=!1,l=Xe)Nn(),l=(t.flags&1048576)!==0;l&&(l=t.index,Nn(),bB(t,os,l))}switch(t.lanes=0,t.tag){case 16:e:if(l=t.pendingProps,e=Gn(t.elementType),e=Yi(e),t.type=e,typeof e==="function")XD(e)?(l=Ur(e,l),t.tag=1,t=TA(null,t,e,l,a)):(t.tag=0,Jp(t,e),t=Qp(null,t,e,l,a));else{if(e!==void 0&&e!==null){if(n=e.$$typeof,n===Au){t.tag=11,t=PA(null,t,e,l,a);break e}else if(n===Hu){t.tag=14,t=LA(null,t,e,l,a);break e}else if(n===kl){t.tag=10,t.type=e,t=QA(null,t,a);break e}}throw t="",e!==null&&typeof e==="object"&&e.$$typeof===Va&&(t=" Did you wrap a component in React.lazy() more than once?"),a=$e(e)||e,Error("Element type is invalid. Received a promise that resolves to: "+a+". Lazy element type must resolve to a class or function."+t)}return t;case 0:return Qp(e,t,t.type,t.pendingProps,a);case 1:return l=t.type,n=Ur(l,t.pendingProps),TA(e,t,l,n,a);case 3:e:{if(Ze(t,t.stateNode.containerInfo),e===null)throw Error("Should have a current fiber. This is a bug in React.");l=t.pendingProps;var r=t.memoizedState;n=r.element,ZD(e,t),Id(t,l,null,a);var d=t.memoizedState;if(l=d.cache,Yn(t,_t,l),l!==r.cache&&OD(t,[_t],a,!0),Ld(),l=d.element,r.isDehydrated)if(r={element:l,isDehydrated:!1,cache:d.cache},t.updateQueue.baseState=r,t.memoizedState=r,t.flags&256){t=RA(e,t,l,a);break e}else if(l!==n){n=$l(Error("This root received an early update, before anything was able hydrate. Switched the entire root to client rendering."),t),fd(n),t=RA(e,t,l,a);break e}else{switch(e=t.stateNode.containerInfo,e.nodeType){case 9:e=e.body;break;default:e=e.nodeName==="HTML"?e.ownerDocument.body:e}Ht=Bl(e.firstChild),sa=t,Xe=!0,ir=null,Mo=!1,Hl=null,ql=!0,a=hL(t,null,l,a);for(t.child=a;a;)a.flags=a.flags&-3|134221824,a=a.sibling}else{if(qr(),l===n){t=sn(e,t,a);break e}ea(e,t,l,a)}t=t.child}return t;case 26:return Ki(e,t),e===null?(a=E2(t.type,null,t.pendingProps,null))?t.memoizedState=a:Xe||(t.stateNode=a2(t.type,t.pendingProps,ot(er.current),t)):t.memoizedState=E2(t.type,e.memoizedProps,t.pendingProps,e.memoizedState),null;case 27:return Lt(t),e===null&&Xe&&(l=ot(er.current),n=At(),l=t.stateNode=P2(t.type,t.pendingProps,l,n,!1),Mo||(n=kH(l,t.type,t.pendingProps,n),n!==null&&(Xr(t,0).serverProps=n)),sa=t,ql=!0,n=Ht,kn(t.type)?(Pb=n,Ht=Bl(l.firstChild)):Ht=n),ea(e,t,t.pendingProps.children,a),Ki(e,t),e===null&&(t.flags|=4194304),t.child;case 5:return e===null&&Xe&&(r=At(),l=TD(t.type,r.ancestorInfo),n=Ht,(d=!n)||(d=AF(n,t.type,t.pendingProps,ql),d!==null?(t.stateNode=d,Mo||(r=kH(d,t.type,t.pendingProps,r),r!==null&&(Xr(t,0).serverProps=r)),sa=t,Ht=Bl(d.firstChild),ql=!1,r=!0):r=!1,d=!r),d&&(l&&Hc(t,n),vn(t))),Lt(t),n=t.type,r=t.pendingProps,d=e!==null?e.memoizedProps:null,l=r.children,C1(n,r)?l=null:d!==null&&C1(n,d)&&(t.flags|=32),t.memoizedState!==null&&(n=lp(e,t,t4,null,null,a),z0._currentValue=n),Ki(e,t),ea(e,t,l,a),t.child;case 6:return e===null&&Xe&&(a=t.pendingProps,e=At(),l=e.ancestorInfo.current,a=l!=null?dc(a,l.tag,e.ancestorInfo.implicitRootScope):!0,e=Ht,(l=!e)||(l=HF(e,t.pendingProps,ql),l!==null?(t.stateNode=l,sa=t,Ht=null,l=!0):l=!1,l=!l),l&&(a&&Hc(t,e),vn(t))),null;case 13:return yA(e,t,a);case 4:return Ze(t,t.stateNode.containerInfo),l=t.pendingProps,e===null?t.child=ni(t,null,l,a):ea(e,t,l,a),t.child;case 11:return PA(e,t,t.type,t.pendingProps,a);case 7:return l=t.pendingProps,Ki(e,t),ea(e,t,l,a),t.child;case 8:return ea(e,t,t.pendingProps.children,a),t.child;case 12:return t.flags|=4,t.flags|=2048,l=t.stateNode,l.effectDuration=-0,l.passiveEffectDuration=-0,ea(e,t,t.pendingProps.children,a),t.child;case 10:return QA(e,t,a);case 9:return n=t.type._context,l=t.pendingProps.children,typeof l!=="function"&&console.error("A context consumer was rendered with multiple children, or a child that isn't a function. A context consumer expects a single child that is a function. If you did pass a function, make sure there is no trailing or leading whitespace around it."),vr(t),n=mt(n),l=Jh(l,n,void 0),t.flags|=1,ea(e,t,l,a),t.child;case 14:return LA(e,t,t.type,t.pendingProps,a);case 15:return IA(e,t,t.type,t.pendingProps,a);case 19:return Np(e,t,a);case 31:return d4(e,t,a);case 22:return EA(e,t,a,t.pendingProps);case 24:return vr(t),l=mt(_t),e===null?(n=jD(),n===null&&(n=Bt,r=UD(),n.pooledCache=r,Yr(r),r!==null&&(n.pooledCacheLanes|=a),n=r),t.memoizedState={parent:l,cache:n},VD(t),Yn(t,_t,n)):((e.lanes&a)!==0&&(ZD(e,t),Id(t,null,null,a),Ld()),n=e.memoizedState,r=t.memoizedState,n.parent!==l?(n={parent:l,cache:l},t.memoizedState=n,t.lanes===0&&(t.memoizedState=t.updateQueue.baseState=n),Yn(t,_t,l)):(l=r.cache,Yn(t,_t,l),l!==n.cache&&OD(t,[_t],a,!0))),ea(e,t,t.pendingProps.children,a),t.child;case 30:return t.stateNode===null&&(t.stateNode={autoName:null,paired:null,clones:null,ref:null}),l=t.pendingProps,l.name!=null&&l.name!=="auto"?t.flags|=e===null?18882560:18874368:Xe&&Ac(t),l.className!==void 0&&(n=typeof l.className==="string"?JSON.stringify(l.className):"{...}",YL[n]||(YL[n]=!0,console.error(`<ViewTransition> doesn't accept a "className" prop. It has been renamed to "default".
-   <ViewTransition className=%s>
+   <ViewTransition default=%s>`,n,n))),e!==null&&e.memoizedProps.name!==l.name?t.flags|=4194816:Ki(e,t),ea(e,t,l.children,a),t.child;case 29:throw t.pendingProps}throw Error("Unknown unit of work tag ("+t.tag+"). This error is likely caused by a bug in React. Please file an issue.")}function cn(e){e.flags|=4}function Gp(e,t,a,l,n){var r;if(r=(e.mode&OP)!==me)r=a===null?T2(t,l):T2(t,l)&&(l.src!==a.src||l.srcSet!==a.srcSet);if(r){if(e.flags|=16777216,(n&335544128)===n)if(e.stateNode.complete)e.flags|=8192;else if(LH())e.flags|=8192;else throw oi=zu,Mh}else e.flags&=-16777217}function JA(e,t){if(t.type!=="stylesheet"||(t.state.loading&Gl)!==Bi)e.flags&=-16777217;else if(e.flags|=16777216,!R2(t))if(LH())e.flags|=8192;else throw oi=zu,Mh}function Wc(e,t){t!==null&&(e.flags|=4),e.flags&16384&&(t=e.tag!==22?gt():536870912,e.lanes|=t,ui|=t)}function Rd(e,t){if(!Xe)switch(e.tailMode){case"visible":break;case"collapsed":for(var a=e.tail,l=null;a!==null;)a.alternate!==null&&(l=a),a=a.sibling;l===null?t||e.tail===null?e.tail=null:e.tail.sibling=null:l.sibling=null;break;default:t=e.tail;for(a=null;t!==null;)t.alternate!==null&&(a=t),t=t.sibling;a===null?e.tail=null:a.sibling=null}}function bt(e){var t=e.alternate!==null&&e.alternate.child===e.child,a=0,l=0;if(t)if((e.mode&Me)!==me){for(var{selfBaseDuration:n,child:r}=e;r!==null;)a|=r.lanes|r.childLanes,l|=r.subtreeFlags&1206910976,l|=r.flags&1206910976,n+=r.treeBaseDuration,r=r.sibling;e.treeBaseDuration=n}else for(n=e.child;n!==null;)a|=n.lanes|n.childLanes,l|=n.subtreeFlags&1206910976,l|=n.flags&1206910976,n.return=e,n=n.sibling;else if((e.mode&Me)!==me){n=e.actualDuration,r=e.selfBaseDuration;for(var d=e.child;d!==null;)a|=d.lanes|d.childLanes,l|=d.subtreeFlags,l|=d.flags,n+=d.actualDuration,r+=d.treeBaseDuration,d=d.sibling;e.actualDuration=n,e.treeBaseDuration=r}else for(n=e.child;n!==null;)a|=n.lanes|n.childLanes,l|=n.subtreeFlags,l|=n.flags,n.return=e,n=n.sibling;return e.subtreeFlags|=l,e.childLanes=a,t}function u4(e,t,a){var l=t.pendingProps;switch(YD(t),t.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return bt(t),null;case 1:return bt(t),null;case 3:if(a=t.stateNode,l=null,e!==null&&(l=e.memoizedState.cache),t.memoizedState.cache!==l&&(t.flags|=2048),rn(_t,t),Ue(t),a.pendingContext&&(a.context=a.pendingContext,a.pendingContext=null),e===null||e.child===null)Gi(t)?(wD(),cn(t)):e===null||e.memoizedState.isDehydrated&&(t.flags&256)===0||(t.flags|=1024,GD());return bt(t),null;case 26:var{type:n,memoizedState:r}=t;return e===null?(cn(t),r!==null?(bt(t),JA(t,r)):(bt(t),Gp(t,n,null,l,a))):r?r!==e.memoizedState?(cn(t),bt(t),JA(t,r)):(bt(t),t.flags&=-16777217):(e=e.memoizedProps,e!==l&&cn(t),bt(t),Gp(t,n,e,l,a)),null;case 27:if(Qt(t),a=ot(er.current),n=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==l&&cn(t);else{if(!l){if(t.stateNode===null)throw Error("We must have new props for new mounts. This error is likely caused by a bug in React. Please file an issue.");return bt(t),t.subtreeFlags&=-33554433,null}e=At(),Gi(t)?HB(t,e):(e=P2(n,l,a,e,!0),t.stateNode=e,cn(t))}return bt(t),t.subtreeFlags&=-33554433,null;case 5:if(Qt(t),n=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==l&&cn(t);else{if(!l){if(t.stateNode===null)throw Error("We must have new props for new mounts. This error is likely caused by a bug in React. Please file an issue.");return bt(t),t.subtreeFlags&=-33554433,null}var d=At();if(Gi(t))HB(t,d);else{switch(r=ot(er.current),TD(n,d.ancestorInfo),d=d.context,r=qd(r),d){case O0:r=r.createElementNS($0,n);break;case E$:r=r.createElementNS(Tu,n);break;default:switch(n){case"svg":r=r.createElementNS($0,n);break;case"math":r=r.createElementNS(Tu,n);break;case"script":r=r.createElement("div"),uI||G4(l)||(console.error("Encountered a script tag while rendering React component. Scripts inside React components are never executed when rendering on the client. Consider using template tag instead (https://developer.mozilla.org/en-US/docs/Web/HTML/Element/template)."),uI=!0),r.innerHTML="<script></script>",r=r.removeChild(r.firstChild);break;case"select":r=typeof l.is==="string"?r.createElement("select",{is:l.is}):r.createElement("select"),l.multiple?r.multiple=!0:l.size&&(r.size=l.size);break;default:r=typeof l.is==="string"?r.createElement(n,{is:l.is}):r.createElement(n),n.indexOf("-")===-1&&(n!==n.toLowerCase()&&console.error("<%s /> is using incorrect casing. Use PascalCase for React components, or lowercase for HTML elements.",n),Object.prototype.toString.call(r)!=="[object HTMLUnknownElement]"||Ql.call($I,n)||($I[n]=!0,console.error("The tag <%s> is unrecognized in this browser. If you meant to render a React component, start its name with an uppercase letter.",n)))}}r[ba]=t,r[va]=l;e:for(d=t.child;d!==null;){if(d.tag===5||d.tag===6)r.appendChild(d.stateNode);else if(d.tag!==4&&d.tag!==27&&d.child!==null){d.child.return=d,d=d.child;continue}if(d===t)break e;for(;d.sibling===null;){if(d.return===null||d.return===t)break e;d=d.return}d.sibling.return=d.return,d=d.sibling}t.stateNode=r;e:switch(ha(r,n,l),n){case"button":case"input":case"select":case"textarea":l=!!l.autoFocus;break e;case"img":l=!0;break e;default:l=!1}l&&cn(t)}}return bt(t),t.subtreeFlags&=-33554433,Gp(t,t.type,e===null?null:e.memoizedProps,t.pendingProps,a),null;case 6:if(e&&t.stateNode!=null)e.memoizedProps!==l&&cn(t);else{if(typeof l!=="string"&&t.stateNode===null)throw Error("We must have new props for new mounts. This error is likely caused by a bug in React. Please file an issue.");if(e=ot(er.current),a=At(),Gi(t)){if(e=t.stateNode,a=t.memoizedProps,n=!Mo,l=null,r=sa,r!==null)switch(r.tag){case 3:n&&(n=A2(e,a,l),n!==null&&(Xr(t,0).serverProps=n));break;case 27:case 5:l=r.memoizedProps,n&&(n=A2(e,a,l),n!==null&&(Xr(t,0).serverProps=n))}e[ba]=t,e=e.nodeValue===a||l!==null&&l.suppressHydrationWarning===!0||KH(e.nodeValue,a)?!0:!1,e||vn(t,!0)}else n=a.ancestorInfo.current,n!=null&&dc(l,n.tag,a.ancestorInfo.implicitRootScope),e=qd(e).createTextNode(l),e[ba]=t,t.stateNode=e}return bt(t),null;case 31:if(a=t.memoizedState,e===null||e.memoizedState!==null){if(l=Gi(t),a!==null){if(e===null){if(!l)throw Error("A dehydrated suspense component was completed without a hydrated node. This is probably a bug in React.");if(e=t.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error("Expected to have a hydrated activity instance. This error is likely caused by a bug in React. Please file an issue.");e[ba]=t,bt(t),(t.mode&Me)!==me&&a!==null&&(e=t.child,e!==null&&(t.treeBaseDuration-=e.treeBaseDuration))}else wD(),qr(),(t.flags&128)===0&&(a=t.memoizedState=null),t.flags|=4,bt(t),(t.mode&Me)!==me&&a!==null&&(e=t.child,e!==null&&(t.treeBaseDuration-=e.treeBaseDuration));e=!1}else a=GD(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=a),e=!0;if(!e){if(t.flags&256)return hl(t),t;return hl(t),null}if((t.flags&128)!==0)throw Error("Client rendering an Activity suspended it again. This is a bug in React.")}return bt(t),null;case 13:if(l=t.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(n=l,r=Gi(t),n!==null&&n.dehydrated!==null){if(e===null){if(!r)throw Error("A dehydrated suspense component was completed without a hydrated node. This is probably a bug in React.");if(r=t.memoizedState,r=r!==null?r.dehydrated:null,!r)throw Error("Expected to have a hydrated suspense instance. This error is likely caused by a bug in React. Please file an issue.");r[ba]=t,bt(t),(t.mode&Me)!==me&&n!==null&&(n=t.child,n!==null&&(t.treeBaseDuration-=n.treeBaseDuration))}else wD(),qr(),(t.flags&128)===0&&(n=t.memoizedState=null),t.flags|=4,bt(t),(t.mode&Me)!==me&&n!==null&&(n=t.child,n!==null&&(t.treeBaseDuration-=n.treeBaseDuration));n=!1}else n=GD(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=n),n=!0;if(!n){if(t.flags&256)return hl(t),t;return hl(t),null}}if(hl(t),(t.flags&128)!==0)return t.lanes=a,(t.mode&Me)!==me&&Hd(t),t;return a=l!==null,e=e!==null&&e.memoizedState!==null,a&&(l=t.child,n=null,l.alternate!==null&&l.alternate.memoizedState!==null&&l.alternate.memoizedState.cachePool!==null&&(n=l.alternate.memoizedState.cachePool.pool),r=null,l.memoizedState!==null&&l.memoizedState.cachePool!==null&&(r=l.memoizedState.cachePool.pool),r!==n&&(l.flags|=2048)),a!==e&&a&&(t.child.flags|=8192),Wc(t,t.updateQueue),bt(t),(t.mode&Me)!==me&&a&&(e=t.child,e!==null&&(t.treeBaseDuration-=e.treeBaseDuration)),null;case 4:return Ue(t),e===null&&A1(t.stateNode.containerInfo),t.flags|=67108864,bt(t),null;case 10:return rn(t.type,t),bt(t),null;case 19:if(tp(t),l=t.memoizedState,l===null)return bt(t),null;if(n=(t.flags&128)!==0,r=l.rendering,r===null)if(n)Rd(l,!1);else{if(Rt!==In||e!==null&&(e.flags&128)!==0)for(e=t.child;e!==null;){if(r=gc(e),r!==null){t.flags|=128,Rd(l,!1),e=r.updateQueue,t.updateQueue=e,Wc(t,e),t.subtreeFlags=0,e=a;for(a=t.child;a!==null;)pB(a,e),a=a.sibling;return Ed(t,Ba.current&R0|Hs),Xe&&nn(t,l.treeForkCount),t.child}e=e.sibling}l.tail!==null&&Gt()>s$&&(t.flags|=128,n=!0,Rd(l,!1),t.lanes=4194304)}else{if(!n)if(e=gc(r),e!==null){if(t.flags|=128,n=!0,e=e.updateQueue,t.updateQueue=e,Wc(t,e),Rd(l,!0),l.tail===null&&l.tailMode!=="collapsed"&&l.tailMode!=="visible"&&!r.alternate&&!Xe)return bt(t),null}else 2*Gt()-l.renderingStartTime>s$&&a!==536870912&&(t.flags|=128,n=!0,Rd(l,!1),t.lanes=4194304);l.isBackwards?(r.sibling=t.child,t.child=r):(e=l.last,e!==null?e.sibling=r:t.child=r,l.last=r)}if(l.tail!==null){e=l.tail;e:{for(a=e;a!==null;){if(a.alternate!==null){a=!1;break e}a=a.sibling}a=!0}return l.rendering=e,l.tail=e.sibling,l.renderingStartTime=Gt(),e.sibling=null,r=Ba.current,r=n?r&R0|Hs:r&R0,l.tailMode==="visible"||l.tailMode==="collapsed"||!a||Xe?Ed(t,r):(a=r,ce(fa,t,t),ce(Ba,a,t),ma===null&&(ma=t)),Xe&&nn(t,l.treeForkCount),e}return bt(t),null;case 22:case 23:return hl(t),WD(t),l=t.memoizedState!==null,e!==null?e.memoizedState!==null!==l&&(t.flags|=8192):l&&(t.flags|=8192),l?(a&536870912)!==0&&(t.flags&128)===0&&(bt(t),t.subtreeFlags&6&&(t.flags|=8192)):bt(t),a=t.updateQueue,a!==null&&Wc(t,a.retryQueue),a=null,e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(a=e.memoizedState.cachePool.pool),l=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(l=t.memoizedState.cachePool.pool),l!==a&&(t.flags|=2048),e!==null&&se(ti,t),null;case 24:return a=null,e!==null&&(a=e.memoizedState.cache),t.memoizedState.cache!==a&&(t.flags|=2048),rn(_t,t),bt(t),null;case 25:return null;case 30:return t.flags|=33554432,bt(t),null}throw Error("Unknown unit of work tag ("+t.tag+"). This error is likely caused by a bug in React. Please file an issue.")}function $4(e,t){switch(YD(t),t.tag){case 1:return e=t.flags,e&65536?(t.flags=e&-65537|128,(t.mode&Me)!==me&&Hd(t),t):null;case 3:return rn(_t,t),Ue(t),e=t.flags,(e&65536)!==0&&(e&128)===0?(t.flags=e&-65537|128,t):null;case 26:case 27:case 5:return Qt(t),null;case 31:if(t.memoizedState!==null){if(hl(t),t.alternate===null)throw Error("Threw in newly mounted dehydrated component. This is likely a bug in React. Please file an issue.");qr()}return e=t.flags,e&65536?(t.flags=e&-65537|128,(t.mode&Me)!==me&&Hd(t),t):null;case 13:if(hl(t),e=t.memoizedState,e!==null&&e.dehydrated!==null){if(t.alternate===null)throw Error("Threw in newly mounted dehydrated component. This is likely a bug in React. Please file an issue.");qr()}return e=t.flags,e&65536?(t.flags=e&-65537|128,(t.mode&Me)!==me&&Hd(t),t):null;case 19:return tp(t),e=t.flags,e&65536?(t.flags=e&-65537|128,e=t.memoizedState,e!==null&&(e.rendering=null,e.tail=null),t.flags|=4,t):null;case 4:return Ue(t),null;case 10:return rn(t.type,t),null;case 22:case 23:return hl(t),WD(t),e!==null&&se(ti,t),e=t.flags,e&65536?(t.flags=e&-65537|128,(t.mode&Me)!==me&&Hd(t),t):null;case 24:return rn(_t,t),null;case 25:return null;default:return null}}function gA(e,t){switch(YD(t),t.tag){case 3:rn(_t,t),Ue(t);break;case 26:case 27:case 5:Qt(t);break;case 4:Ue(t);break;case 31:t.memoizedState!==null&&hl(t);break;case 13:hl(t);break;case 19:tp(t);break;case 10:rn(t.type,t);break;case 22:case 23:hl(t),WD(t),e!==null&&se(ti,t);break;case 24:rn(_t,t)}}function mo(e){return(e.mode&Me)!==me}function MA(e,t){mo(e)?(Eo(),yd(t,e),Io()):yd(t,e)}function wp(e,t,a){mo(e)?(Eo(),ji(a,e,t),Io()):ji(a,e,t)}function yd(e,t){try{var a=t.updateQueue,l=a!==null?a.lastEffect:null;if(l!==null){var n=l.next;a=n;do{if((a.tag&e)===e&&(l=void 0,(e&Oa)!==Ps&&(v0=!0),l=te(t,cR,a),(e&Oa)!==Ps&&(v0=!1),l!==void 0&&typeof l!=="function")){var r=void 0;r=(a.tag&Pl)!==0?"useLayoutEffect":(a.tag&Oa)!==0?"useInsertionEffect":"useEffect";var d=void 0;d=l===null?" You returned null. If your effect does not require clean up, return undefined (or nothing).":typeof l.then==="function"?`

It looks like you wrote `+r+`(async () => ...) or returned a Promise. Instead, write the async function inside your effect and call it immediately:

`+r+`(() => {
  async function fetchData() {
    // You can await here
    const response = await MyAPI.getData(someId);
    // ...
  }
  fetchData();
}, [someId]); // Or [] if effect doesn't need props or state

Learn more about data fetching with Hooks: https://react.dev/link/hooks-data-fetching`:" You returned: "+l,te(t,function(s,p){console.error("%s must not return anything besides a function, which is used for clean-up.%s",s,p)},r,d)}a=a.next}while(a!==n)}}catch(s){rt(t,t.return,s)}}function ji(e,t,a){try{var l=t.updateQueue,n=l!==null?l.lastEffect:null;if(n!==null){var r=n.next;l=r;do{if((l.tag&e)===e){var d=l.inst,s=d.destroy;s!==void 0&&(d.destroy=void 0,(e&Oa)!==Ps&&(v0=!0),n=t,te(n,uR,n,a,s),(e&Oa)!==Ps&&(v0=!1))}l=l.next}while(l!==r)}}catch(p){rt(t,t.return,p)}}function XA(e,t){mo(e)?(Eo(),yd(t,e),Io()):yd(t,e)}function Op(e,t,a){mo(e)?(Eo(),ji(a,e,t),Io()):ji(a,e,t)}function qA(e){var t=e.updateQueue;if(t!==null){var a=e.stateNode;e.type.defaultProps||"ref"in e.memoizedProps||Q0||(a.props!==e.memoizedProps&&console.error("Expected %s props to match memoized props before processing the update queue. This might either be because of a bug in React, or because a component reassigns its own `this.props`. Please file an issue.",J(e)||"instance"),a.state!==e.memoizedState&&console.error("Expected %s state to match memoized state before processing the update queue. This might either be because of a bug in React, or because a component reassigns its own `this.state`. Please file an issue.",J(e)||"instance"));try{te(e,NB,t,a)}catch(l){rt(e,e.return,l)}}}function D4(e,t,a){return e.getSnapshotBeforeUpdate(t,a)}function p4(e,t){var a=t.memoizedProps,l=t.memoizedState;t=e.stateNode,e.type.defaultProps||"ref"in e.memoizedProps||Q0||(t.props!==e.memoizedProps&&console.error("Expected %s props to match memoized props before getSnapshotBeforeUpdate. This might either be because of a bug in React, or because a component reassigns its own `this.props`. Please file an issue.",J(e)||"instance"),t.state!==e.memoizedState&&console.error("Expected %s state to match memoized state before getSnapshotBeforeUpdate. This might either be because of a bug in React, or because a component reassigns its own `this.state`. Please file an issue.",J(e)||"instance"));try{var n=Ur(e.type,a),r=te(e,D4,t,n,l);a=wL,r!==void 0||a.has(e.type)||(a.add(e.type),te(e,function(){console.error("%s.getSnapshotBeforeUpdate(): A snapshot value (or null) must be returned. You have returned undefined.",J(e))})),t.__reactInternalSnapshotBeforeUpdate=r}catch(d){rt(e,e.return,d)}}function NA(e,t,a){a.props=Ur(e.type,e.memoizedProps),a.state=e.memoizedState,mo(e)?(Eo(),te(e,iL,e,t,a),Io()):te(e,iL,e,t,a)}function h4(e){var t=e.ref;if(t!==null){switch(e.tag){case 26:case 27:case 5:var a=e.stateNode;break;case 30:a=e.stateNode;var l=an(e.memoizedProps,a);if(a.ref===null||a.ref.name!==l)a.ref=c2(l);a=a.ref;break;case 7:e.stateNode===null&&(a=new fl(e),le(e,fF,a),e.stateNode=a),a=e.stateNode;break;default:a=e.stateNode}if(typeof t==="function")if(mo(e))try{Eo(),e.refCleanup=t(a)}finally{Io()}else e.refCleanup=t(a);else typeof t==="string"?console.error("String refs are no longer supported."):t.hasOwnProperty("current")||console.error("Unexpected ref object provided for %s. Use either a ref-setter function or React.createRef().",J(e)),t.current=a}}function Co(e,t){try{te(e,h4,e)}catch(a){rt(e,t,a)}}function pa(e,t){var a=e.ref,l=e.refCleanup;if(a!==null)if(typeof l==="function")try{if(mo(e))try{Eo(),te(e,l)}finally{Io(e)}else te(e,l)}catch(n){rt(e,t,n)}finally{e.refCleanup=null,e=e.alternate,e!=null&&(e.refCleanup=null)}else if(typeof a==="function")try{if(mo(e))try{Eo(),te(e,a,null)}finally{Io(e)}else te(e,a,null)}catch(n){rt(e,t,n)}else a.current=null}function vA(e,t,a,l){var n=e.memoizedProps,r=n.id,d=n.onCommit;n=n.onRender,t=t===null?"mount":"update",Gu&&(t="nested-update"),typeof n==="function"&&n(r,t,e.actualDuration,e.treeBaseDuration,e.actualStartTime,a),typeof d==="function"&&d(r,t,l,a)}function b4(e,t,a,l){var n=e.memoizedProps;e=n.id,n=n.onPostCommit,t=t===null?"mount":"update",Gu&&(t="nested-update"),typeof n==="function"&&n(e,t,l,a)}function eu(e,t){if((e.tag===5||e.tag===27||e.tag===6)&&e.alternate===null&&t!==null)for(var a=0;a<t.length;a++)b2(e.stateNode,t[a])}function YA(e){for(var t=e.return;t!==null;){if(zp(t)&&b2(e.stateNode,t.stateNode),Up(t))break;t=t.return}}function Sd(e){for(var t=e.return;t!==null;){if(zp(t)&&BF(e.stateNode,t.stateNode),Up(t))break;t=t.return}}function Up(e){return e.tag===5||e.tag===3||e.tag===27}function zp(e){return e&&e.tag===7&&e.stateNode!==null}function Kp(e){var{type:t,memoizedProps:a,stateNode:l}=e;try{te(e,U4,l,t,a,e)}catch(n){rt(e,e.return,n)}}function jp(e,t,a){try{te(e,K4,e.stateNode,e.type,a,t,e)}catch(l){rt(e,e.return,l)}}function GA(e){return e.tag===5||e.tag===3||e.tag===26||e.tag===27&&kn(e.type)||e.tag===4}function _p(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||GA(e.return))return null;e=e.return}e.sibling.return=e.return;for(e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.tag===27&&kn(e.type))continue e;if(e.flags&2)continue e;if(e.child===null||e.tag===4)continue e;else e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function Vp(e,t,a,l){var n=e.tag;if(n===5||n===6)n=e.stateNode,t?(o2(a),(a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a).insertBefore(n,t)):(o2(a),t=a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a,t.appendChild(n),n=a._reactRootContainer,n!==null&&n!==void 0||t.onclick!==null||(t.onclick=ho)),eu(e,l),lt=!0;else if(n!==4&&(n===27&&(eu(e,l),l=null,kn(e.type)&&(a=e.stateNode,t=null)),e=e.child,e!==null))for(Vp(e,t,a,l),e=e.sibling;e!==null;)Vp(e,t,a,l),e=e.sibling}function tu(e,t,a,l){var n=e.tag;if(n===5||n===6)n=e.stateNode,t?a.insertBefore(n,t):a.appendChild(n),eu(e,l),lt=!0;else if(n!==4&&(n===27&&(eu(e,l),l=null,kn(e.type)&&(a=e.stateNode)),e=e.child,e!==null))for(tu(e,t,a,l),e=e.sibling;e!==null;)tu(e,t,a,l),e=e.sibling}function f4(e){for(var t,a=e.return;a!==null;){if(GA(a)){t=a;break}a=a.return}a=null;for(var l=e.return;l!==null;){if(zp(l)){var n=l.stateNode;a===null?a=[n]:a.push(n)}if(Up(l))break;l=l.return}if(t==null)throw Error("Expected to find a host parent. This error is likely caused by a bug in React. Please file an issue.");switch(t.tag){case 27:t=t.stateNode,l=_p(e),tu(e,l,t,a);break;case 5:l=t.stateNode,t.flags&32&&(l2(l),t.flags&=-33),t=_p(e),tu(e,t,l,a);break;case 3:case 4:t=t.stateNode.containerInfo,l=_p(e),Vp(e,l,t,a);break;default:throw Error("Invalid host parent fiber. This error is likely caused by a bug in React. Please file an issue.")}}function wA(e){var{stateNode:t,memoizedProps:a}=e;try{te(e,FF,e.type,a,t,e)}catch(l){rt(e,e.return,l)}}function OA(e){if(e.tag===30||(e.subtreeFlags&33554432)!==0)Wu=!0}function UA(){var e=vo;return vo=null,e}function _i(e,t,a,l,n){return Wa=0,(t=zA(e.child,t,a,l,n))&&e._debugTask!=null&&ka===null&&(ka=e._debugTask),t}function zA(e,t,a,l,n){for(var r=!1;e!==null;){if(e.tag===5){var d=e.stateNode;if(l!==null){var s=F1(d);l.push(s),s.view&&(r=!0)}else r||F1(d).view&&(r=!0);Wu=!0,i2(d,Wa===0?t:t+"_"+Wa,a),Wa++}else if(e.tag!==22||e.memoizedState===null)e.tag===30&&n||zA(e.child,t,a,l,n)&&(r=!0);e=e.sibling}return r}function Fo(e,t){for(;e!==null;){if(e.tag===5)d2(e.stateNode,e.memoizedProps);else if(e.tag!==22||e.memoizedState===null)e.tag===30&&t||Fo(e.child,t);e=e.sibling}}function au(e){if((e.subtreeFlags&18874368)!==0)for(e=e.child;e!==null;){if(e.tag!==22||e.memoizedState===null){if(au(e),e.tag===30&&(e.flags&18874368)!==0&&e.stateNode.paired){var t=e.memoizedProps;if(t.name==null||t.name==="auto")throw Error("Found a pair with an auto name. This is a bug in React.");var a=t.name;t=ln(t.default,t.share),t!=="none"&&(_i(e,a,t,null,!1)||Fo(e.child,!1))}}e=e.sibling}}function Zp(e,t){if(e.tag===30){var a=e.stateNode,l=e.memoizedProps,n=an(l,a),r=ln(l.default,a.paired?l.share:l.enter);r!=="none"?_i(e,n,r,null,!1)?(au(e),a.paired||t||ki(e,l.onEnter)):Fo(e.child,!1):au(e)}else if((e.subtreeFlags&33554432)!==0)for(e=e.child;e!==null;)Zp(e,t),e=e.sibling;else au(e)}function kp(e){if(Ll!==null&&Ll.size!==0){var t=Ll;if((e.subtreeFlags&18874368)!==0)for(e=e.child;e!==null;){if(e.tag!==22||e.memoizedState===null){if(e.tag===30&&(e.flags&18874368)!==0){var a=e.memoizedProps,l=a.name;if(l!=null&&l!=="auto"){var n=t.get(l);if(n!==void 0){var r=ln(a.default,a.share);if(r!=="none"&&(_i(e,l,r,null,!1)?(r=e.stateNode,n.paired=r,r.paired=n,ki(e,a.onShare)):Fo(e.child,!1)),t.delete(l),t.size===0)break}}}kp(e)}e=e.sibling}}}function Wp(e){if(e.tag===30){var t=e.memoizedProps,a=an(t,e.stateNode),l=Ll!==null?Ll.get(a):void 0,n=ln(t.default,l!==void 0?t.share:t.exit);n!=="none"&&(_i(e,a,n,null,!1)?l!==void 0?(n=e.stateNode,l.paired=n,n.paired=l,Ll.delete(a),ki(e,t.onShare)):ki(e,t.onExit):Fo(e.child,!1)),Ll!==null&&kp(e)}else if((e.subtreeFlags&33554432)!==0)for(e=e.child;e!==null;)Wp(e),e=e.sibling;else Ll!==null&&kp(e)}function KA(e){for(e=e.child;e!==null;){if(e.tag===30){var t=e.memoizedProps,a=an(t,e.stateNode);t=ln(t.default,t.update),e.flags&=-5,t!=="none"&&_i(e,a,t,e.memoizedState=[],!1)}else(e.subtreeFlags&33554432)!==0&&KA(e);e=e.sibling}}function e1(e){if((e.subtreeFlags&18874368)!==0)for(e=e.child;e!==null;){if(e.tag!==22||e.memoizedState===null){if(e.tag===30&&(e.flags&18874368)!==0){var t=e.stateNode;t.paired!==null&&(t.paired=null,Fo(e.child,!1))}e1(e)}e=e.sibling}}function lu(e){if(e.tag===30)e.stateNode.paired=null,Fo(e.child,!1),e1(e);else if((e.subtreeFlags&33554432)!==0)for(e=e.child;e!==null;)lu(e),e=e.sibling;else e1(e)}function jA(e){for(e=e.child;e!==null;)e.tag===30?Fo(e.child,!1):(e.subtreeFlags&33554432)!==0&&jA(e),e=e.sibling}function t1(e,t,a,l,n,r,d){for(var s=!1;t!==null;){if(t.tag===5){var p=t.stateNode;if(r!==null&&Wa<r.length){var b=r[Wa],P=F1(p);if(b.view||P.view)s=!0;var F;if(F=(e.flags&4)===0)if(P.clip)F=!0;else{F=b.rect;var C=P.rect;F=F.y!==C.y||F.x!==C.x||F.height!==C.height||F.width!==C.width}F&&(e.flags|=4),P.abs?P=!b.abs:(b=b.rect,P=P.rect,P=b.height!==P.height||b.width!==P.width),P&&(e.flags|=32)}else e.flags|=32;(e.flags&4)!==0&&i2(p,Wa===0?a:a+"_"+Wa,n),s&&(e.flags&4)!==0||(vo===null&&(vo=[]),vo.push(p,Wa===0?l:l+"_"+Wa,t.memoizedProps)),Wa++}else if(t.tag!==22||t.memoizedState===null)t.tag===30&&d?e.flags|=t.flags&32:t1(e,t.child,a,l,n,r,d)&&(s=!0);t=t.sibling}return s}function _A(e,t){for(e=e.child;e!==null;){if(e.tag===30){var a=e.memoizedProps,l=e.stateNode,n=an(a,l),r=ln(a.default,a.update);if(t){l=l.clones;var d=l===null?null:l.map(oF)}else d=e.memoizedState,e.memoizedState=null;l=e;var s=e.child,p=n;Wa=0,r=t1(l,s,p,n,r,d,!1),(e.flags&4)!==0&&r&&(t||ki(e,a.onUpdate))}else(e.subtreeFlags&33554432)!==0&&_A(e,t);e=e.sibling}}function VA(e){var t=e.memoizedProps.name;if(t!=null&&t!=="auto"){var a=e$.get(t);if(a!==void 0){if(a!==e&&a!==e.alternate&&!OL[t]){OL[t]=!0;var l=JSON.stringify(t);te(e,function(){console.error("There are two <ViewTransition name=%s> components with the same name mounted at the same time. This is not supported and will cause View Transitions to error. Try to use a more unique name e.g. by using a namespace prefix and adding the id of an item to the name.",l)}),te(a,function(){console.error("The existing <ViewTransition name=%s> duplicate has this stack trace.",l)})}}else e$.set(t,e)}}function ZA(e){var t=e.memoizedProps.name;if(t!=null&&t!=="auto"){var a=e$.get(t);a===void 0||a!==e&&a!==e.alternate||e$.delete(t)}}function kA(e,t){return t.tag===31?(t=t.memoizedState,e.memoizedState!==null&&t===null):t.tag===13?(e=e.memoizedState,t=t.memoizedState,e!==null&&e.dehydrated!==null&&(t===null||t.dehydrated===null)):t.tag===3?e.memoizedState.isDehydrated&&(t.flags&256)===0:!1}function B4(e,t,a){if(e=e.containerInfo,bb=K0,e=aB(e),xD(e)){if("selectionStart"in e)var l={start:e.selectionStart,end:e.selectionEnd};else e:{l=(l=e.ownerDocument)&&l.defaultView||window;var n=l.getSelection&&l.getSelection();if(n&&n.rangeCount!==0){l=n.anchorNode;var r=n.anchorOffset,d=n.focusNode;n=n.focusOffset;try{l.nodeType,d.nodeType}catch(ae){l=null;break e}var s=0,p=-1,b=-1,P=0,F=0,C=e,x=null;t:for(;;){for(var G;;){if(C!==l||r!==0&&C.nodeType!==3||(p=s+r),C!==d||n!==0&&C.nodeType!==3||(b=s+n),C.nodeType===3&&(s+=C.nodeValue.length),(G=C.firstChild)===null)break;x=C,C=G}for(;;){if(C===e)break t;if(x===l&&++P===r&&(p=s),x===d&&++F===n&&(b=s),(G=C.nextSibling)!==null)break;C=x,x=C.parentNode}C=G}l=p===-1||b===-1?null:{start:p,end:b}}else l=null}l=l||{start:0,end:0}}else l=null;fb={focusedElem:e,selectionRange:l},K0=!1,a=(a&335544064)===a,$a=t;for(t=a?9270:1024;$a!==null;){if(e=$a,a&&(l=e.deletions,l!==null))for(r=0;r<l.length;r++)a&&Wp(l[r]);if(e.alternate===null&&(e.flags&2)!==0)a&&OA(e),ou(a);else{if(e.tag===22){if(l=e.alternate,e.memoizedState!==null){l!==null&&l.memoizedState===null&&a&&Wp(l),ou(a);continue}else if(l!==null&&l.memoizedState!==null){a&&OA(e),ou(a);continue}}l=e.child,(e.subtreeFlags&t)!==0&&l!==null?(l.return=e,$a=l):(a&&KA(e),ou(a))}}Ll=null}function ou(e){for(;$a!==null;){var t=$a,a=t,l=e,n=a.alternate,r=a.flags;switch(a.tag){case 0:case 11:case 15:break;case 1:(r&1024)!==0&&n!==null&&p4(a,n);break;case 3:if((r&1024)!==0){if(l=a.stateNode.containerInfo,a=l.nodeType,a===9)R1(l);else if(a===1)switch(l.nodeName){case"HEAD":case"HTML":case"BODY":R1(l);break;default:l.textContent=""}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;case 30:l&&n!==null&&(l=n,n=a,a=an(l.memoizedProps,l.stateNode),n=n.memoizedProps,n=ln(n.default,n.update),n!=="none"&&_i(l,a,n,l.memoizedState=[],!0));break;default:if((r&1024)!==0)throw Error("This unit of work tag should not have side-effects. This error is likely caused by a bug in React. Please file an issue.")}if(l=t.sibling,l!==null){l.return=t.return,$a=l;break}$a=t.return}}function WA(e,t,a){var l=Dl(),n=Ao(),r=Po(),d=Lo(),s=a.flags;switch(a.tag){case 0:case 11:case 15:Zl(e,a),s&4&&MA(a,Pl|vl);break;case 1:if(Zl(e,a),s&4)if(e=a.stateNode,t===null)a.type.defaultProps||"ref"in a.memoizedProps||Q0||(e.props!==a.memoizedProps&&console.error("Expected %s props to match memoized props before componentDidMount. This might either be because of a bug in React, or because a component reassigns its own `this.props`. Please file an issue.",J(a)||"instance"),e.state!==a.memoizedState&&console.error("Expected %s state to match memoized state before componentDidMount. This might either be because of a bug in React, or because a component reassigns its own `this.state`. Please file an issue.",J(a)||"instance")),mo(a)?(Eo(),te(a,gh,a,e),Io()):te(a,gh,a,e);else{var p=Ur(a.type,t.memoizedProps);t=t.memoizedState,a.type.defaultProps||"ref"in a.memoizedProps||Q0||(e.props!==a.memoizedProps&&console.error("Expected %s props to match memoized props before componentDidUpdate. This might either be because of a bug in React, or because a component reassigns its own `this.props`. Please file an issue.",J(a)||"instance"),e.state!==a.memoizedState&&console.error("Expected %s state to match memoized state before componentDidUpdate. This might either be because of a bug in React, or because a component reassigns its own `this.state`. Please file an issue.",J(a)||"instance")),mo(a)?(Eo(),te(a,oL,a,e,p,t,e.__reactInternalSnapshotBeforeUpdate),Io()):te(a,oL,a,e,p,t,e.__reactInternalSnapshotBeforeUpdate)}s&64&&qA(a),s&512&&Co(a,a.return);break;case 3:if(t=dn(),Zl(e,a),s&64&&(s=a.updateQueue,s!==null)){if(p=null,a.child!==null)switch(a.child.tag){case 27:case 5:p=a.child.stateNode;break;case 1:p=a.child.stateNode}try{te(a,NB,s,p)}catch(P){rt(a,a.return,P)}}e.effectDuration+=Cc(t);break;case 27:t===null&&s&4&&wA(a);case 26:case 5:if(Zl(e,a),t===null){if(s&4)Kp(a);else if(s&64){e=a.type,t=a.memoizedProps,p=a.stateNode;try{te(a,z4,p,e,t,a)}catch(P){rt(a,a.return,P)}}}s&512&&Co(a,a.return);break;case 12:if(s&4){s=dn(),Zl(e,a),e=a.stateNode,e.effectDuration+=Ad(s);try{te(a,vA,a,t,Bn,e.effectDuration)}catch(P){rt(a,a.return,P)}}else Zl(e,a);break;case 31:Zl(e,a),s&4&&lH(e,a);break;case 13:Zl(e,a),s&4&&oH(e,a),s&64&&(e=a.memoizedState,e!==null&&(e=e.dehydrated,e!==null&&(s=S4.bind(null,a),PF(e,s))));break;case 22:if(s=a.memoizedState!==null||ua,!s){var b=t!==null&&t.memoizedState!==null||st;t=ua,p=st,ua=s,(st=b)&&!p?(s=t$,(a.subtreeFlags&8772)!==0&&(s|=Vh),yl(e,a,s),(a.mode&Me)!==me&&0<=Ae&&0<=Le&&0.05<Le-Ae&&Dc(a,Ae,Le)):Zl(e,a),ua=t,st=p}break;case 30:s&18874368&&VA(a),Zl(e,a),s&512&&Co(a,a.return);break;case 7:s&512&&Co(a,a.return);default:Zl(e,a)}(a.mode&Me)!==me&&0<=Ae&&0<=Le&&((Xt||0.05<Tt)&&fo(a,Ae,Le,Tt,Ct),a.alternate===null&&a.return!==null&&a.return.alternate!==null&&0.05<Le-Ae&&(kA(a.return.alternate,a.return)||bo(a,Ae,Le,"Mount"))),pl(l),Ho(n),Ct=r,Xt=d}function a1(e,t){for(e=e.child;e!==null;)eH(e,t),e=e.sibling}function eH(e,t){switch(e.tag){case 5:case 26:try{var a=e.stateNode;t?te(e,k4,a):te(e,tF,e.stateNode,e.memoizedProps)}catch(r){rt(e,e.return,r)}l1(e,t);break;case 6:try{var l=e.stateNode;t?te(e,W4,l):te(e,aF,l,e.memoizedProps),lt=!0}catch(r){rt(e,e.return,r)}break;case 18:try{var n=e.stateNode;t?te(e,Z4,n):te(e,eF,e.stateNode)}catch(r){rt(e,e.return,r)}break;case 22:case 23:e.memoizedState===null&&a1(e,t);break;default:a1(e,t)}}function l1(e,t){if(e.subtreeFlags&67108864)for(e=e.child;e!==null;){e:{var a=e,l=t;switch(a.tag){case 4:eH(a,l);break e;case 22:a.memoizedState===null&&l1(a,l);break e;default:l1(a,l)}}e=e.sibling}}function tH(e){var t=e.alternate;t!==null&&(e.alternate=null,tH(t)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(t=e.stateNode,t!==null&&Ji(t)),e.stateNode=null,e._debugOwner=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}function Vl(e,t,a){for(a=a.child;a!==null;)aH(e,t,a),a=a.sibling}function aH(e,t,a){if(Ia&&typeof Ia.onCommitFiberUnmount==="function")try{Ia.onCommitFiberUnmount(c0,a)}catch(b){xo||(xo=!0,console.error("React instrumentation encountered an error: %o",b))}var l=Dl(),n=Ao(),r=Po(),d=Lo();switch(a.tag){case 26:st||pa(a,t),Vl(e,t,a),a.memoizedState?a.memoizedState.count--:a.stateNode&&!st&&(e=a.stateNode,e.parentNode.removeChild(e));break;case 27:st||pa(a,t),Sd(a);var s=Zt,p=el;kn(a.type)&&(Zt=a.stateNode,el=!1),Vl(e,t,a),te(a,L2,a.stateNode,a.type,a.memoizedProps),Zt=s,el=p;break;case 5:st||pa(a,t),Sd(a);case 6:if(a.tag===6&&Sd(a),s=Zt,p=el,Zt=null,Vl(e,t,a),Zt=s,el=p,Zt!==null)if(el)try{te(a,V4,Zt,a.stateNode),lt=!0}catch(b){rt(a,t,b)}else try{te(a,_4,Zt,a.stateNode),lt=!0}catch(b){rt(a,t,b)}break;case 18:Zt!==null&&(el?(e=Zt,n2(e.nodeType===9?e.body:e.nodeName==="HTML"?e.ownerDocument.body:e,a.stateNode),n0(e)):n2(Zt,a.stateNode));break;case 4:s=Zt,p=el,Zt=a.stateNode.containerInfo,el=!0,Vl(e,t,a),Zt=s,el=p;break;case 0:case 11:case 14:case 15:ji(Oa,a,t),st||wp(a,t,Pl),Vl(e,t,a);break;case 1:st||(pa(a,t),s=a.stateNode,typeof s.componentWillUnmount==="function"&&NA(a,t,s)),Vl(e,t,a);break;case 21:Vl(e,t,a);break;case 22:st=(s=st)||a.memoizedState!==null,Vl(e,t,a),st=s;break;case 30:a.flags&18874368&&ZA(a),pa(a,t),Vl(e,t,a);break;case 7:st||pa(a,t),Vl(e,t,a);break;default:Vl(e,t,a)}(a.mode&Me)!==me&&0<=Ae&&0<=Le&&(Xt||0.05<Tt)&&fo(a,Ae,Le,Tt,Ct),pl(l),Ho(n),Ct=r,Xt=d}function lH(e,t){if(t.memoizedState===null&&(e=t.alternate,e!==null&&(e=e.memoizedState,e!==null))){e=e.dehydrated;try{te(t,IF,e)}catch(a){rt(t,t.return,a)}}}function oH(e,t){if(t.memoizedState===null&&(e=t.alternate,e!==null&&(e=e.memoizedState,e!==null&&(e=e.dehydrated,e!==null))))try{te(t,EF,e)}catch(a){rt(t,t.return,a)}}function A4(e){switch(e.tag){case 31:case 13:case 19:var t=e.stateNode;return t===null&&(t=e.stateNode=new UL),t;case 22:return e=e.stateNode,t=e._retryCache,t===null&&(t=e._retryCache=new UL),t;default:throw Error("Unexpected Suspense handler tag ("+e.tag+"). This is a bug in React.")}}function nu(e,t){var a=A4(e);t.forEach(function(l){if(!a.has(l)){if(a.add(l),Qo)if(J0!==null&&g0!==null)gd(g0,J0);else throw Error("Expected finished root and lanes to be set. This is a bug in React.");var n=x4.bind(null,e,l);l.then(n,n)}})}function Ma(e,t,a){var l=t.deletions;if(l!==null)for(var n=0;n<l.length;n++){var r=e,d=t,s=l[n],p=Dl(),b=d;e:for(;b!==null;){switch(b.tag){case 27:if(kn(b.type)){Zt=b.stateNode,el=!1;break e}break;case 5:Zt=b.stateNode,el=!1;break e;case 3:case 4:Zt=b.stateNode.containerInfo,el=!0;break e}b=b.return}if(Zt===null)throw Error("Expected to find a host parent. This error is likely caused by a bug in React. Please file an issue.");aH(r,d,s),Zt=null,el=!1,(s.mode&Me)!==me&&0<=Ae&&0<=Le&&0.05<Le-Ae&&bo(s,Ae,Le,"Unmount"),pl(p),r=s,d=r.alternate,d!==null&&(d.return=null),r.return=null}if(t.subtreeFlags&13886)for(t=t.child;t!==null;)nH(t,e,a),t=t.sibling}function nH(e,t,a){var l=Dl(),n=Ao(),r=Po(),d=Lo(),{alternate:s,flags:p}=e;switch(e.tag){case 0:case 11:case 14:case 15:if(p&4&&(s=e.updateQueue,s=s!==null?s.events:null,s!==null))for(var b=0;b<s.length;b++){var P=s[b];P.ref.impl=P.nextImpl}Ma(t,e,a),Xa(e),p&4&&(ji(Oa|vl,e,e.return),yd(Oa|vl,e),wp(e,e.return,Pl|vl));break;case 1:Ma(t,e,a),Xa(e),p&512&&(st||s===null||pa(s,s.return)),p&64&&ua&&(t=e.updateQueue,t!==null&&(a=t.callbacks,a!==null&&(p=t.shared.hiddenCallbacks,t.shared.hiddenCallbacks=p===null?a:p.concat(a))));break;case 26:if(b=no,Ma(t,e,a),Xa(e),p&512&&(st||s===null||pa(s,s.return)),p&4)if(p=s!==null?s.memoizedState:null,a=e.memoizedState,s===null)if(a===null)if(e.stateNode===null)if(ua)e.stateNode=a2(e.type,e.memoizedProps,t.containerInfo,e);else{e:{t=e.type,a=e.memoizedProps,p=b.ownerDocument||b;t:switch(t){case"title":if(s=p.getElementsByTagName("title")[0],!s||s[jd]||s[ba]||s.namespaceURI===$0||s.hasAttribute("itemprop"))s=p.createElement(t),p.head.insertBefore(s,p.querySelector("head > title"));ha(s,t,a),s[ba]=e,ia(s),t=s;break e;case"link":if(b=F2("link","href",p).get(t+(a.href||""))){for(P=0;P<b.length;P++)if(s=b[P],s.getAttribute("href")===(a.href==null||a.href===""?null:a.href)&&s.getAttribute("rel")===(a.rel==null?null:a.rel)&&s.getAttribute("title")===(a.title==null?null:a.title)&&s.getAttribute("crossorigin")===(a.crossOrigin==null?null:a.crossOrigin)){b.splice(P,1);break t}}s=p.createElement(t),ha(s,t,a),p.head.appendChild(s);break;case"meta":if(b=F2("meta","content",p).get(t+(a.content||""))){for(P=0;P<b.length;P++)if(s=b[P],nt(a.content,"content"),s.getAttribute("content")===(a.content==null?null:""+a.content)&&s.getAttribute("name")===(a.name==null?null:a.name)&&s.getAttribute("property")===(a.property==null?null:a.property)&&s.getAttribute("http-equiv")===(a.httpEquiv==null?null:a.httpEquiv)&&s.getAttribute("charset")===(a.charSet==null?null:a.charSet)){b.splice(P,1);break t}}s=p.createElement(t),ha(s,t,a),p.head.appendChild(s);break;default:throw Error('getNodesForType encountered a type it did not expect: "'+t+'". This is a bug in React.')}s[ba]=e,ia(s),t=s}e.stateNode=t}else ua||M1(b,e.type,e.stateNode);else e.stateNode=C2(b,a,e.memoizedProps);else p!==a?(p===null?(t=s.stateNode,t===null||st||t.parentNode.removeChild(t)):p.count--,a===null?ua||M1(b,e.type,e.stateNode):C2(b,a,e.memoizedProps)):a===null&&e.stateNode!==null&&jp(e,e.memoizedProps,s.memoizedProps);break;case 27:Ma(t,e,a),Xa(e),p&512&&(st||s===null||pa(s,s.return)),s!==null&&p&4&&jp(e,e.memoizedProps,s.memoizedProps);break;case 5:if(b=Yo,Yo=!1,Ma(t,e,a),Yo=b,Xa(e),p&512&&(st||s===null||pa(s,s.return)),e.flags&32){t=e.stateNode;try{te(e,l2,t),lt=!0}catch(G){rt(e,e.return,G)}}p&4&&e.stateNode!=null&&(t=e.memoizedProps,jp(e,t,s!==null?s.memoizedProps:t)),p&1024&&(Zh=!0,e.type!=="form"&&console.error("Unexpected host component type. Expected a form. This is a bug in React."));break;case 6:if(Ma(t,e,a),Xa(e),p&4){if(e.stateNode===null)throw Error("This should have a text node initialized. This error is likely caused by a bug in React. Please file an issue.");t=e.memoizedProps,a=s!==null?s.memoizedProps:t,p=e.stateNode;try{te(e,j4,p,a,t),lt=!0}catch(G){rt(e,e.return,G)}}break;case 3:if(b=dn(),lt=!1,m$=null,P=no,no=Yd(t.containerInfo),Ma(t,e,a),no=P,Xa(e),p&4&&s!==null&&s.memoizedState.isDehydrated)try{te(e,LF,t.containerInfo)}catch(G){rt(e,e.return,G)}Zh&&(Zh=!1,rH(e)),t.effectDuration+=Cc(b),lt=!1;break;case 4:p=Yo,Yo=ua,s=Hf(),b=no,no=Yd(e.stateNode.containerInfo),Ma(t,e,a),Xa(e),no=b,lt&&ms&&(a$=!0),lt=s,Yo=p;break;case 12:p=dn(),Ma(t,e,a),Xa(e),e.stateNode.effectDuration+=Ad(p);break;case 31:Ma(t,e,a),Xa(e),p&4&&(t=e.updateQueue,t!==null&&(e.updateQueue=null,nu(e,t)));break;case 13:Ma(t,e,a),Xa(e),e.child.flags&8192&&e.memoizedState!==null!==(s!==null&&s.memoizedState!==null)&&(d$=Gt()),p&4&&(t=e.updateQueue,t!==null&&(e.updateQueue=null,nu(e,t)));break;case 22:b=e.memoizedState!==null,P=s!==null&&s.memoizedState!==null;var F=ua,C=st,x=Yo;ua=F||b,Yo=x||b,st=C||P,Ma(t,e,a),st=C,Yo=x,ua=F,P&&!b&&!F&&!C&&(e.mode&Me)!==me&&0<=Ae&&0<=Le&&0.05<Le-Ae&&Dc(e,Ae,Le),Xa(e),p&8192&&(t=e.stateNode,t._visibility=b?t._visibility&~ls:t._visibility|ls,!b||s===null||P||ua||st||(t=t$,a=P||st,s=ua,P=st,ua=b||ua,st=a,_n(e,t),(e.mode&Me)!==me&&0<=Ae&&0<=Le&&0.05<Le-Ae&&bo(e,Ae,Le,"Disconnect"),ua=s,st=P),!b&&Yo||a1(e,b)),p&4&&(t=e.updateQueue,t!==null&&(a=t.retryQueue,a!==null&&(t.retryQueue=null,nu(e,a))));break;case 19:Ma(t,e,a),Xa(e),p&4&&(t=e.updateQueue,t!==null&&(e.updateQueue=null,nu(e,t)));break;case 30:p&512&&(st||s===null||pa(s,s.return)),p=Hf(),b=ms,P=(a&335544064)===a,F=e.memoizedProps,ms=P&&ln(F.default,F.update)!=="none",Ma(t,e,a),Xa(e),P&&s!==null&&lt&&(e.flags|=4),ms=b,lt=p;break;case 21:break;case 7:p&512&&(st||s===null||pa(s,s.return)),s&&s.stateNode!==null&&(s.stateNode._fragmentFiber=e);default:Ma(t,e,a),Xa(e)}(e.mode&Me)!==me&&0<=Ae&&0<=Le&&((Xt||0.05<Tt)&&fo(e,Ae,Le,Tt,Ct),e.alternate===null&&e.return!==null&&e.return.alternate!==null&&0.05<Le-Ae&&(kA(e.return.alternate,e.return)||bo(e,Ae,Le,"Mount"))),pl(l),Ho(n),Ct=r,Xt=d}function Xa(e){var t=e.flags;if(t&2){try{te(e,f4,e)}catch(a){rt(e,e.return,a)}e.flags&=-3}t&4096&&(e.flags&=-4097)}function rH(e){if(e.subtreeFlags&1024)for(e=e.child;e!==null;){var t=e;rH(t),t.tag===5&&t.flags&1024&&(t=t.stateNode,K0=!0,t.reset(),K0=!1),e=e.sibling}}function Vi(e,t){if(t.subtreeFlags&9270)for(t=t.child;t!==null;)iH(t,e),t=t.sibling;else _A(t,!1)}function iH(e,t){var a=e.alternate;if(a===null)Zp(e,!1);else switch(e.tag){case 3:if(kh=Go=!1,UA(),Vi(t,e),!Go&&!a$){if(e=vo,e!==null)for(var l=0;l<e.length;l+=3){a=e[l];var n=e[l+1];d2(a,e[l+2]),a=a.ownerDocument.documentElement,a!==null&&a.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group("+n+")"})}e=t.containerInfo,e=e.nodeType===9?e.documentElement:e.ownerDocument.documentElement,e!==null&&e.style.viewTransitionName===""&&(e.style.viewTransitionName="none",e.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group(root)"}),e.animate({width:[0,0],height:[0,0]},{duration:0,fill:"forwards",pseudoElement:"::view-transition"})),kh=!0}vo=null;break;case 5:Vi(t,e);break;case 4:l=Go,Go=!1,Vi(t,e),Go&&(a$=!0),Go=l;break;case 22:e.memoizedState===null&&(a.memoizedState!==null?Zp(e,!1):Vi(t,e));break;case 30:l=Go,n=UA(),Go=!1,Vi(t,e),Go&&(e.flags|=4);var r=e.memoizedProps,d=e.stateNode;t=an(r,d),d=an(a.memoizedProps,d);var s=ln(r.default,r.update);s==="none"?t=!1:(r=a.memoizedState,a.memoizedState=null,a=e.child,Wa=0,t=t1(e,a,t,d,s,r,!0),Wa!==(r===null?0:r.length)&&(e.flags|=32)),(e.flags&4)!==0&&t?(ki(e,e.memoizedProps.onUpdate),vo=n):n!==null&&(n.push.apply(n,vo),vo=n),Go=(e.flags&32)!==0?!0:l;break;default:Vi(t,e)}}function Zl(e,t){if(t.subtreeFlags&8772)for(t=t.child;t!==null;)WA(e,t.alternate,t),t=t.sibling}function dH(e,t){var a=Dl(),l=Ao(),n=Po(),r=Lo();switch(e.tag){case 0:case 11:case 14:case 15:wp(e,e.return,Pl),_n(e,t);break;case 1:pa(e,e.return);var d=e.stateNode;typeof d.componentWillUnmount==="function"&&NA(e,e.return,d),_n(e,t);break;case 27:(t&t$)!==Es&&te(e,L2,e.stateNode,e.type,e.memoizedProps);case 5:pa(e,e.return),e.tag!==5&&e.tag!==27||Sd(e),_n(e,t);break;case 6:Sd(e);break;case 26:pa(e,e.return),d=e.stateNode,e.memoizedState!==null||d===null||st||d.parentNode.removeChild(d),_n(e,t);break;case 22:e.memoizedState===null&&_n(e,t);break;case 30:e.flags&18874368&&ZA(e),pa(e,e.return),_n(e,t);break;case 7:pa(e,e.return);default:_n(e,t)}(e.mode&Me)!==me&&0<=Ae&&0<=Le&&(Xt||0.05<Tt)&&fo(e,Ae,Le,Tt,Ct),pl(a),Ho(l),Ct=n,Xt=r}function _n(e,t){for(e=e.child;e!==null;)dH(e,t),e=e.sibling}function sH(e,t,a,l){var n=Dl(),r=Ao(),d=Po(),s=Lo(),p=a.flags,b=(l&Vh)!==Es;switch(a.tag){case 0:case 11:case 15:yl(e,a,l),MA(a,Pl);break;case 1:if(yl(e,a,l),t=a.stateNode,typeof t.componentDidMount==="function"&&te(a,gh,a,t),t=a.updateQueue,t!==null){e=a.stateNode;try{te(a,e4,t,e)}catch(F){rt(a,a.return,F)}}b&&p&64&&qA(a),Co(a,a.return);break;case 27:(l&t$)!==Es&&wA(a);case 5:a.tag!==5&&a.tag!==27||YA(a),yl(e,a,l),b&&t===null&&p&4&&Kp(a),Co(a,a.return);break;case 6:YA(a);break;case 26:var P=a.stateNode;a.memoizedState!==null||P===null||ua||M1(Yd(P.ownerDocument),a.type,P),yl(e,a,l),b&&t===null&&p&4&&Kp(a),Co(a,a.return);break;case 12:if(b&&p&4){p=dn(),yl(e,a,l),b=a.stateNode,b.effectDuration+=Ad(p);try{te(a,vA,a,t,Bn,b.effectDuration)}catch(F){rt(a,a.return,F)}}else yl(e,a,l);break;case 31:yl(e,a,l),b&&p&4&&lH(e,a);break;case 13:yl(e,a,l),b&&p&4&&oH(e,a);break;case 22:a.memoizedState===null&&yl(e,a,l),Co(a,a.return);break;case 30:yl(e,a,l),p&18874368&&VA(a),Co(a,a.return);break;case 7:Co(a,a.return);default:yl(e,a,l)}(a.mode&Me)!==me&&0<=Ae&&0<=Le&&(Xt||0.05<Tt)&&fo(a,Ae,Le,Tt,Ct),pl(n),Ho(r),Ct=d,Xt=s}function yl(e,t,a){a=(t.subtreeFlags&8772)!==0?a:a&~Vh;for(t=t.child;t!==null;)sH(e,t.alternate,t,a),t=t.sibling}function o1(e,t){var a=null;e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(a=e.memoizedState.cachePool.pool),e=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(e=t.memoizedState.cachePool.pool),e!==a&&(e!=null&&Yr(e),a!=null&&Bd(a))}function n1(e,t){e=null,t.alternate!==null&&(e=t.alternate.memoizedState.cache),t=t.memoizedState.cache,t!==e&&(Yr(t),e!=null&&Bd(e))}function Sl(e,t,a,l,n){var r=(a&335544064)===a;if(t.subtreeFlags&(r?10262:10256)||t.actualDuration!==0&&(t.alternate===null||t.alternate.child!==t.child))for(t=t.child;t!==null;)r=t.sibling,cH(e,t,a,l,r!==null?r.actualStartTime:n),t=r;else r&&jA(t)}function cH(e,t,a,l,n){var r=Dl(),d=Ao(),s=Po(),p=Lo(),b=or,P=(a&335544064)===a;P&&t.alternate===null&&t.return!==null&&t.return.alternate!==null&&lu(t);var F=t.flags;switch(t.tag){case 0:case 11:case 15:(t.mode&Me)!==me&&0<t.actualStartTime&&(t.flags&1)!==0&&pc(t,t.actualStartTime,n,aa,a),Sl(e,t,a,l,n),F&2048&&XA(t,Ca|vl);break;case 1:(t.mode&Me)!==me&&0<t.actualStartTime&&((t.flags&128)!==0?JD(t,t.actualStartTime,n,[]):(t.flags&1)!==0&&pc(t,t.actualStartTime,n,aa,a)),Sl(e,t,a,l,n);break;case 3:var C=dn(),x=aa;aa=t.alternate!==null&&t.alternate.memoizedState.isDehydrated&&(t.flags&256)===0,Sl(e,t,a,l,n),aa=x,P&&kh&&(a=e.containerInfo,a=a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a,a.style.viewTransitionName==="root"&&(a.style.viewTransitionName=""),a=a.ownerDocument.documentElement,a!==null&&a.style.viewTransitionName==="none"&&(a.style.viewTransitionName="")),F&2048&&(a=null,t.alternate!==null&&(a=t.alternate.memoizedState.cache),l=t.memoizedState.cache,l!==a&&(Yr(l),a!=null&&Bd(a))),e.passiveEffectDuration+=Cc(C);break;case 12:if(F&2048){F=dn(),Sl(e,t,a,l,n),e=t.stateNode,e.passiveEffectDuration+=Ad(F);try{te(t,b4,t,t.alternate,Bn,e.passiveEffectDuration)}catch(G){rt(t,t.return,G)}}else Sl(e,t,a,l,n);break;case 31:F=aa,C=t.alternate!==null?t.alternate.memoizedState:null,P=t.memoizedState,C!==null&&P===null?(P=t.deletions,P!==null&&0<P.length&&P[0].tag===18?(aa=!1,C=C.hydrationErrors,C!==null&&JD(t,t.actualStartTime,n,C)):aa=!0):aa=!1,Sl(e,t,a,l,n),aa=F;break;case 13:F=aa,C=t.alternate!==null?t.alternate.memoizedState:null,P=t.memoizedState,C===null||C.dehydrated===null||P!==null&&P.dehydrated!==null?aa=!1:(P=t.deletions,P!==null&&0<P.length&&P[0].tag===18?(aa=!1,C=C.hydrationErrors,C!==null&&JD(t,t.actualStartTime,n,C)):aa=!0),Sl(e,t,a,l,n),aa=F;break;case 23:break;case 22:x=t.stateNode,C=t.alternate,t.memoizedState!==null?(P&&C!==null&&C.memoizedState===null&&lu(C),x._visibility&pn?Sl(e,t,a,l,n):xd(e,t,a,l,n)):(P&&C!==null&&C.memoizedState!==null&&lu(t),x._visibility&pn?Sl(e,t,a,l,n):(x._visibility|=pn,Zi(e,t,a,l,(t.subtreeFlags&10256)!==0||t.actualDuration!==0&&(t.alternate===null||t.alternate.child!==t.child),n),(t.mode&Me)===me||aa||(e=t.actualStartTime,0<=e&&0.05<n-e&&Dc(t,e,n),0<=Ae&&0<=Le&&0.05<Le-Ae&&Dc(t,Ae,Le)))),F&2048&&o1(C,t);break;case 24:Sl(e,t,a,l,n),F&2048&&n1(t.alternate,t);break;case 30:P&&(F=t.alternate,F!==null&&(Fo(F.child,!0),Fo(t.child,!0))),Sl(e,t,a,l,n);break;default:Sl(e,t,a,l,n)}if((t.mode&Me)!==me){if(e=!aa&&t.alternate===null&&t.return!==null&&t.return.alternate!==null)a=t.actualStartTime,0<=a&&0.05<n-a&&bo(t,a,n,"Mount");0<=Ae&&0<=Le&&((Xt||0.05<Tt)&&fo(t,Ae,Le,Tt,Ct),e&&0.05<Le-Ae&&bo(t,Ae,Le,"Mount"))}pl(r),Ho(d),Ct=s,Xt=p,or=b}function Zi(e,t,a,l,n,r){n=n&&((t.subtreeFlags&10256)!==0||t.actualDuration!==0&&(t.alternate===null||t.alternate.child!==t.child));for(t=t.child;t!==null;){var d=t.sibling;uH(e,t,a,l,n,d!==null?d.actualStartTime:r),t=d}}function uH(e,t,a,l,n,r){var d=Dl(),s=Ao(),p=Po(),b=Lo(),P=or;n&&(t.mode&Me)!==me&&0<t.actualStartTime&&(t.flags&1)!==0&&pc(t,t.actualStartTime,r,aa,a);var F=t.flags;switch(t.tag){case 0:case 11:case 15:Zi(e,t,a,l,n,r),XA(t,Ca);break;case 23:break;case 22:var C=t.stateNode;t.memoizedState!==null?C._visibility&pn?Zi(e,t,a,l,n,r):xd(e,t,a,l,r):(C._visibility|=pn,Zi(e,t,a,l,n,r)),n&&F&2048&&o1(t.alternate,t);break;case 24:Zi(e,t,a,l,n,r),n&&F&2048&&n1(t.alternate,t);break;default:Zi(e,t,a,l,n,r)}(t.mode&Me)!==me&&0<=Ae&&0<=Le&&(Xt||0.05<Tt)&&fo(t,Ae,Le,Tt,Ct),pl(d),Ho(s),Ct=p,Xt=b,or=P}function xd(e,t,a,l,n){if(t.subtreeFlags&10256||t.actualDuration!==0&&(t.alternate===null||t.alternate.child!==t.child))for(var r=t.child;r!==null;){t=r.sibling;var d=e,s=a,p=l,b=t!==null?t.actualStartTime:n,P=or;(r.mode&Me)!==me&&0<r.actualStartTime&&(r.flags&1)!==0&&pc(r,r.actualStartTime,b,aa,s);var F=r.flags;switch(r.tag){case 22:xd(d,r,s,p,b),F&2048&&o1(r.alternate,r);break;case 24:xd(d,r,s,p,b),F&2048&&n1(r.alternate,r);break;default:xd(d,r,s,p,b)}or=P,r=t}}function zr(e,t,a){if(e.subtreeFlags&ii)for(e=e.child;e!==null;)$H(e,t,a),e=e.sibling}function $H(e,t,a){switch(e.tag){case 26:zr(e,t,a),e.flags&ii&&(e.memoizedState!==null?yF(a,no,e.memoizedState,e.memoizedProps):(e=e.stateNode,(t&335544128)===t&&S2(a,e)));break;case 5:zr(e,t,a),e.flags&ii&&(e=e.stateNode,(t&335544128)===t&&S2(a,e));break;case 3:case 4:var l=no;no=Yd(e.stateNode.containerInfo),zr(e,t,a),no=l;break;case 22:e.memoizedState===null&&(l=e.alternate,l!==null&&l.memoizedState!==null?(l=ii,ii=16777216,zr(e,t,a),ii=l):zr(e,t,a));break;case 30:if((e.flags&ii)!==0&&(l=e.memoizedProps.name,l!=null&&l!=="auto")){var n=e.stateNode;n.paired=null,Ll===null&&(Ll=new Map),Ll.set(l,n)}zr(e,t,a);break;default:zr(e,t,a)}}function DH(e){var t=e.alternate;if(t!==null&&(e=t.child,e!==null)){t.child=null;do t=e.sibling,e.sibling=null,e=t;while(e!==null)}}function Qd(e){var t=e.deletions;if((e.flags&16)!==0){if(t!==null)for(var a=0;a<t.length;a++){var l=t[a],n=Dl();$a=l,bH(l,e),(l.mode&Me)!==me&&0<=Ae&&0<=Le&&0.05<Le-Ae&&bo(l,Ae,Le,"Unmount"),pl(n)}DH(e)}if(e.subtreeFlags&10256)for(e=e.child;e!==null;)pH(e),e=e.sibling}function pH(e){var t=Dl(),a=Ao(),l=Po(),n=Lo();switch(e.tag){case 0:case 11:case 15:Qd(e),e.flags&2048&&Op(e,e.return,Ca|vl);break;case 3:var r=dn();Qd(e),e.stateNode.passiveEffectDuration+=Cc(r);break;case 12:r=dn(),Qd(e),e.stateNode.passiveEffectDuration+=Ad(r);break;case 22:r=e.stateNode,e.memoizedState!==null&&r._visibility&pn&&(e.return===null||e.return.tag!==13)?(r._visibility&=~pn,ru(e),(e.mode&Me)!==me&&0<=Ae&&0<=Le&&0.05<Le-Ae&&bo(e,Ae,Le,"Disconnect")):Qd(e);break;default:Qd(e)}(e.mode&Me)!==me&&0<=Ae&&0<=Le&&(Xt||0.05<Tt)&&fo(e,Ae,Le,Tt,Ct),pl(t),Ho(a),Xt=n,Ct=l}function ru(e){var t=e.deletions;if((e.flags&16)!==0){if(t!==null)for(var a=0;a<t.length;a++){var l=t[a],n=Dl();$a=l,bH(l,e),(l.mode&Me)!==me&&0<=Ae&&0<=Le&&0.05<Le-Ae&&bo(l,Ae,Le,"Unmount"),pl(n)}DH(e)}for(e=e.child;e!==null;)hH(e),e=e.sibling}function hH(e){var t=Dl(),a=Ao(),l=Po(),n=Lo();switch(e.tag){case 0:case 11:case 15:Op(e,e.return,Ca),ru(e);break;case 22:var r=e.stateNode;r._visibility&pn&&(r._visibility&=~pn,ru(e));break;default:ru(e)}(e.mode&Me)!==me&&0<=Ae&&0<=Le&&(Xt||0.05<Tt)&&fo(e,Ae,Le,Tt,Ct),pl(t),Ho(a),Xt=n,Ct=l}function bH(e,t){for(;$a!==null;){var a=$a,l=a,n=t,r=Dl(),d=Ao(),s=Po(),p=Lo();switch(l.tag){case 0:case 11:case 15:Op(l,n,Ca);break;case 23:case 22:l.memoizedState!==null&&l.memoizedState.cachePool!==null&&(n=l.memoizedState.cachePool.pool,n!=null&&Yr(n));break;case 24:Bd(l.memoizedState.cache)}if((l.mode&Me)!==me&&0<=Ae&&0<=Le&&(Xt||0.05<Tt)&&fo(l,Ae,Le,Tt,Ct),pl(r),Ho(d),Xt=p,Ct=s,l=a.child,l!==null)l.return=a,$a=l;else e:for(a=e;$a!==null;){if(l=$a,r=l.sibling,d=l.return,tH(l),l===a){$a=null;break e}if(r!==null){r.return=d,$a=r;break e}$a=d}}}function H4(){bR.forEach(function(e){return e()})}function fH(){var e=typeof IS_REACT_ACT_ENVIRONMENT<"u"?IS_REACT_ACT_ENVIRONMENT:void 0;return e||v.actQueue===null||console.error("The current testing environment is not configured to support act(...)"),e}function bl(e){if((ke&la)!==Da&&ye!==0)return ye&-ye;var t=v.T;if(t!==null)return t._updatedFibers||(t._updatedFibers=new Set),t._updatedFibers.add(e),li!==null&&Do()===Na&&(li=null),f1();return e=Do(),e===Na&&(li=null),e}function BH(){if(al===0)if((ye&536870912)===0||Xe){var e=Iu;Iu<<=1,(Iu&3932160)===0&&(Iu=262144),al=e}else al=536870912;return e=fa.current,e!==null&&(e.flags|=32),al}function ki(e,t){if(t!=null){var a=e.stateNode,l=a.ref;l===null&&(l=a.ref=c2(an(e.memoizedProps,a))),q0===null&&(q0=[]),q0.push(t.bind(null,l))}}function Mt(e,t,a){if(v0&&console.error("useInsertionEffect must not schedule updates."),db&&(h$=!0),e===Bt&&(ct===si||ct===ci)||e.cancelPendingCommit!==null)e0(e,0),Vn(e,ye,al,!1);if(Q(e,a),(ke&la)!==Da&&e===Bt){if(So)switch(t.tag){case 0:case 11:case 15:e=qe&&J(qe)||"Unknown",lI.has(e)||(lI.add(e),t=J(t)||"Unknown",console.error("Cannot update a component (`%s`) while rendering a different component (`%s`). To locate the bad setState() call inside `%s`, follow the stack trace as described in https://react.dev/link/setstate-in-render",t,e,e));break;case 1:aI||(console.error("Cannot update during an existing state transition (such as within `render`). Render methods should be a pure function of props and state."),aI=!0)}}else Qo&&xe(e,t,a),J4(t),e===Bt&&((ke&la)===Da&&(fr|=a),Rt===hr&&Vn(e,ye,al,!1)),To(e)}function AH(e,t,a){if((ke&(la|Il))!==Da)throw Error("Should not already be working.");if(ye!==0&&qe!==null){var l=qe,n=Gt();switch(VP){case Rs:case si:var r=cs;It&&((l=l._debugTask)?l.run(console.timeStamp.bind(console,"Suspended",r,n,Za,void 0,"primary-light")):console.timeStamp("Suspended",r,n,Za,void 0,"primary-light"));break;case ci:r=cs,It&&((l=l._debugTask)?l.run(console.timeStamp.bind(console,"Action",r,n,Za,void 0,"primary-light")):console.timeStamp("Action",r,n,Za,void 0,"primary-light"));break;default:It&&(l=n-cs,3>l||console.timeStamp("Blocked",cs,n,Za,void 0,5>l?"primary-light":10>l?"primary":100>l?"primary-dark":"error"))}}r=(a=!a&&(t&127)===0&&(t&e.expiredLanes)===0||Be(e,t))?L4(e,t):i1(e,t,!0);var d=a;do{if(r===In){M0&&!a&&Vn(e,t,0,!1),t=ct,cs=wt(),VP=t;break}else{if(l=Gt(),n=e.current.alternate,d&&!P4(n)){Pa(t),n=ca,r=l,!It||r<=n||(qt?qt.run(console.timeStamp.bind(console,"Teared Render",n,r,ze,we,"error")):console.timeStamp("Teared Render",n,r,ze,we,"error")),Kr(t,l),r=i1(e,t,!1),d=!1;continue}if(r===di){if(d=t,e.errorRecoveryDisabledLanes&d)var s=0;else s=e.pendingLanes&-536870913,s=s!==0?s:s&536870912?536870912:0;if(s!==0){Pa(t),gD(ca,l,t,qt),Kr(t,l),t=s;e:{l=e,r=d,d=Ss;var p=l.current.memoizedState.isDehydrated;if(p&&(e0(l,s).flags|=256),s=i1(l,s,!1),s!==di&&s!==Ts){if(tb&&!p){l.errorRecoveryDisabledLanes|=r,fr|=r,r=hr;break e}l=Ua,Ua=d,l!==null&&(Ua===null?Ua=l:Ua.push.apply(Ua,l))}r=s}if(d=!1,r!==di)continue;else l=Gt()}}if(r===Fs){Pa(t),gD(ca,l,t,qt),Kr(t,l),e0(e,0),Vn(e,t,0,!0);break}e:{switch(a=e,r){case In:case Fs:throw Error("Root did not complete. This is a bug in React.");case hr:if((t&4194048)!==t&&(t&62914560)!==t)break;case Ts:Pa(t),rB(ca,l,t,qt),Kr(t,l),n=t,(n&127)!==0?vu=l:(n&4194048)!==0&&(Yu=l),Vn(a,t,al,!En);break e;case di:Ua=null;break;case l$:case zL:break;default:throw Error("Unknown root exit status.")}if(v.actQueue!==null)d1(a,n,t,Ua,xs,i$,al,fr,ui,En,r,null,null,ca,l);else{if((t&62914560)===t&&(d=d$+_L-Gt(),10<d)){if(Vn(a,t,al,!En),_(a,0,!0)!==0)break e;ll=t,a.timeoutHandle=Ab(HH.bind(null,a,n,Ua,xs,i$,t,al,fr,ui,En,r,"Throttled",ca,l),d);break e}HH(a,n,Ua,xs,i$,t,al,fr,ui,En,r,null,ca,l)}}}break}while(1);To(e)}function HH(e,t,a,l,n,r,d,s,p,b,P,F,C,x){e.timeoutHandle=fi;var G=t.subtreeFlags,ae=(r&335544064)===r,pe=null;if(ae||G&8192||(G&16785408)===16785408){if(pe={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:ho},Ll=null,$H(t,r,pe),ae&&(G=pe,ae=e.containerInfo,ae=(ae.nodeType===9?ae:ae.ownerDocument).__reactViewTransition,ae!=null&&(G.count++,G.waitingForViewTransition=!0,G=Od.bind(G),ae.finished.then(G,G))),G=(r&62914560)===r?d$-Gt():(r&4194048)===r?jL-Gt():0,G=SF(pe,G),G!==null){ll=r,e.cancelPendingCommit=G(d1.bind(null,e,t,r,a,l,n,d,s,p,b,P,pe,pe.waitingForViewTransition?"Waiting for the previous Animation":0<pe.count?0<pe.imgCount?"Suspended on CSS and Images":"Suspended on CSS":pe.imgCount===1?"Suspended on an Image":0<pe.imgCount?"Suspended on Images":null,C,x)),Vn(e,r,d,!b);return}}d1(e,t,r,a,l,n,d,s,p,b,P,pe,F,C,x)}function P4(e){for(var t=e;;){var a=t.tag;if((a===0||a===11||a===15)&&t.flags&16384&&(a=t.updateQueue,a!==null&&(a=a.stores,a!==null)))for(var l=0;l<a.length;l++){var n=a[l],r=n.getSnapshot;n=n.value;try{if(!Ga(r(),n))return!1}catch(d){return!1}}if(a=t.child,t.subtreeFlags&16384&&a!==null)a.return=t,t=a;else{if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function Vn(e,t,a,l){t=_e(e,t),t&=~r$,t&=~fr,e.suspendedLanes|=t,e.pingedLanes&=~t,l&&(e.warmLanes|=t),l=e.expirationTimes;for(var n=t;0<n;){var r=31-qa(n),d=1<<r;l[r]=-1,n&=~d}a!==0&&j(e,a,t)}function Wi(){return(ke&(la|Il))===Da?(Md(0,!1),!1):!0}function r1(){if(qe!==null){if(ct===tl)var e=qe.return;else e=qe,Lc(),ip(e),T0=null,As=0,e=qe;for(;e!==null;)gA(e.alternate,e),e=e.return;qe=null}}function Kr(e,t){(e&127)!==0&&(dr=t),(e&4194048)!==0&&(ao=t),(e&62914560)!==0&&(Sh=t),(e&2080374784)!==0&&(xh=t)}function e0(e,t){It&&(console.timeStamp("Blocking Track",0.003,0.003,"Blocking",we,"primary-light"),console.timeStamp("Transition Track",0.003,0.003,"Transition",we,"primary-light"),console.timeStamp("Suspense Track",0.003,0.003,"Suspense",we,"primary-light"),console.timeStamp("Idle Track",0.003,0.003,"Idle",we,"primary-light"));var a=ca;if(ca=wt(),ye!==0&&0<a){if(Pa(ye),Rt===l$||Rt===hr)rB(a,ca,t,qt);else{var l=ca,n=qt;if(It&&!(l<=a)){var r=(t&738197653)===t?"tertiary-dark":"primary-dark",d=(t&536870912)===t?"Prewarm":(t&201326741)===t?"Interrupted Hydration":"Interrupted Render";n?n.run(console.timeStamp.bind(console,d,a,l,ze,we,r)):console.timeStamp(d,a,l,ze,we,r)}}Kr(ye,ca)}if(a=qt,qt=null,(t&127)!==0){qt=is,n=0<=Xo&&Xo<dr?dr:Xo,l=0<=kr&&kr<dr?dr:kr,r=0<=l?l:0<=n?n:ca,0<=vu?(Pa(2),iB(vu,r,t,a)):(ei&127)!==0&&(Pa(2),qn(dr,r,ka)),a=n;var s=l,p=ds,b=0<m0,P=sr===rs,F=sr===Nu;if(n=ca,l=is,r=Th,d=Rh,It){if(ze="Blocking",0<a?a>n&&(a=n):a=n,0<s?s>a&&(s=a):s=a,p!==null&&a>s){var C=b?"secondary-light":"warning";l?l.run(console.timeStamp.bind(console,b?"Consecutive":"Event: "+p,s,a,ze,we,C)):console.timeStamp(b?"Consecutive":"Event: "+p,s,a,ze,we,C)}n>a&&(s=P?"error":(t&738197653)===t?"tertiary-light":"primary-light",P=F?"Promise Resolved":P?"Cascading Update":5<n-a?"Update Blocked":"Update",F=[],d!=null&&F.push(["Component name",d]),r!=null&&F.push(["Method name",r]),a={start:a,end:n,detail:{devtools:{properties:F,track:ze,trackGroup:we,color:s}}},l?l.run(performance.measure.bind(performance,P,a)):performance.measure(P,a),performance.clearMeasures(P))}Xo=-1.1,sr=0,Rh=Th=null,vu=-1.1,m0=kr,kr=-1.1,dr=wt()}return(t&4194048)!==0&&(qt=ss,n=0<=Hn&&Hn<ao?ao:Hn,a=0<=Nl&&Nl<ao?ao:Nl,l=0<=cr&&cr<ao?ao:cr,r=0<=l?l:0<=a?a:ca,0<=Yu?(Pa(256),iB(Yu,r,t,qt)):(ei&4194048)!==0&&(Pa(256),qn(ao,r,ka)),F=l,s=Wr,p=0<ur,b=yh===Nu,r=ca,l=ss,d=jP,P=_P,It&&(ze="Transition",0<a?a>r&&(a=r):a=r,0<n?n>a&&(n=a):n=a,0<F?F>n&&(F=n):F=n,n>F&&s!==null&&(C=p?"secondary-light":"warning",l?l.run(console.timeStamp.bind(console,p?"Consecutive":"Event: "+s,F,n,ze,we,C)):console.timeStamp(p?"Consecutive":"Event: "+s,F,n,ze,we,C)),a>n&&(l?l.run(console.timeStamp.bind(console,"Action",n,a,ze,we,"primary-dark")):console.timeStamp("Action",n,a,ze,we,"primary-dark")),r>a&&(n=b?"Promise Resolved":5<r-a?"Update Blocked":"Update",F=[],P!=null&&F.push(["Component name",P]),d!=null&&F.push(["Method name",d]),a={start:a,end:r,detail:{devtools:{properties:F,track:ze,trackGroup:we,color:"primary-light"}}},l?l.run(performance.measure.bind(performance,n,a)):performance.measure(n,a),performance.clearMeasures(n))),Nl=Hn=-1.1,yh=0,Yu=-1.1,ur=cr,cr=-1.1,ao=wt()),(t&62914560)!==0&&(ei&62914560)!==0&&(Pa(4194304),qn(Sh,ca,ka)),(t&2080374784)!==0&&(ei&2080374784)!==0&&(Pa(268435456),qn(xh,ca,ka)),a=e.timeoutHandle,a!==fi&&(e.timeoutHandle=fi,RR(a)),a=e.cancelPendingCommit,a!==null&&(e.cancelPendingCommit=null,a()),ll=0,r1(),Bt=e,qe=a=on(e.current,null),ye=t,ct=tl,El=null,En=!1,M0=Be(e,t),tb=!1,Rt=In,ui=al=r$=fr=br=0,Ua=Ss=null,i$=!1,wo=_e(e,t),hc(),e=YP(),1000<e-vP&&(v.recentlyCreatedOwnerStacks=0,vP=e),lo.discardPendingWarnings(),a}function PH(e,t){Fe=null,v.H=Zu,v.getCurrentStack=null,So=!1,Al=null,t===F0||t===Uu?(t=yB(),ct=Rs):t===Mh?(t=yB(),ct=KL):ct=t===Kh?eb:t!==null&&typeof t==="object"&&typeof t.then==="function"?ys:o$,El=t;var a=qe;a===null?(Rt=Fs,jc(e,$l(t,e.current))):a.mode&Me&&KD(a)}function LH(){var e=fa.current;return e===null?!0:(ye&4194048)===ye?ma===null?!0:!1:(ye&62914560)===ye||(ye&536870912)!==0?e===ma:!1}function IH(){var e=v.H;return v.H=Zu,e===null?Zu:e}function EH(){var e=v.A;return v.A=hR,e}function iu(e){qt===null&&(qt=e._debugTask==null?null:e._debugTask)}function du(){Rt=hr,En||(ye&4194048)!==ye&&fa.current!==null||(M0=!0),(br&134217727)===0&&(fr&134217727)===0||Bt===null||Vn(Bt,ye,al,!1)}function i1(e,t,a){var l=ke;ke|=la;var n=IH(),r=EH();if(Bt!==e||ye!==t){if(Qo){var d=e.memoizedUpdaters;0<d.size&&(gd(e,ye),d.clear()),et(e,t)}xs=null,e0(e,t)}t=!1,d=Rt;e:do try{if(ct!==tl&&qe!==null){var s=qe,p=El;switch(ct){case eb:r1(),d=Ts;break e;case Rs:case si:case ci:case ys:fa.current===null&&(t=!0);var b=ct;if(ct=tl,El=null,t0(e,s,p,b),a&&M0){d=In;break e}break;default:b=ct,ct=tl,El=null,t0(e,s,p,b)}}mH(),d=Rt;break}catch(P){PH(e,P)}while(1);return t&&e.shellSuspendCounter++,Lc(),ke=l,v.H=n,v.A=r,qe===null&&(Bt=null,ye=0,hc()),d}function mH(){for(;qe!==null;)CH(qe)}function L4(e,t){var a=ke;ke|=la;var l=IH(),n=EH();if(Bt!==e||ye!==t){if(Qo){var r=e.memoizedUpdaters;0<r.size&&(gd(e,ye),r.clear()),et(e,t)}xs=null,s$=Gt()+VL,e0(e,t)}else M0=Be(e,t);e:do try{if(ct!==tl&&qe!==null)t:switch(t=qe,r=El,ct){case o$:ct=tl,El=null,t0(e,t,r,o$);break;case si:case ci:if(TB(r)){ct=tl,El=null,FH(t);break}t=function(){ct!==si&&ct!==ci||Bt!==e||(ct=n$),To(e)},r.then(t,t);break e;case Rs:ct=n$;break e;case KL:ct=Wh;break e;case n$:TB(r)?(ct=tl,El=null,FH(t)):(ct=tl,El=null,t0(e,t,r,n$));break;case Wh:var d=null;switch(qe.tag){case 26:d=qe.memoizedState;case 5:case 27:var s=qe;if(d?R2(d):s.stateNode.complete){ct=tl,El=null;var p=s.sibling;if(p!==null)qe=p;else{var b=s.return;b!==null?(qe=b,su(b)):qe=null}break t}break;default:console.error("Unexpected type of fiber triggered a suspensey commit. This is a bug in React.")}ct=tl,El=null,t0(e,t,r,Wh);break;case ys:ct=tl,El=null,t0(e,t,r,ys);break;case eb:r1(),Rt=Ts;break e;default:throw Error("Unexpected SuspendedReason. This is a bug in React.")}v.actQueue!==null?mH():I4();break}catch(P){PH(e,P)}while(1);if(Lc(),v.H=l,v.A=n,ke=a,qe!==null)return In;return Bt=null,ye=0,hc(),Rt}function I4(){for(;qe!==null&&!KF();)CH(qe)}function CH(e){var t=e.alternate;(e.mode&Me)!==me?(zD(e),t=te(e,Yp,t,e,wo),KD(e)):t=te(e,Yp,t,e,wo),e.memoizedProps=e.pendingProps,t===null?su(e):qe=t}function FH(e){var t=te(e,E4,e);e.memoizedProps=e.pendingProps,t===null?su(e):qe=t}function E4(e){var t=e.alternate,a=(e.mode&Me)!==me;switch(a&&zD(e),e.tag){case 15:case 0:t=FA(t,e,e.pendingProps,e.type,void 0,ye);break;case 11:t=FA(t,e,e.pendingProps,e.type.render,e.ref,ye);break;case 5:ip(e);var l=e;l===sa&&(Xe?(Pc(l),l.tag===5&&l.stateNode!=null&&(Ht=l.stateNode)):(Pc(l),Xe=!0));default:gA(t,e),e=qe=pB(e,wo),t=Yp(t,e,wo)}return a&&KD(e),t}function t0(e,t,a,l){Lc(),ip(t),T0=null,As=0;var n=t.return;try{if(i4(e,n,t,a,ye)){Rt=Fs,jc(e,$l(a,e.current)),qe=null;return}}catch(r){if(n!==null)throw qe=n,r;Rt=Fs,jc(e,$l(a,e.current)),qe=null;return}if(t.flags&32768){if(Xe||l===o$)e=!0;else if(M0||(ye&536870912)!==0)e=!1;else if(En=e=!0,l===si||l===ci||l===Rs||l===ys)l=fa.current,l!==null&&l.tag===13&&(l.flags|=16384);TH(t,e)}else su(t)}function su(e){var t=e;do{if((t.flags&32768)!==0){TH(t,En);return}var a=t.alternate;if(e=t.return,zD(t),a=te(t,u4,a,t,wo),(t.mode&Me)!==me&&IB(t),a!==null){qe=a;return}if(t=t.sibling,t!==null){qe=t;return}qe=t=e}while(t!==null);Rt===In&&(Rt=zL)}function TH(e,t){do{var a=$4(e.alternate,e);if(a!==null){a.flags&=32767,qe=a;return}if((e.mode&Me)!==me){IB(e),a=e.actualDuration;for(var l=e.child;l!==null;)a+=l.actualDuration,l=l.sibling;e.actualDuration=a}if(a=e.return,a!==null&&(a.flags|=32768,a.subtreeFlags=0,a.deletions=null),!t&&(e=e.sibling,e!==null)){qe=e;return}qe=e=a}while(e!==null);Rt=Ts,qe=null}function d1(e,t,a,l,n,r,d,s,p,b,P,F,C,x,G){e.cancelPendingCommit=null;do Jd();while(yt!==Oo);if(lo.flushLegacyContextWarning(),lo.flushPendingUnsafeLifecycleWarnings(),(ke&(la|Il))!==Da)throw Error("Should not already be working.");if(Pa(a),P===di)gD(x,G,a,qt);else if(l!==null){if(b=t!==null&&t.alternate!==null&&t.alternate.memoizedState.isDehydrated&&(t.flags&256)!==0,r=qt,It&&!(G<=x)){P=[];for(var ae=0;ae<l.length;ae++){var pe=l[ae].value;P.push(["Recoverable Error",typeof pe==="object"&&pe!==null&&typeof pe.message==="string"?String(pe.message):String(pe)])}x={start:x,end:G,detail:{devtools:{color:"primary-dark",track:ze,trackGroup:we,tooltipText:b?"Hydration Failed":"Recovered after Error",properties:P}}},r?r.run(performance.measure.bind(performance,"Recovered",x)):performance.measure("Recovered",x),performance.clearMeasures("Recovered")}}else r=qt,!It||G<=x||(b=(a&738197653)===a?"tertiary-dark":"primary-dark",P=(a&536870912)===a?"Prepared":(a&201326741)===a?"Hydrated":"Render",r?r.run(console.timeStamp.bind(console,P,x,G,ze,we,b)):console.timeStamp(P,x,G,ze,we,b));if(t!==null){if(a===0&&console.error("finishedLanes should not be empty during a commit. This is a bug in React."),t===e.current)throw Error("Cannot commit the same tree as before. This error is likely caused by a bug in React. Please file an issue.");e===Bt&&(qe=Bt=null,ye=0),$i=t,ro=e,ll=a,rb=n,eI=l,$$=G,D$=C,ml=c$,ib=null,m4(e,t,a,d,s,p,F,C,G)}}function m4(e,t,a,l,n,r,d,s,p){var b=t.lanes|t.childLanes;if(nb=b,b|=Ih,K(e,a,b,l,n,r),q0=null,(a&335544064)===a?(N0=VC(e),l=10262):(N0=null,l=10256),t.actualDuration!==0||(t.subtreeFlags&l)!==0||(t.flags&l)!==0?(e.callbackNode=null,e.callbackPriority=0,Q4(s0,function(){return Ns=window.event,ml===c$&&(ml=ab),$1(),null})):(e.callbackNode=null,e.callbackPriority=0),An=null,Bn=wt(),s!==null&&jC(p,Bn,s,qt),Wu=!1,s=(t.flags&13878)!==0,(t.subtreeFlags&13878)!==0||s){s=v.T,v.T=null,p=it.p,it.p=Na,l=ke,ke|=Il;try{B4(e,t,a)}finally{ke=l,it.p=p,v.T=s}}yt=kL,Wu?(ei|=a,ka=null,X0=dF(d,e.containerInfo,N0,s1,c1,R4,u1,$1,C4,F4,T4.bind(null,a))):(s1(),c1(),u1())}function C4(e){if(yt!==Oo){var t=ro.onRecoverableError;t(e,RH(null))}}function F4(e){to=wt(),sB(D$===null?$$:Bn,to,An,ml===Qs,qt),D$=ib=e}function T4(e){if((ei&e)!==0){var t=ka;ei&=~e,ka=null,(e&4194048)!==0&&(ye&4194048)===0&&(ll&4194048)===0&&(Pa(256),qn(ao,Gt(),t)),(e&62914560)!==0&&(ye&62914560)===0&&(ll&62914560)===0&&(Pa(4194304),qn(Sh,Gt(),t)),(e&2080374784)!==0&&(ye&2080374784)===0&&(ll&2080374784)===0&&(Pa(268435456),qn(xh,Gt(),t))}}function R4(){yt===lb&&(yt=Oo,iH($i,ro),yt=ob)}function s1(){if(yt===kL){yt=Oo;var e=ro,t=$i,a=ll,l=(t.flags&13878)!==0;if((t.subtreeFlags&13878)!==0||l){l=v.T,v.T=null;var n=it.p;it.p=Na;var r=ke;ke|=Il;try{J0=a,g0=e,ms=a$=!1,Fc(),nH(t,e,a),g0=J0=null,a=fb;var d=aB(e.containerInfo),s=a.focusedElem,p=a.selectionRange;if(d!==s&&s&&s.ownerDocument&&tB(s.ownerDocument.documentElement,s)){if(p!==null&&xD(s)){var{start:b,end:P}=p;if(P===void 0&&(P=b),"selectionStart"in s)s.selectionStart=b,s.selectionEnd=Math.min(P,s.value.length);else{var F=s.ownerDocument||document,C=F&&F.defaultView||window;if(C.getSelection){var x=C.getSelection(),G=s.textContent.length,ae=Math.min(p.start,G),pe=p.end===void 0?ae:Math.min(p.end,G);!x.extend&&ae>pe&&(d=pe,pe=ae,ae=d);var Je=eB(s,ae),E=eB(s,pe);if(Je&&E&&(x.rangeCount!==1||x.anchorNode!==Je.node||x.anchorOffset!==Je.offset||x.focusNode!==E.node||x.focusOffset!==E.offset)){var m=F.createRange();m.setStart(Je.node,Je.offset),x.removeAllRanges(),ae>pe?(x.addRange(m),x.extend(E.node,E.offset)):(m.setEnd(E.node,E.offset),x.addRange(m))}}}}F=[];for(x=s;x=x.parentNode;)x.nodeType===1&&F.push({element:x,left:x.scrollLeft,top:x.scrollTop});typeof s.focus==="function"&&s.focus();for(s=0;s<F.length;s++){var T=F[s];T.element.scrollLeft=T.left,T.element.scrollTop=T.top}}K0=!!bb,fb=bb=null}finally{ke=r,it.p=n,v.T=l}}e.current=t,yt=WL}}function c1(){if(yt===WL){yt=Oo;var e=ib;if(e!==null){Bn=wt();var t=to,a=Bn;!It||a<=t||(ka?ka.run(console.timeStamp.bind(console,e,t,a,ze,we,"secondary-light")):console.timeStamp(e,t,a,ze,we,"secondary-light"))}e=ro,t=$i,a=ll;var l=(t.flags&8772)!==0;if((t.subtreeFlags&8772)!==0||l){l=v.T,v.T=null;var n=it.p;it.p=Na;var r=ke;ke|=Il;try{J0=a,g0=e,Fc(),WA(e,t.alternate,t),g0=J0=null}finally{ke=r,it.p=n,v.T=l}}e=$$,t=D$,to=wt(),sB(t===null?e:Bn,to,An,ml===Qs,qt),yt=lb}}function u1(){if(yt===ob||yt===lb){if(yt===ob){var e=to;to=wt();var t=to,a=ml===Qs;!It||t<=e||(ka?ka.run(console.timeStamp.bind(console,a?"Interrupted View Transition":"Starting Animation",e,t,ze,we,a?"error":"secondary-light")):console.timeStamp(a?"Interrupted View Transition":"Starting Animation",e,t,ze,we,a?" error":"secondary-light")),ml!==Qs&&(ml=ZL)}yt=Oo,e=X0,X0=null,jF(),t=ro;var l=$i;a=ll;var n=eI,r=(a&335544064)===a?10262:10256;(r=l.actualDuration!==0||(l.subtreeFlags&r)!==0||(l.flags&r)!==0)?yt=u$:(yt=Oo,$i=ro=null,yH(t,t.pendingLanes),Di=0,gs=null);var d=t.pendingLanes;if(d===0&&(Br=null),r||JH(t),d=Tl(a),l=l.stateNode,Ia&&typeof Ia.onCommitFiberRoot==="function")try{var s=(l.current.flags&128)===128;switch(d){case Na:var p=ah;break;case Wl:p=lh;break;case Jo:p=s0;break;case mu:p=oh;break;default:p=s0}Ia.onCommitFiberRoot(c0,l,p,s)}catch(C){xo||(xo=!0,console.error("React instrumentation encountered an error: %o",C))}if(Qo&&t.memoizedUpdaters.clear(),H4(),n!==null){s=v.T,p=it.p,it.p=Na,v.T=null;try{var b=t.onRecoverableError;for(l=0;l<n.length;l++){var P=n[l],F=RH(P.stack);te(P.source,b,P.value,F)}}finally{v.T=s,it.p=p}}if(b=q0,P=N0,N0=null,b!==null&&(q0=null,P===null&&(P=[]),e!==null))for(F=0;F<b.length;F++)n=(0,b[F])(P),n!==void 0&&e.finished.finally(n);(ll&3)!==0&&Jd(),To(t),d=t.pendingLanes,(a&261930)!==0&&(d&42)!==0?(wu=!0,t===p$?Js++:(Js=0,p$=t)):(Js=0,p$=null),r||Kr(a,to),Md(0,!1)}}function RH(e){return e={componentStack:e},Object.defineProperty(e,"digest",{get:function(){console.error('You are accessing "digest" from the errorInfo object passed to onRecoverableError. This property is no longer provided as part of errorInfo but can be accessed as a property of the Error instance itself.')}}),e}function yH(e,t){(e.pooledCacheLanes&=t)===0&&(t=e.pooledCache,t!=null&&(e.pooledCache=null,Bd(t)))}function Jd(){return X0!==null&&(X0.skipTransition(),tI||(tI=!0,console.warn("A flushSync update cancelled a View Transition because it was called while the View Transition was still preparing. To preserve the synchronous semantics, React had to skip the View Transition. If you can, try to avoid flushSync() in a scenario that's likely to interfere.")),X0=null,ml=Qs),s1(),c1(),u1(),$1()}function $1(){if(yt!==u$)return!1;var e=ro,t=nb;nb=0;var a=Tl(ll),l=Jo===0||Jo>a?Jo:a;a=v.T;var n=it.p;try{it.p=l,v.T=null;var r=rb;rb=null,l=ro;var d=ll;if(yt=Oo,$i=ro=null,ll=0,(ke&(la|Il))!==Da)throw Error("Cannot flush passive effects while already rendering.");Pa(d),db=!0,h$=!1;var s=0;if(An=null,s=Gt(),ml===ZL)qn(to,s,ka);else{var p=to,b=s,P=ml===ab;!It||b<=p||(qt?qt.run(console.timeStamp.bind(console,P?"Waiting for Paint":"Waiting",p,b,ze,we,"secondary-light")):console.timeStamp(P?"Waiting for Paint":"Waiting",p,b,ze,we,"secondary-light"))}p=ke,ke|=Il;var F=l.current;Fc(),pH(F);var C=l.current;F=$$,Fc(),cH(l,C,d,r,F),JH(l),ke=p;var x=Gt();if(C=s,F=qt,An!==null?dB(C,x,An,!0,F):!It||x<=C||(F?F.run(console.timeStamp.bind(console,"Remaining Effects",C,x,ze,we,"secondary-dark")):console.timeStamp("Remaining Effects",C,x,ze,we,"secondary-dark")),Kr(d,x),Md(0,!1),h$?l===gs?Di++:(Di=0,gs=l):Di=0,h$=db=!1,Ia&&typeof Ia.onPostCommitFiberRoot==="function")try{Ia.onPostCommitFiberRoot(c0,l)}catch(ae){xo||(xo=!0,console.error("React instrumentation encountered an error: %o",ae))}var G=l.current.stateNode;return G.effectDuration=0,G.passiveEffectDuration=0,!0}finally{it.p=n,v.T=a,yH(e,t)}}function SH(e,t,a){t=$l(a,t),EB(t),t=yp(e.stateNode,t,2),e=Un(e,t,2),e!==null&&(Q(e,2),To(e))}function rt(e,t,a){if(v0=!1,e.tag===3)SH(e,e,a);else{for(;t!==null;){if(t.tag===3){SH(t,e,a);return}if(t.tag===1){var l=t.stateNode;if(typeof t.type.getDerivedStateFromError==="function"||typeof l.componentDidCatch==="function"&&(Br===null||!Br.has(l))){e=$l(a,e),EB(e),a=Sp(2),l=Un(t,a,2),l!==null&&(xp(a,l,t,e),Q(l,2),To(l));return}}t=t.return}console.error(`Internal React error: Attempted to capture a commit phase error inside a detached tree. This indicates a bug in React. Potential causes include deleting the same fiber more than once, committing an already-finished tree, or an inconsistent return pointer.

Error message:

%s`,a)}}function D1(e,t,a){var l=e.pingCache;if(l===null){l=e.pingCache=new fR;var n=new Set;l.set(t,n)}else n=l.get(t),n===void 0&&(n=new Set,l.set(t,n));n.has(a)||(tb=!0,n.add(a),l=y4.bind(null,e,t,a),Qo&&gd(e,a),t.then(l,l))}function y4(e,t,a){var l=e.pingCache;l!==null&&l.delete(t),e.pingedLanes|=e.suspendedLanes&a,e.warmLanes&=~a,(a&127)!==0?0>Xo&&(dr=Xo=wt(),is=qu("Promise Resolved"),sr=Nu):(a&4194048)!==0&&0>Nl&&(ao=Nl=wt(),ss=qu("Promise Resolved"),yh=Nu),fH()&&v.actQueue===null&&console.error(`A suspended resource finished loading inside a test, but the event was not wrapped in act(...).

When testing, code that resolves suspended data should be wrapped into act(...):

act(() => {
  /* finish loading suspended data */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act`),Bt===e&&(ye&a)===a&&(Rt===hr||Rt===l$&&(ye&62914560)===ye&&Gt()-d$<_L?(ke&la)===Da?e0(e,0):r$|=a:r$|=a,ui===ye&&(ui=0)),To(e)}function xH(e,t){t===0&&(t=gt()),e=La(e,t),e!==null&&(Q(e,t),To(e))}function S4(e){var t=e.memoizedState,a=0;t!==null&&(a=t.retryLane),xH(e,a)}function x4(e,t){var a=0;switch(e.tag){case 31:case 13:var{stateNode:l,memoizedState:n}=e;n!==null&&(a=n.retryLane);break;case 19:l=e.stateNode;break;case 22:l=e.stateNode._retryCache;break;default:throw Error("Pinged unknown suspense boundary type. This is probably a bug in React.")}l!==null&&l.delete(t),xH(e,a)}function p1(e,t,a){if((t.subtreeFlags&134225920)!==0)for(t=t.child;t!==null;){var l=e,n=t,r=n.type===Bu;r=a||r,n.tag!==22?n.flags&134217728?r&&te(n,QH,l,n):p1(l,n,r):n.memoizedState===null&&(r&&n.flags&134225920?te(n,QH,l,n):n.subtreeFlags&134217728&&te(n,p1,l,n,r)),t=t.sibling}}function QH(e,t){$t(!0);try{dH(t,Es),hH(t),sH(e,t.alternate,t,Es),uH(e,t,0,null,!1,0)}finally{$t(!1)}}function JH(e){var t=!0;e.current.mode&(Ea|eo)||(t=!1),p1(e,e.current,t)}function gH(e){if((ke&la)===Da){var t=e.tag;if(t===3||t===1||t===0||t===11||t===14||t===15){if(t=J(e)||"ReactComponent",b$!==null){if(b$.has(t))return;b$.add(t)}else b$=new Set([t]);te(e,function(){console.error("Can't perform a React state update on a component that hasn't mounted yet. This indicates that you have a side-effect in your render function that asynchronously tries to update the component. Move this work to useEffect instead.")})}}}function gd(e,t){Qo&&e.memoizedUpdaters.forEach(function(a){xe(e,a,t)})}function Q4(e,t){var a=v.actQueue;return a!==null?(a.push(t),HR):th(e,t)}function J4(e){fH()&&v.actQueue===null&&te(e,function(){console.error(`An update to %s inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act`,J(e))})}function To(e){e!==G0&&e.next===null&&(G0===null?Y0=G0=e:G0=G0.next=e),f$=!0,v.actQueue!==null?cb||(cb=!0,NH()):sb||(sb=!0,NH())}function Md(e,t){if(!ub&&f$){ub=!0;do{var a=!1;for(var l=Y0;l!==null;){if(!t)if(e!==0){var n=l.pendingLanes;if(n===0)var r=0;else{var d=l.suspendedLanes,s=l.pingedLanes;r=(1<<31-qa(42|e)+1)-1,r&=n&~(d&~s),r=r&201326741?r&201326741|1:r?r|2:0}r!==0&&(a=!0,qH(l,r))}else r=ye,r=_(l,l===Bt?r:0,l.cancelPendingCommit!==null||l.timeoutHandle!==fi),(r&3)===0||Be(l,r)||(a=!0,qH(l,r));l=l.next}}while(a);ub=!1}}function g4(){Ns=window.event,h1()}function h1(){f$=cb=sb=!1;var e=0;Ar!==0&&w4()&&(e=Ar);for(var t=Gt(),a=null,l=Y0;l!==null;){var n=l.next,r=MH(l,t);if(r===0)l.next=null,a===null?Y0=n:a.next=n,n===null&&(G0=a);else if(a=l,e!==0||(r&3)!==0)f$=!0;l=n}yt!==Oo&&yt!==u$||Md(e,!1),Ar!==0&&(Ar=0)}function MH(e,t){for(var{suspendedLanes:a,pingedLanes:l,expirationTimes:n}=e,r=e.pendingLanes&-62914561;0<r;){var d=31-qa(r),s=1<<d,p=n[d];if(p===-1){if((s&a)===0||(s&l)!==0)n[d]=jt(s,t)}else p<=t&&(e.expiredLanes|=s);r&=~s}if(t=Bt,a=ye,a=_(e,e===t?a:0,e.cancelPendingCommit!==null||e.timeoutHandle!==fi),l=e.callbackNode,a===0||e===t&&(ct===si||ct===ci)||e.cancelPendingCommit!==null)return l!==null&&b1(l),e.callbackNode=null,e.callbackPriority=0;if((a&3)===0||Be(e,a)){if(t=a&-a,t!==e.callbackPriority||v.actQueue!==null&&l!==$b)b1(l);else return t;switch(Tl(a)){case Na:case Wl:a=lh;break;case Jo:a=s0;break;case mu:a=oh;break;default:a=s0}return l=XH.bind(null,e),v.actQueue!==null?(v.actQueue.push(l),a=$b):a=th(a,l),e.callbackPriority=t,e.callbackNode=a,t}return l!==null&&b1(l),e.callbackPriority=2,e.callbackNode=null,2}function XH(e,t){if(wu=Gu=!1,Ns=window.event,yt!==Oo&&yt!==u$)return e.callbackNode=null,e.callbackPriority=0,null;var a=e.callbackNode;if(ml===c$&&(ml=ab),Jd()&&e.callbackNode!==a)return null;var l=ye;if(l=_(e,e===Bt?l:0,e.cancelPendingCommit!==null||e.timeoutHandle!==fi),l===0)return null;return AH(e,l,t),MH(e,Gt()),e.callbackNode!=null&&e.callbackNode===a?XH.bind(null,e):null}function qH(e,t){if(Jd())return null;Gu=wu,wu=!1,AH(e,t,!0)}function b1(e){e!==$b&&e!==null&&zF(e)}function NH(){v.actQueue!==null&&v.actQueue.push(function(){return h1(),null}),yR(function(){(ke&(la|Il))!==Da?th(ah,g4):h1()})}function f1(){if(Ar===0){var e=$r;e===0&&(e=Lu,Lu<<=1,(Lu&261888)===0&&(Lu=256)),Ar=e}return Ar}function vH(e){if(e==null||typeof e==="symbol"||typeof e==="boolean")return null;if(typeof e==="function")return e;return nt(e,"action"),pd(e)}function M4(e,t,a,l,n){if(t==="submit"&&a&&a.stateNode===n){var r=vH((n[va]||null).action),d=l.submitter;d&&(t=(t=d[va]||null)?vH(t.formAction):d.getAttribute("formAction"),t!==null&&(r=t,d=null));var s=new Su("action","action",null,l,n);e.push({event:s,listeners:[{instance:null,listener:function(){if(l.defaultPrevented){if(Ar!==0){var p=new FormData(n,d),b={pending:!0,data:p,method:n.method,action:r};Object.freeze(b),Ip(a,b,null,p)}}else typeof r==="function"&&(s.preventDefault(),p=new FormData(n,d),b={pending:!0,data:p,method:n.method,action:r},Object.freeze(b),Ip(a,b,r,p))},currentTarget:n}]})}}function cu(e,t,a){e.currentTarget=a;try{t(e)}catch(l){Ah(l)}e.currentTarget=null}function YH(e,t){t=(t&4)!==0;for(var a=0;a<e.length;a++){var l=e[a];e:{var n=void 0,r=l.event;if(l=l.listeners,t)for(var d=l.length-1;0<=d;d--){var s=l[d],p=s.instance,b=s.currentTarget;if(s=s.listener,p!==n&&r.isPropagationStopped())break e;p!==null?te(p,cu,r,s,b):cu(r,s,b),n=p}else for(d=0;d<l.length;d++){if(s=l[d],p=s.instance,b=s.currentTarget,s=s.listener,p!==n&&r.isPropagationStopped())break e;p!==null?te(p,cu,r,s,b):cu(r,s,b),n=p}}}}function Ke(e,t){Db.has(e)||console.error('Did not expect a listenToNonDelegatedEvent() call for "%s". This is a bug in React. Please file an issue.',e);var a=t[eP];a===void 0&&(a=t[eP]=new Set);var l=e+"__bubble";a.has(l)||(GH(t,e,2,!1),a.add(l))}function B1(e,t,a){Db.has(e)&&!t&&console.error('Did not expect a listenToNativeEvent() call for "%s" in the bubble phase. This is a bug in React. Please file an issue.',e);var l=0;t&&(l|=4),GH(a,e,l,t)}function A1(e){if(!e[B$]){e[B$]=!0,aP.forEach(function(a){a!=="selectionchange"&&(Db.has(a)||B1(a,!1,e),B1(a,!0,e))});var t=e.nodeType===9?e:e.ownerDocument;t===null||t[B$]||(t[B$]=!0,B1("selectionchange",!1,t))}}function GH(e,t,a,l){switch(q2(t)){case Na:var n=MF;break;case Wl:n=XF;break;default:n=N1}a=n.bind(null,t,a,e),n=void 0,!sh||t!=="touchstart"&&t!=="touchmove"&&t!=="wheel"||(n=!0),l?n!==void 0?e.addEventListener(t,a,{capture:!0,passive:n}):e.addEventListener(t,a,!0):n!==void 0?e.addEventListener(t,a,{passive:n}):e.addEventListener(t,a,!1)}function H1(e,t,a,l,n){var r=l;if((t&1)===0&&(t&2)===0&&l!==null)e:for(;;){if(l===null)return;var d=l.tag;if(d===3||d===4){var s=l.stateNode.containerInfo;if(s===n)break;if(d===4)for(d=l.return;d!==null;){var p=d.tag;if((p===3||p===4)&&d.stateNode.containerInfo===n)return;d=d.return}for(;s!==null;){if(d=Sr(s),d===null)return;if(p=d.tag,p===5||p===6||p===26||p===27){l=r=d;continue e}s=s.parentNode}}l=l.return}wf(function(){var b=r,P=RD(a),F=[];e:{var C=NP.get(e);if(C!==void 0){var x=Su,G=e;switch(e){case"keypress":if(sc(a)===0)break e;case"keydown":case"keyup":x=QT;break;case"focusin":G="focus",x=Dh;break;case"focusout":G="blur",x=Dh;break;case"beforeblur":case"afterblur":x=Dh;break;case"click":if(a.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":x=mP;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":x=PT;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":x=qT;break;case gP:case MP:case XP:x=ET;break;case qP:x=vT;break;case"scroll":case"scrollend":x=AT;break;case"wheel":x=GT;break;case"copy":case"cut":case"paste":x=CT;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":x=FP;break;case"submit":x=MT;break;case"toggle":case"beforetoggle":x=OT}var ae=(t&4)!==0,pe=!ae&&(e==="scroll"||e==="scrollend"),Je=ae?C!==null?C+"Capture":null:C;ae=[];for(var E=b,m;E!==null;){var T=E;if(m=T.stateNode,T=T.tag,T!==5&&T!==26&&T!==27||m===null||Je===null||(T=hd(E,Je),T!=null&&ae.push(Xd(E,T,m))),pe)break;E=E.return}0<ae.length&&(C=new x(C,G,null,a,P),F.push({event:C,listeners:ae}))}}if((t&7)===0){e:{if(x=e==="mouseover"||e==="pointerover",C=e==="mouseout"||e==="pointerout",x&&a!==_d&&(G=a.relatedTarget||a.fromElement)&&(Sr(G)||G[tr]))break e;if(C||x){if(G=P.window===P?P:(x=P.ownerDocument)?x.defaultView||x.parentWindow:window,C){if(x=a.relatedTarget||a.toElement,C=b,x=x?Sr(x):null,x!==null&&(pe=Y(x),ae=x.tag,x!==pe||ae!==5&&ae!==27&&ae!==6))x=null}else C=null,x=b;if(C!==x){if(ae=mP,T="onMouseLeave",Je="onMouseEnter",E="mouse",e==="pointerout"||e==="pointerover")ae=FP,T="onPointerLeave",Je="onPointerEnter",E="pointer";pe=C==null?G:sd(C),m=x==null?G:sd(x),G=new ae(T,E+"leave",C,a,P),G.target=pe,G.relatedTarget=m,T=null,Sr(P)===b&&(ae=new ae(Je,E+"enter",x,a,P),ae.target=m,ae.relatedTarget=pe,T=ae),pe=T,ae=C&&x?fe(C,x,X4):null,C!==null&&wH(F,G,C,ae,!1),x!==null&&pe!==null&&wH(F,pe,x,ae,!0)}}}e:{if(C=b?sd(b):window,x=C.nodeName&&C.nodeName.toLowerCase(),x==="select"||x==="input"&&C.type==="file")var q=Vf;else if(jf(C))if(QP)q=UC;else{q=wC;var U=GC}else x=C.nodeName,!x||x.toLowerCase()!=="input"||C.type!=="checkbox"&&C.type!=="radio"?b&&Dd(b.elementType)&&(q=Vf):q=OC;if(q&&(q=q(e,b))){_f(F,q,a,P);break e}U&&U(e,C,b)}switch(U=b?sd(b):window,e){case"focusin":if(jf(U)||U.contentEditable==="true")f0=U,hh=b,as=null;break;case"focusout":as=hh=f0=null;break;case"mousedown":bh=!0;break;case"contextmenu":case"mouseup":case"dragend":bh=!1,lB(F,a,P);break;case"selectionchange":if(jT)break;case"keydown":case"keyup":lB(F,a,P)}var Ie;if(ph)e:{switch(e){case"compositionstart":var he="onCompositionStart";break e;case"compositionend":he="onCompositionEnd";break e;case"compositionupdate":he="onCompositionUpdate";break e}he=void 0}else b0?zf(e,a)&&(he="onCompositionEnd"):e==="keydown"&&a.keyCode===TP&&(he="onCompositionStart");if(he&&(RP&&a.locale!=="ko"&&(b0||he!=="onCompositionStart"?he==="onCompositionEnd"&&b0&&(Ie=Of()):(ar=P,ch=("value"in ar)?ar.value:ar.textContent,b0=!0)),U=uu(b,he),0<U.length&&(he=new CP(he,e,null,a,P),F.push({event:he,listeners:U}),Ie?he.data=Ie:(Ie=Kf(a),Ie!==null&&(he.data=Ie)))),Ie=zT?qC(e,a):NC(e,a))he=uu(b,"onBeforeInput"),0<he.length&&(U=new TT("onBeforeInput","beforeinput",null,a,P),F.push({event:U,listeners:he}),U.data=Ie);M4(F,e,b,a,P)}YH(F,t)})}function Xd(e,t,a){return{instance:e,listener:t,currentTarget:a}}function uu(e,t){for(var a=t+"Capture",l=[];e!==null;){var n=e,r=n.stateNode;if(n=n.tag,n!==5&&n!==26&&n!==27||r===null||(n=hd(e,a),n!=null&&l.unshift(Xd(e,n,r)),n=hd(e,t),n!=null&&l.push(Xd(e,n,r))),e.tag===3)return l;e=e.return}return[]}function X4(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5&&e.tag!==27);return e?e:null}function wH(e,t,a,l,n){for(var r=t._reactName,d=[];a!==null&&a!==l;){var s=a,p=s.alternate,b=s.stateNode;if(s=s.tag,p!==null&&p===l)break;s!==5&&s!==26&&s!==27||b===null||(p=b,n?(b=hd(a,r),b!=null&&d.unshift(Xd(a,b,p))):n||(b=hd(a,r),b!=null&&d.push(Xd(a,b,p)))),a=a.return}d.length!==0&&e.push({event:t,listeners:d})}function P1(e,t){JC(e,t),e!=="input"&&e!=="textarea"&&e!=="select"||t==null||t.value!==null||IP||(IP=!0,e==="select"&&t.multiple?console.error("`value` prop on `%s` should not be null. Consider using an empty array when `multiple` is set to `true` to clear the component or `undefined` for uncontrolled components.",e):console.error("`value` prop on `%s` should not be null. Consider using an empty string to clear the component or `undefined` for uncontrolled components.",e));var a={registrationNameDependencies:_r,possibleRegistrationNames:nh};Dd(e)||typeof t.is==="string"||MC(e,t,a),t.contentEditable&&!t.suppressContentEditableWarning&&t.children!=null&&console.error("A component is `contentEditable` and contains `children` managed by React. It is now your responsibility to guarantee that none of those nodes are unexpectedly modified or duplicated. This is probably not intentional.")}function da(e,t,a,l){t!==a&&(a=Zn(a),Zn(t)!==a&&(l[e]=t))}function OH(e){return!!(e.getAttribute("vt-share")||e.getAttribute("vt-exit")||e.getAttribute("vt-enter")||e.getAttribute("vt-update"))}function UH(e){if(!OH(e))return!1;var t=e.getAttribute("vt-name");return e=e.style["view-transition-name"],t?t===e:e.startsWith("_T_")}function q4(e,t,a){t.forEach(function(l){l==="style"?e.getAttribute(l)!==""&&(l=e.style,(l.length===1&&l[0]==="view-transition-name"||l.length===2&&l[0]==="view-transition-class"&&l[1]==="view-transition-name")&&UH(e)||(a.style=I1(e))):a[jH(l)]=e.getAttribute(l)})}function Ro(e,t){t===!1?console.error("Expected `%s` listener to be a function, instead got `false`.\n\nIf you used to conditionally omit it with %s={condition && value}, pass %s={condition ? value : undefined} instead.",e,e,e):console.error("Expected `%s` listener to be a function, instead got a value of `%s` type.",e,typeof t)}function zH(e,t){return e=e.namespaceURI===Tu||e.namespaceURI===$0?e.ownerDocument.createElementNS(e.namespaceURI,e.tagName):e.ownerDocument.createElement(e.tagName),e.innerHTML=t,e.innerHTML}function Zn(e){return Wo(e)&&(console.error("The provided HTML markup uses a value of unsupported type %s. This value must be coerced to a string before using it here.",ko(e)),$o(e)),(typeof e==="string"?e:""+e).replace(PR,`
`).replace(LR,"")}function KH(e,t){return t=Zn(t),Zn(e)===t?!0:!1}function Dt(e,t,a,l,n,r){switch(a){case"children":if(typeof l==="string")dc(l,t,!1),t==="body"||t==="textarea"&&l===""||$d(e,l);else if(typeof l==="number"||typeof l==="bigint")dc(""+l,t,!1),t!=="body"&&$d(e,""+l);else return;break;case"className":rc(e,"class",l);break;case"tabIndex":rc(e,"tabindex",l);break;case"dir":case"role":case"viewBox":case"width":case"height":rc(e,a,l);break;case"style":vf(e,l,r);return;case"data":if(t!=="object"){rc(e,"data",l);break}case"src":case"href":if(l===""&&(t!=="a"||a!=="href")){a==="src"?console.error('An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to %s instead of an empty string.',a,a):console.error('An empty string ("") was passed to the %s attribute. To fix this, either do not render the element at all or pass null to %s instead of an empty string.',a,a),e.removeAttribute(a);break}if(l==null||typeof l==="function"||typeof l==="symbol"||typeof l==="boolean"){e.removeAttribute(a);break}nt(l,a),l=pd(l),e.setAttribute(a,l);break;case"action":case"formAction":if(l!=null&&(t==="form"?a==="formAction"?console.error("You can only pass the formAction prop to <input> or <button>. Use the action prop on <form>."):typeof l==="function"&&(n.encType==null&&n.method==null||P$||(P$=!0,console.error("Cannot specify a encType or method for a form that specifies a function as the action. React provides those automatically. They will get overridden.")),n.target==null||H$||(H$=!0,console.error("Cannot specify a target for a form that specifies a function as the action. The function will always be executed in the same window."))):t==="input"||t==="button"?a==="action"?console.error("You can only pass the action prop to <form>. Use the formAction prop on <input> or <button>."):t!=="input"||n.type==="submit"||n.type==="image"||A$?t!=="button"||n.type==null||n.type==="submit"||A$?typeof l==="function"&&(n.name==null||rI||(rI=!0,console.error('Cannot specify a "name" prop for a button that specifies a function as a formAction. React needs it to encode which action should be invoked. It will get overridden.')),n.formEncType==null&&n.formMethod==null||P$||(P$=!0,console.error("Cannot specify a formEncType or formMethod for a button that specifies a function as a formAction. React provides those automatically. They will get overridden.")),n.formTarget==null||H$||(H$=!0,console.error("Cannot specify a formTarget for a button that specifies a function as a formAction. The function will always be executed in the same window."))):(A$=!0,console.error('A button can only specify a formAction along with type="submit" or no type.')):(A$=!0,console.error('An input can only specify a formAction along with type="submit" or type="image".')):a==="action"?console.error("You can only pass the action prop to <form>."):console.error("You can only pass the formAction prop to <input> or <button>.")),typeof l==="function"){e.setAttribute(a,"javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");break}else typeof r==="function"&&(a==="formAction"?(t!=="input"&&Dt(e,t,"name",n.name,n,null),Dt(e,t,"formEncType",n.formEncType,n,null),Dt(e,t,"formMethod",n.formMethod,n,null),Dt(e,t,"formTarget",n.formTarget,n,null)):(Dt(e,t,"encType",n.encType,n,null),Dt(e,t,"method",n.method,n,null),Dt(e,t,"target",n.target,n,null)));if(l==null||typeof l==="symbol"||typeof l==="boolean"){e.removeAttribute(a);break}nt(l,a),l=pd(l),e.setAttribute(a,l);break;case"onClick":l!=null&&(typeof l!=="function"&&Ro(a,l),e.onclick=ho);return;case"onScroll":l!=null&&(typeof l!=="function"&&Ro(a,l),Ke("scroll",e));return;case"onScrollEnd":l!=null&&(typeof l!=="function"&&Ro(a,l),Ke("scrollend",e));return;case"dangerouslySetInnerHTML":if(l!=null){if(typeof l!=="object"||!("__html"in l))throw Error("`props.dangerouslySetInnerHTML` must be in the form `{__html: ...}`. Please visit https://react.dev/link/dangerously-set-inner-html for more information.");if(a=l.__html,a!=null){if(n.children!=null)throw Error("Can only set one of `children` or `props.dangerouslySetInnerHTML`.");(r!=null?r.__html:void 0)!==a&&(e.innerHTML=a)}}break;case"multiple":e.multiple=l&&typeof l!=="function"&&typeof l!=="symbol";break;case"muted":e.muted=l&&typeof l!=="function"&&typeof l!=="symbol";break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":break;case"autoFocus":break;case"xlinkHref":if(l==null||typeof l==="function"||typeof l==="boolean"||typeof l==="symbol"){e.removeAttribute("xlink:href");break}nt(l,a),a=pd(l),e.setAttributeNS(pi,"xlink:href",a);break;case"contentEditable":case"spellCheck":case"draggable":case"value":case"autoReverse":case"externalResourcesRequired":case"focusable":case"preserveAlpha":l!=null&&typeof l!=="function"&&typeof l!=="symbol"?(nt(l,a),e.setAttribute(a,l)):e.removeAttribute(a);break;case"inert":l!==""||L$[a]||(L$[a]=!0,console.error("Received an empty string for a boolean attribute `%s`. This will treat the attribute as if it were false. Either pass `false` to silence this warning, or pass `true` if you used an empty string in earlier versions of React to indicate this attribute is true.",a));case"allowFullScreen":case"async":case"autoPlay":case"controls":case"credentialless":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":l&&typeof l!=="function"&&typeof l!=="symbol"?e.setAttribute(a,""):e.removeAttribute(a);break;case"capture":case"download":l===!0?e.setAttribute(a,""):l!==!1&&l!=null&&typeof l!=="function"&&typeof l!=="symbol"?(nt(l,a),e.setAttribute(a,l)):e.removeAttribute(a);break;case"cols":case"rows":case"size":case"span":l!=null&&typeof l!=="function"&&typeof l!=="symbol"&&!isNaN(l)&&1<=l?(nt(l,a),e.setAttribute(a,l)):e.removeAttribute(a);break;case"rowSpan":case"start":l==null||typeof l==="function"||typeof l==="symbol"||isNaN(l)?e.removeAttribute(a):(nt(l,a),e.setAttribute(a,l));break;case"popover":Ke("beforetoggle",e),Ke("toggle",e),nc(e,"popover",l);break;case"xlinkActuate":tn(e,pi,"xlink:actuate",l);break;case"xlinkArcrole":tn(e,pi,"xlink:arcrole",l);break;case"xlinkRole":tn(e,pi,"xlink:role",l);break;case"xlinkShow":tn(e,pi,"xlink:show",l);break;case"xlinkTitle":tn(e,pi,"xlink:title",l);break;case"xlinkType":tn(e,pi,"xlink:type",l);break;case"xmlBase":tn(e,pb,"xml:base",l);break;case"xmlLang":tn(e,pb,"xml:lang",l);break;case"xmlSpace":tn(e,pb,"xml:space",l);break;case"is":r!=null&&console.error('Cannot update the "is" prop after it has been initialized.'),nc(e,"is",l);break;case"innerText":case"textContent":return;case"popoverTarget":iI||l==null||typeof l!=="object"||(iI=!0,console.error("The `popoverTarget` prop expects the ID of an Element as a string. Received %s instead.",l));default:if(!(2<a.length)||a[0]!=="o"&&a[0]!=="O"||a[1]!=="n"&&a[1]!=="N")a=Yf(a),nc(e,a,l);else{_r.hasOwnProperty(a)&&l!=null&&typeof l!=="function"&&Ro(a,l);return}}lt=!0}function L1(e,t,a,l,n,r){switch(a){case"style":vf(e,l,r);return;case"dangerouslySetInnerHTML":if(l!=null){if(typeof l!=="object"||!("__html"in l))throw Error("`props.dangerouslySetInnerHTML` must be in the form `{__html: ...}`. Please visit https://react.dev/link/dangerously-set-inner-html for more information.");if(a=l.__html,a!=null){if(n.children!=null)throw Error("Can only set one of `children` or `props.dangerouslySetInnerHTML`.");(r!=null?r.__html:void 0)!==a&&(e.innerHTML=a)}}break;case"children":if(typeof l==="string")$d(e,l);else if(typeof l==="number"||typeof l==="bigint")$d(e,""+l);else return;break;case"onScroll":l!=null&&(typeof l!=="function"&&Ro(a,l),Ke("scroll",e));return;case"onScrollEnd":l!=null&&(typeof l!=="function"&&Ro(a,l),Ke("scrollend",e));return;case"onClick":l!=null&&(typeof l!=="function"&&Ro(a,l),e.onclick=ho);return;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"innerHTML":case"ref":return;case"innerText":case"textContent":return;default:if(_r.hasOwnProperty(a))l!=null&&typeof l!=="function"&&Ro(a,l);else e:{if(a[0]==="o"&&a[1]==="n"&&(n=a.endsWith("Capture"),r=a.slice(2,n?a.length-7:void 0),t=e[va]||null,t=t!=null?t[a]:null,typeof t==="function"&&e.removeEventListener(r,t,n),typeof l==="function")){typeof t!=="function"&&t!==null&&(a in e?e[a]=null:e.hasAttribute(a)&&e.removeAttribute(a)),e.addEventListener(r,l,n);break e}lt=!0,a in e?e[a]=l:l===!0?e.setAttribute(a,""):nc(e,a,l)}return}lt=!0}function ha(e,t,a){switch(P1(t,a),t){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"img":Ke("error",e),Ke("load",e);var l=!1,n=!1,r;for(r in a)if(a.hasOwnProperty(r)){var d=a[r];if(d!=null)switch(r){case"src":l=!0;break;case"srcSet":n=!0;break;case"children":case"dangerouslySetInnerHTML":throw Error(t+" is a void element tag and must neither have `children` nor use `dangerouslySetInnerHTML`.");default:Dt(e,t,r,d,a,null)}}n&&Dt(e,t,"srcSet",a.srcSet,a,null),l&&Dt(e,t,"src",a.src,a,null);return;case"input":Xi("input",a),Ke("invalid",e);var s=r=d=n=null,p=null,b=null;for(l in a)if(a.hasOwnProperty(l)){var P=a[l];if(P!=null)switch(l){case"name":n=P;break;case"type":d=P;break;case"checked":p=P;break;case"defaultChecked":b=P;break;case"value":r=P;break;case"defaultValue":s=P;break;case"children":case"dangerouslySetInnerHTML":if(P!=null)throw Error(t+" is a void element tag and must neither have `children` nor use `dangerouslySetInnerHTML`.");break;default:Dt(e,t,l,P,a,null)}}Ef(e,a),mf(e,r,s,p,b,d,n,!1);return;case"select":Xi("select",a),Ke("invalid",e),l=d=r=null;for(n in a)if(a.hasOwnProperty(n)&&(s=a[n],s!=null))switch(n){case"value":r=s;break;case"defaultValue":d=s;break;case"multiple":l=s;default:Dt(e,t,n,s,a,null)}Tf(e,a),t=r,a=d,e.multiple=!!l,t!=null?qi(e,!!l,t,!1):a!=null&&qi(e,!!l,a,!0);return;case"textarea":Xi("textarea",a),Ke("invalid",e),r=n=l=null;for(d in a)if(a.hasOwnProperty(d)&&(s=a[d],s!=null))switch(d){case"value":l=s;break;case"defaultValue":n=s;break;case"children":r=s;break;case"dangerouslySetInnerHTML":if(s!=null)throw Error("`dangerouslySetInnerHTML` does not make sense on <textarea>.");break;default:Dt(e,t,d,s,a,null)}Rf(e,a),Sf(e,l,n,r);return;case"option":Cf(e,a);for(p in a)if(a.hasOwnProperty(p)&&(l=a[p],l!=null))switch(p){case"selected":e.selected=l&&typeof l!=="function"&&typeof l!=="symbol";break;default:Dt(e,t,p,l,a,null)}return;case"dialog":Ke("beforetoggle",e),Ke("toggle",e),Ke("cancel",e),Ke("close",e);break;case"iframe":case"object":Ke("load",e);break;case"video":case"audio":for(l=0;l<Ms.length;l++)Ke(Ms[l],e);break;case"image":Ke("error",e),Ke("load",e);break;case"details":Ke("toggle",e);break;case"embed":case"source":case"link":Ke("error",e),Ke("load",e);case"area":case"base":case"br":case"col":case"hr":case"keygen":case"meta":case"param":case"track":case"wbr":case"menuitem":for(b in a)if(a.hasOwnProperty(b)&&(l=a[b],l!=null))switch(b){case"children":case"dangerouslySetInnerHTML":throw Error(t+" is a void element tag and must neither have `children` nor use `dangerouslySetInnerHTML`.");default:Dt(e,t,b,l,a,null)}return;default:if(Dd(t)){for(P in a)a.hasOwnProperty(P)&&(l=a[P],l!==void 0&&L1(e,t,P,l,a,void 0));return}}for(s in a)a.hasOwnProperty(s)&&(l=a[s],l!=null&&Dt(e,t,s,l,a,null))}function N4(e,t,a,l){switch(P1(t,l),t){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"input":var n=null,r=null,d=null,s=null,p=null,b=null,P=null;for(x in a){var F=a[x];if(a.hasOwnProperty(x)&&F!=null)switch(x){case"checked":break;case"value":break;case"defaultValue":p=F;default:l.hasOwnProperty(x)||Dt(e,t,x,null,l,F)}}for(var C in l){var x=l[C];if(F=a[C],l.hasOwnProperty(C)&&(x!=null||F!=null))switch(C){case"type":x!==F&&(lt=!0),r=x;break;case"name":x!==F&&(lt=!0),n=x;break;case"checked":x!==F&&(lt=!0),b=x;break;case"defaultChecked":x!==F&&(lt=!0),P=x;break;case"value":x!==F&&(lt=!0),d=x;break;case"defaultValue":x!==F&&(lt=!0),s=x;break;case"children":case"dangerouslySetInnerHTML":if(x!=null)throw Error(t+" is a void element tag and must neither have `children` nor use `dangerouslySetInnerHTML`.");break;default:x!==F&&Dt(e,t,C,x,l,F)}}t=a.type==="checkbox"||a.type==="radio"?a.checked!=null:a.value!=null,l=l.type==="checkbox"||l.type==="radio"?l.checked!=null:l.value!=null,t||!l||nI||(console.error("A component is changing an uncontrolled input to be controlled. This is likely caused by the value changing from undefined to a defined value, which should not happen. Decide between using a controlled or uncontrolled input element for the lifetime of the component. More info: https://react.dev/link/controlled-components"),nI=!0),!t||l||oI||(console.error("A component is changing a controlled input to be uncontrolled. This is likely caused by the value changing from a defined to undefined, which should not happen. Decide between using a controlled or uncontrolled input element for the lifetime of the component. More info: https://react.dev/link/controlled-components"),oI=!0),LD(e,d,s,p,b,P,r,n);return;case"select":x=d=s=C=null;for(r in a)if(p=a[r],a.hasOwnProperty(r)&&p!=null)switch(r){case"value":break;case"multiple":x=p;default:l.hasOwnProperty(r)||Dt(e,t,r,null,l,p)}for(n in l)if(r=l[n],p=a[n],l.hasOwnProperty(n)&&(r!=null||p!=null))switch(n){case"value":r!==p&&(lt=!0),C=r;break;case"defaultValue":r!==p&&(lt=!0),s=r;break;case"multiple":r!==p&&(lt=!0),d=r;default:r!==p&&Dt(e,t,n,r,l,p)}l=s,t=d,a=x,C!=null?qi(e,!!t,C,!1):!!a!==!!t&&(l!=null?qi(e,!!t,l,!0):qi(e,!!t,t?[]:"",!1));return;case"textarea":x=C=null;for(s in a)if(n=a[s],a.hasOwnProperty(s)&&n!=null&&!l.hasOwnProperty(s))switch(s){case"value":break;case"children":break;default:Dt(e,t,s,null,l,n)}for(d in l)if(n=l[d],r=a[d],l.hasOwnProperty(d)&&(n!=null||r!=null))switch(d){case"value":n!==r&&(lt=!0),C=n;break;case"defaultValue":n!==r&&(lt=!0),x=n;break;case"children":break;case"dangerouslySetInnerHTML":if(n!=null)throw Error("`dangerouslySetInnerHTML` does not make sense on <textarea>.");break;default:n!==r&&Dt(e,t,d,n,l,r)}yf(e,C,x);return;case"option":for(var G in a)if(C=a[G],a.hasOwnProperty(G)&&C!=null&&!l.hasOwnProperty(G))switch(G){case"selected":e.selected=!1;break;default:Dt(e,t,G,null,l,C)}for(p in l)if(C=l[p],x=a[p],l.hasOwnProperty(p)&&C!==x&&(C!=null||x!=null))switch(p){case"selected":C!==x&&(lt=!0),e.selected=C&&typeof C!=="function"&&typeof C!=="symbol";break;default:Dt(e,t,p,C,l,x)}return;case"img":case"link":case"area":case"base":case"br":case"col":case"embed":case"hr":case"keygen":case"meta":case"param":case"source":case"track":case"wbr":case"menuitem":for(var ae in a)C=a[ae],a.hasOwnProperty(ae)&&C!=null&&!l.hasOwnProperty(ae)&&Dt(e,t,ae,null,l,C);for(b in l)if(C=l[b],x=a[b],l.hasOwnProperty(b)&&C!==x&&(C!=null||x!=null))switch(b){case"children":case"dangerouslySetInnerHTML":if(C!=null)throw Error(t+" is a void element tag and must neither have `children` nor use `dangerouslySetInnerHTML`.");break;default:Dt(e,t,b,C,l,x)}return;default:if(Dd(t)){for(var pe in a)C=a[pe],a.hasOwnProperty(pe)&&C!==void 0&&!l.hasOwnProperty(pe)&&L1(e,t,pe,void 0,l,C);for(P in l)C=l[P],x=a[P],!l.hasOwnProperty(P)||C===x||C===void 0&&x===void 0||L1(e,t,P,C,l,x);return}}for(var Je in a)C=a[Je],a.hasOwnProperty(Je)&&C!=null&&!l.hasOwnProperty(Je)&&Dt(e,t,Je,null,l,C);for(F in l)C=l[F],x=a[F],!l.hasOwnProperty(F)||C===x||C==null&&x==null||Dt(e,t,F,C,l,x)}function jH(e){switch(e){case"class":return"className";case"for":return"htmlFor";default:return e}}function I1(e){for(var t={},a=e.style,l=0;l<a.length;l++){var n=a[l];n==="view-transition-name"&&UH(e)||(t[n]=a.getPropertyValue(n))}return t}function _H(e,t,a){if(t!=null&&typeof t!=="object")console.error("The `style` prop expects a mapping from style properties to values, not a string. For example, style={{marginRight: spacing + 'em'}} when using JSX.");else{var l,n=l="",r;for(r in t)if(t.hasOwnProperty(r)){var d=t[r];d!=null&&typeof d!=="boolean"&&d!==""&&(r.indexOf("--")===0?(Xn(d,r),l+=n+r+":"+(""+d).trim()):typeof d!=="number"||d===0||PP.has(r)?(Xn(d,r),l+=n+r.replace(bP,"-$1").toLowerCase().replace(fP,"-ms-")+":"+(""+d).trim()):l+=n+r.replace(bP,"-$1").toLowerCase().replace(fP,"-ms-")+":"+d+"px",n=";")}l=l||null,t=e.getAttribute("style"),t!==l&&(l=Zn(l),t=Zn(t),t===l||t[t.length-1]===";"&&OH(e)||(a.style=I1(e)))}}function xl(e,t,a,l,n,r){if(n.delete(a),e=e.getAttribute(a),e===null)switch(typeof l){case"undefined":case"function":case"symbol":case"boolean":return}else if(l!=null)switch(typeof l){case"function":case"symbol":case"boolean":break;default:if(nt(l,t),e===""+l)return}da(t,e,l,r)}function VH(e,t,a,l,n,r){if(n.delete(a),e=e.getAttribute(a),e===null){switch(typeof l){case"function":case"symbol":return}if(!l)return}else switch(typeof l){case"function":case"symbol":break;default:if(l)return}da(t,e,l,r)}function E1(e,t,a,l,n,r){if(n.delete(a),e=e.getAttribute(a),e===null)switch(typeof l){case"undefined":case"function":case"symbol":return}else if(l!=null)switch(typeof l){case"function":case"symbol":break;default:if(nt(l,a),e===""+l)return}da(t,e,l,r)}function ZH(e,t,a,l,n,r){if(n.delete(a),e=e.getAttribute(a),e===null)switch(typeof l){case"undefined":case"function":case"symbol":case"boolean":return;default:if(isNaN(l))return}else if(l!=null)switch(typeof l){case"function":case"symbol":case"boolean":break;default:if(!isNaN(l)&&(nt(l,t),e===""+l))return}da(t,e,l,r)}function m1(e,t,a,l,n,r){if(n.delete(a),e=e.getAttribute(a),e===null)switch(typeof l){case"undefined":case"function":case"symbol":case"boolean":return}else if(l!=null)switch(typeof l){case"function":case"symbol":case"boolean":break;default:if(nt(l,t),a=pd(""+l),e===a)return}da(t,e,l,r)}function kH(e,t,a,l){for(var n={},r=new Set,d=e.attributes,s=0;s<d.length;s++)switch(d[s].name.toLowerCase()){case"value":break;case"checked":break;case"selected":break;case"vt-name":case"vt-update":case"vt-enter":case"vt-exit":case"vt-share":case"vt-parent-enter":case"vt-parent-exit":break;default:r.add(d[s].name)}if(Dd(t)){for(var p in a)if(a.hasOwnProperty(p)){var b=a[p];if(b!=null){if(_r.hasOwnProperty(p))typeof b!=="function"&&Ro(p,b);else if(a.suppressHydrationWarning!==!0)switch(p){case"children":typeof b!=="string"&&typeof b!=="number"||da("children",e.textContent,b,n);continue;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":continue;case"dangerouslySetInnerHTML":d=e.innerHTML,b=b?b.__html:void 0,b!=null&&(b=zH(e,b),da(p,d,b,n));continue;case"style":r.delete(p),_H(e,b,n);continue;case"offsetParent":case"offsetTop":case"offsetLeft":case"offsetWidth":case"offsetHeight":case"isContentEditable":case"outerText":case"outerHTML":r.delete(p.toLowerCase()),console.error("Assignment to read-only property will result in a no-op: `%s`",p);continue;case"className":r.delete("class"),d=Pf(e,"class",b),da("className",d,b,n);continue;default:l.context===mn&&t!=="svg"&&t!=="math"?r.delete(p.toLowerCase()):r.delete(p),d=Pf(e,p,b),da(p,d,b,n)}}}}else for(b in a)if(a.hasOwnProperty(b)&&(p=a[b],p!=null)){if(_r.hasOwnProperty(b))typeof p!=="function"&&Ro(b,p);else if(a.suppressHydrationWarning!==!0)switch(b){case"children":typeof p!=="string"&&typeof p!=="number"||da("children",e.textContent,p,n);continue;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"value":case"checked":case"selected":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":continue;case"dangerouslySetInnerHTML":d=e.innerHTML,p=p?p.__html:void 0,p!=null&&(p=zH(e,p),d!==p&&(n[b]={__html:d}));continue;case"className":xl(e,b,"class",p,r,n);continue;case"tabIndex":xl(e,b,"tabindex",p,r,n);continue;case"style":r.delete(b),_H(e,p,n);continue;case"multiple":r.delete(b),da(b,e.multiple,p,n);continue;case"muted":r.delete(b),da(b,e.muted,p,n);continue;case"autoFocus":r.delete("autofocus"),da(b,e.autofocus,p,n);continue;case"data":if(t!=="object"){r.delete(b),d=e.getAttribute("data"),da(b,d,p,n);continue}case"src":case"href":if(!(p!==""||t==="a"&&b==="href"||t==="object"&&b==="data")){b==="src"?console.error('An empty string ("") was passed to the %s attribute. This may cause the browser to download the whole page again over the network. To fix this, either do not render the element at all or pass null to %s instead of an empty string.',b,b):console.error('An empty string ("") was passed to the %s attribute. To fix this, either do not render the element at all or pass null to %s instead of an empty string.',b,b);continue}m1(e,b,b,p,r,n);continue;case"action":case"formAction":if(d=e.getAttribute(b),typeof p==="function"){r.delete(b.toLowerCase()),b==="formAction"?(r.delete("name"),r.delete("formenctype"),r.delete("formmethod"),r.delete("formtarget")):(r.delete("enctype"),r.delete("method"),r.delete("target"));continue}else if(d===ER){r.delete(b.toLowerCase()),da(b,"function",p,n);continue}m1(e,b,b.toLowerCase(),p,r,n);continue;case"xlinkHref":m1(e,b,"xlink:href",p,r,n);continue;case"contentEditable":E1(e,b,"contenteditable",p,r,n);continue;case"spellCheck":E1(e,b,"spellcheck",p,r,n);continue;case"draggable":case"autoReverse":case"externalResourcesRequired":case"focusable":case"preserveAlpha":E1(e,b,b,p,r,n);continue;case"allowFullScreen":case"async":case"autoPlay":case"controls":case"credentialless":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":VH(e,b,b.toLowerCase(),p,r,n);continue;case"capture":case"download":e:{s=e;var P=d=b,F=n;if(r.delete(P),s=s.getAttribute(P),s===null)switch(typeof p){case"undefined":case"function":case"symbol":break e;default:if(p===!1)break e}else if(p!=null)switch(typeof p){case"function":case"symbol":break;case"boolean":if(p===!0&&s==="")break e;break;default:if(nt(p,d),s===""+p)break e}da(d,s,p,F)}continue;case"cols":case"rows":case"size":case"span":e:{if(s=e,P=d=b,F=n,r.delete(P),s=s.getAttribute(P),s===null)switch(typeof p){case"undefined":case"function":case"symbol":case"boolean":break e;default:if(isNaN(p)||1>p)break e}else if(p!=null)switch(typeof p){case"function":case"symbol":case"boolean":break;default:if(!(isNaN(p)||1>p)&&(nt(p,d),s===""+p))break e}da(d,s,p,F)}continue;case"rowSpan":ZH(e,b,"rowspan",p,r,n);continue;case"start":ZH(e,b,b,p,r,n);continue;case"xHeight":xl(e,b,"x-height",p,r,n);continue;case"xlinkActuate":xl(e,b,"xlink:actuate",p,r,n);continue;case"xlinkArcrole":xl(e,b,"xlink:arcrole",p,r,n);continue;case"xlinkRole":xl(e,b,"xlink:role",p,r,n);continue;case"xlinkShow":xl(e,b,"xlink:show",p,r,n);continue;case"xlinkTitle":xl(e,b,"xlink:title",p,r,n);continue;case"xlinkType":xl(e,b,"xlink:type",p,r,n);continue;case"xmlBase":xl(e,b,"xml:base",p,r,n);continue;case"xmlLang":xl(e,b,"xml:lang",p,r,n);continue;case"xmlSpace":xl(e,b,"xml:space",p,r,n);continue;case"inert":p!==""||L$[b]||(L$[b]=!0,console.error("Received an empty string for a boolean attribute `%s`. This will treat the attribute as if it were false. Either pass `false` to silence this warning, or pass `true` if you used an empty string in earlier versions of React to indicate this attribute is true.",b)),VH(e,b,b,p,r,n);continue;default:if(!(2<b.length)||b[0]!=="o"&&b[0]!=="O"||b[1]!=="n"&&b[1]!=="N"){s=Yf(b),d=!1,l.context===mn&&t!=="svg"&&t!=="math"?r.delete(s.toLowerCase()):(P=b.toLowerCase(),P=Ru.hasOwnProperty(P)?Ru[P]||null:null,P!==null&&P!==b&&(d=!0,r.delete(P)),r.delete(s));e:if(P=e,F=s,s=p,HD(F))if(P.hasAttribute(F))P=F.toLowerCase()==="nonce"?P.nonce:P.getAttribute(F),nt(s,F),s=P===""+s?s:P;else{switch(typeof s){case"function":case"symbol":break e;case"boolean":if(P=F.toLowerCase().slice(0,5),P!=="data-"&&P!=="aria-")break e}s=s===void 0?void 0:null}else s=void 0;d||da(b,s,p,n)}}}return 0<r.size&&a.suppressHydrationWarning!==!0&&q4(e,r,n),Object.keys(n).length===0?null:n}function v4(e,t){switch(e.length){case 0:return"";case 1:return e[0];case 2:return e[0]+" "+t+" "+e[1];default:return e.slice(0,-1).join(", ")+", "+t+" "+e[e.length-1]}}function WH(e){switch(e){case"css":case"script":case"font":case"img":case"image":case"input":case"link":return!0;default:return!1}}function Y4(){if(typeof performance.getEntriesByType==="function"){for(var e=0,t=0,a=performance.getEntriesByType("resource"),l=0;l<a.length;l++){var n=a[l],{transferSize:r,initiatorType:d,duration:s}=n;if(r&&s&&WH(d)){d=0,s=n.responseEnd;for(l+=1;l<a.length;l++){var p=a[l],b=p.startTime;if(b>s)break;var P=p.transferSize,F=p.initiatorType;P&&WH(F)&&(p=p.responseEnd,d+=P*(p<s?1:(s-b)/(p-b)))}if(--l,t+=8*(r+d)/(n.duration/1000),e++,10<e)break}}if(0<e)return t/e/1e6}return navigator.connection&&(e=navigator.connection.downlink,typeof e==="number")?e:5}function qd(e){return e.nodeType===9?e:e.ownerDocument}function e2(e){switch(e){case $0:return O0;case Tu:return E$;default:return mn}}function t2(e,t){if(e===mn)switch(t){case"svg":return O0;case"math":return E$;default:return mn}return e===O0&&t==="foreignObject"?mn:e}function a2(e,t,a,l){return a=qd(a).createElement(e),a[ba]=l,a[va]=t,ha(a,e,t),ia(a),a}function G4(e){if(e=e.type,typeof e!=="string"||e==="")return!1;if(e=e.toLowerCase(),e==="module"||e==="importmap"||e==="speculationrules")return!1;switch(e){case"application/ecmascript":case"application/javascript":case"application/x-ecmascript":case"application/x-javascript":case"text/ecmascript":case"text/javascript":case"text/javascript1.0":case"text/javascript1.1":case"text/javascript1.2":case"text/javascript1.3":case"text/javascript1.4":case"text/javascript1.5":case"text/jscript":case"text/livescript":case"text/x-ecmascript":case"text/x-javascript":return!1}return!0}function C1(e,t){return e==="textarea"||e==="noscript"||typeof t.children==="string"||typeof t.children==="number"||typeof t.children==="bigint"||typeof t.dangerouslySetInnerHTML==="object"&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}function w4(){var e=window.event;if(e&&e.type==="popstate"){if(e===Bb)return!1;return Bb=e,!0}return Bb=null,!1}function Nd(){var e=window.event;return e&&e!==Ns?e.type:null}function vd(){var e=window.event;return e&&e!==Ns?e.timeStamp:-1.1}function O4(e){setTimeout(function(){throw e})}function U4(e,t,a){switch(t){case"button":case"input":case"select":case"textarea":a.autoFocus&&e.focus();break;case"img":a.src?e.src=a.src:a.srcSet&&(e.srcset=a.srcSet)}}function z4(){}function K4(e,t,a,l){N4(e,t,a,l),e[va]=l}function l2(e){$d(e,"")}function j4(e,t,a){e.nodeValue=a}function o2(e){if(!e.__reactWarnedAboutChildrenConflict){var t=e[va]||null;if(t!==null){var a=po(e);a!==null&&(typeof t.children==="string"||typeof t.children==="number"?(e.__reactWarnedAboutChildrenConflict=!0,te(a,function(){console.error('Cannot use a ref on a React element as a container to `createRoot` or `createPortal` if that element also sets "children" text content using React. It should be a leaf with no children. Otherwise it\'s ambiguous which children should be used.')})):t.dangerouslySetInnerHTML!=null&&(e.__reactWarnedAboutChildrenConflict=!0,te(a,function(){console.error('Cannot use a ref on a React element as a container to `createRoot` or `createPortal` if that element also sets "dangerouslySetInnerHTML" using React. It should be a leaf with no children. Otherwise it\'s ambiguous which children should be used.')})))}}}function kn(e){return e==="head"}function _4(e,t){e.removeChild(t)}function V4(e,t){(e.nodeType===9?e.body:e.nodeName==="HTML"?e.ownerDocument.body:e).removeChild(t)}function n2(e,t){var a=t,l=0;do{var n=a.nextSibling;if(e.removeChild(a),n&&n.nodeType===8)if(a=n.data,a===qs||a===I$){if(l===0){e.removeChild(n),n0(t);return}l--}else if(a===Xs||a===Hr||a===bi||a===w0||a===hi)l++;else if(a===CR)Q1(e.ownerDocument.documentElement);else if(a===TR){a=e.ownerDocument.head,Q1(a);for(var r=a.firstChild;r;){var d=r.nextSibling,s=r.nodeName;r[jd]||s==="SCRIPT"||s==="STYLE"||s==="LINK"&&r.rel.toLowerCase()==="stylesheet"||a.removeChild(r),r=d}}else a===FR&&Q1(e.ownerDocument.body);a=n}while(a);n0(t)}function r2(e,t){var a=e;e=0;do{var l=a.nextSibling;if(a.nodeType===1?t?(a._stashedDisplay=a.style.display,a.style.display="none"):(a.style.display=a._stashedDisplay||"",a.getAttribute("style")===""&&a.removeAttribute("style")):a.nodeType===3&&(t?(a._stashedText=a.nodeValue,a.nodeValue=""):a.nodeValue=a._stashedText||""),l&&l.nodeType===8)if(a=l.data,a===qs)if(e===0)break;else e--;else a!==Xs&&a!==Hr&&a!==bi&&a!==w0||e++;a=l}while(a)}function Z4(e){r2(e,!0)}function k4(e){e=e.style,typeof e.setProperty==="function"?e.setProperty("display","none","important"):e.display="none"}function W4(e){e.nodeValue=""}function eF(e){r2(e,!1)}function tF(e,t){t=t[cI],t=t!==void 0&&t!==null&&t.hasOwnProperty("display")?t.display:null,e.style.display=t==null||typeof t==="boolean"?"":(""+t).trim()}function aF(e,t){e.nodeValue=t}function lF(e){for(var t=e.firstChild;t!=null;){if(t.nodeType===1&&getComputedStyle(t).display==="block"){var a=po(t)||po(e);te(a,function(l,n){console.error(`You're about to start a <ViewTransition> around a display: inline element <%s>, which itself has a display: block element <%s> inside it. This might trigger a bug in Safari which causes the View Transition to be skipped with a duplicate name error.
https://bugs.webkit.org/show_bug.cgi?id=290923`,l.toLocaleLowerCase(),n.toLocaleLowerCase())},e.tagName,t.tagName);break}if(t.firstChild!=null)t=t.firstChild;else{if(t===e)break;for(;t.nextSibling==null&&t.parentNode!=null&&t.parentNode!==e;)t=t.parentNode;t=t.nextSibling}}}function i2(e,t,a){if(t=CSS.escape(t)!==t?"r-"+btoa(t).replace(/=/g,""):t,e.style.viewTransitionName=t,a!=null&&(e.style.viewTransitionClass=a),a=getComputedStyle(e),a.display==="inline"){if(t=e.getClientRects(),t.length===1)var l=1;else for(var n=l=0;n<t.length;n++){var r=t[n];0<r.width&&0<r.height&&l++}l===1?(e=e.style,e.display=t.length===1?"inline-block":"block",e.marginTop="-"+a.paddingTop,e.marginBottom="-"+a.paddingBottom):lF(e)}}function d2(e,t){e=e.style,t=t[cI];var a=t!=null?t.hasOwnProperty("viewTransitionName")?t.viewTransitionName:t.hasOwnProperty("view-transition-name")?t["view-transition-name"]:null:null;e.viewTransitionName=a==null||typeof a==="boolean"?"":(""+a).trim(),a=t!=null?t.hasOwnProperty("viewTransitionClass")?t.viewTransitionClass:t.hasOwnProperty("view-transition-class")?t["view-transition-class"]:null:null,e.viewTransitionClass=a==null||typeof a==="boolean"?"":(""+a).trim(),e.display==="inline-block"&&(t==null?e.display=e.margin="":(a=t.display,e.display=a==null||typeof a==="boolean"?"":a,a=t.margin,a!=null?e.margin=a:(a=t.hasOwnProperty("marginTop")?t.marginTop:t["margin-top"],e.marginTop=a==null||typeof a==="boolean"?"":a,t=t.hasOwnProperty("marginBottom")?t.marginBottom:t["margin-bottom"],e.marginBottom=t==null||typeof t==="boolean"?"":t)))}function s2(e,t,a){return a=a.ownerDocument.defaultView,{rect:e,abs:t.position==="absolute"||t.position==="fixed",clip:t.clipPath!=="none"||t.overflow!=="visible"||t.filter!=="none"||t.mask!=="none"||t.mask!=="none"||t.borderRadius!=="0px",view:0<=e.bottom&&0<=e.right&&e.top<=a.innerHeight&&e.left<=a.innerWidth}}function F1(e){var t=e.getBoundingClientRect(),a=getComputedStyle(e);return s2(t,a,e)}function oF(e){var t=e.getBoundingClientRect();t=new DOMRect(t.x+20000,t.y+20000,t.width,t.height);var a=getComputedStyle(e);return s2(t,a,e)}function nF(e,t){if(typeof e==="object"&&e!==null)switch(e.name){case"TimeoutError":return Error("A ViewTransition timed out because a Navigation stalled. This can happen if a Navigation is blocked on React itself. Such as if it's resolved inside useEffect. This can be solved by moving the resolution to useLayoutEffect.",{cause:e});case"AbortError":return t?null:Error("A ViewTransition was aborted early. This might be because you have other View Transition libraries on the page and only one can run at a time. To avoid this, use only React's built-in <ViewTransition> to coordinate.",{cause:e});case"InvalidStateError":if(e.message==="View transition was skipped because document visibility state is hidden."||e.message==="Skipping view transition because document visibility state has become hidden."||e.message==="Skipping view transition because viewport size changed."||e.message==="Transition was aborted because of invalid state")return null}return e}function rF(e){return e.documentElement.clientHeight}function iF(e){this.addEventListener("load",e),this.addEventListener("error",e)}function dF(e,t,a,l,n,r,d,s,p,b,P){var F=t.nodeType===9?t:t.ownerDocument;try{var C=F.startViewTransition({update:function(){var G=F.defaultView,ae=G.navigation&&G.navigation.transition,pe=F.fonts.status;l();var Je=[];if(pe==="loaded"&&(rF(F),F.fonts.status==="loading"&&Je.push(F.fonts.ready)),pe=Je.length,e!==null)for(var E=e.suspenseyImages,m=0,T=0;T<E.length;T++){var q=E[T];if(!q.complete){var U=q.getBoundingClientRect();if(0<U.bottom&&0<U.right&&U.top<G.innerHeight&&U.left<G.innerWidth){if(m+=y2(q),m>C$){Je.length=pe;break}q=new Promise(iF.bind(q)),Je.push(q)}}}if(0<Je.length)return b(0<pe?Je.length>pe?"Waiting on Fonts and Images":"Waiting on Fonts":"Waiting on Images"),G=Promise.race([Promise.all(Je),new Promise(function(Ie){return setTimeout(Ie,SR)})]).then(n,n),(ae?Promise.allSettled([ae.finished,G]):G).then(r,r);if(n(),ae)return ae.finished.then(r,r);r()},types:a});F.__reactViewTransition=C;var x=[];return C.ready.then(function(){for(var G=F.documentElement.getAnimations({subtree:!0}),ae=0;ae<G.length;ae++){var pe=G[ae],Je=pe.effect,E=Je.pseudoElement;if(E!=null&&E.startsWith("::view-transition")){x.push(pe),pe=Je.getKeyframes();for(var m=E=void 0,T=!0,q=0;q<pe.length;q++){var U=pe[q],Ie=U.width;if(E===void 0)E=Ie;else if(E!==Ie){T=!1;break}if(Ie=U.height,m===void 0)m=Ie;else if(m!==Ie){T=!1;break}delete U.width,delete U.height,U.transform==="none"&&delete U.transform}T&&E!==void 0&&m!==void 0&&(Je.setKeyframes(pe),T=getComputedStyle(Je.target,Je.pseudoElement),T.width!==E||T.height!==m)&&(T=pe[0],T.width=E,T.height=m,T=pe[pe.length-1],T.width=E,T.height=m,Je.setKeyframes(pe))}}d()},function(G){F.__reactViewTransition===C&&(F.__reactViewTransition=null);try{G=nF(G,!1),G!==null&&p(G)}finally{l(),n(),d(),P()}}),C.finished.finally(function(){for(var G=0;G<x.length;G++)x[G].cancel();F.__reactViewTransition===C&&(F.__reactViewTransition=null),P(),s()}),C}catch(G){return l(),n(),P(),d(),null}}function jr(e,t){this._scope=document.documentElement,this._selector="::view-transition-"+e+"("+t+")"}function c2(e){return{name:e,group:new jr("group",e),imagePair:new jr("image-pair",e),old:new jr("old",e),new:new jr("new",e)}}function fl(e){this._fragmentFiber=e,this._observers=this._eventListeners=null}function sF(e,t,a,l){return He(e).addEventListener(t,a,l),!1}function cF(e,t,a,l){return He(e).removeEventListener(t,a,l),!1}function a0(e){return e!=null&&typeof e!=="boolean"&&(e.once===!0||e.signal instanceof AbortSignal)?{capture:e.capture,passive:e.passive}:e}function u2(e){return e==null?"c=0":typeof e==="boolean"?"c="+(e?"1":"0"):"c="+(e.capture?"1":"0")}function $2(e,t,a,l){if(e.length===0)return-1;l=u2(l);for(var n=0;n<e.length;n++){var r=e[n];if(r.type===t&&r.listener===a&&u2(r.optionsOrUseCapture)===l)return n}return-1}function D2(e,t){if(e.tag===6)return!1;return e=He(e),mF(e,t)}function T1(e,t){return t.push(e),!1}function uF(e,t){if(e.tag===6)return!1;return e=He(e),e===t||e.contains(t)?(t.blur(),!0):!1}function $F(e,t){if(e.tag===6)return!1;return e=He(e),t.observe(e),!1}function DF(e,t){if(e.tag===6)return!1;return e=He(e),t.unobserve(e),!1}function pF(e,t,a){io.push({fragmentInstance:e,observer:t,instance:a}),Hb||(Hb=!0,CF(function(){Hb=!1;var l=io;io=[];for(var n=0;n<l.length;n++){var r=l[n];r.observer.unobserve(r.instance)}}))}function hF(e,t){if(e.tag===6){e=e.stateNode;var a=e.ownerDocument.createRange();a.selectNodeContents(e),t.push.apply(t,a.getClientRects())}else e=He(e),t.push.apply(t,e.getClientRects());return!1}function bF(e,t,a,l,n){var r=Sr(n);if(e&Node.DOCUMENT_POSITION_CONTAINED_BY){if(a=!!r)e:{for(;r!==null;){if(r.tag===7&&(r===t||r.alternate===t)){a=!0;break e}r=r.return}a=!1}return a}if(e&Node.DOCUMENT_POSITION_CONTAINS){if(r===null)return r=n.ownerDocument,n===r||n===r.documentElement||n===r.body;e:{r=t;for(t=ne(t);r!==null;){if(!(r.tag!==5&&r.tag!==3&&r.tag!==27||r!==t&&r.alternate!==t)){r=!0;break e}r=r.return}r=!1}return r}return e&Node.DOCUMENT_POSITION_PRECEDING?((t=!!r)&&!(t=r===a)&&(t=fe(a,r,be),t===null?t=!1:(Z(t,!0,je,r,a),r=r0,r0=null,t=r!==null)),t):e&Node.DOCUMENT_POSITION_FOLLOWING?((t=!!r)&&!(t=r===l)&&(t=fe(l,r,be),t===null?t=!1:(Z(t,!0,z,r,l),r=r0,w1=r0=null,t=r!==null)),t):!1}function p2(e,t){var a=e.ownerDocument.createRange();a.selectNodeContents(e),e=a.getBoundingClientRect(),window.scrollTo(window.scrollX+e.left,t?window.scrollY+e.top:window.scrollY+e.bottom-window.innerHeight)}function fF(e,t){return e=He(e),h2(e,t),!1}function h2(e,t){e.reactFragments==null&&(e.reactFragments=new Set),e.reactFragments.add(t)}function b2(e,t){var a=t._eventListeners;if(a!==null)for(var l=0;l<a.length;l++){var n=a[l];e.addEventListener(n.type,n.attachedListener,a0(n.optionsOrUseCapture))}e.nodeType!==3&&(a=t._observers,a!==null&&a.forEach(function(r){for(var d=0,s=0;s<io.length;s++){var p=io[s];if(p.fragmentInstance!==t||p.observer!==r||p.instance!==e)io[d++]=p}io.length=d,r.observe(e)}),h2(e,t))}function BF(e,t){var a=t._eventListeners;if(a!==null)for(var l=0;l<a.length;l++){var n=a[l];e.removeEventListener(n.type,n.attachedListener,a0(n.optionsOrUseCapture))}e.nodeType!==3&&(a=t._observers,a!==null&&a.forEach(function(r){typeof r.rootMargin==="string"?pF(t,r,e):r.unobserve(e)}),e.reactFragments!=null&&e.reactFragments.delete(t))}function R1(e){var t=e.firstChild;t&&t.nodeType===10&&(t=t.nextSibling);for(;t;){var a=t;switch(t=t.nextSibling,a.nodeName){case"HTML":case"HEAD":case"BODY":R1(a),Ji(a);continue;case"SCRIPT":case"STYLE":continue;case"LINK":if(a.rel.toLowerCase()==="stylesheet")continue}e.removeChild(a)}}function AF(e,t,a,l){for(;e.nodeType===1;){var n=a;if(e.nodeName.toLowerCase()!==t.toLowerCase()){if(!l&&(e.nodeName!=="INPUT"||e.type!=="hidden"))break}else if(!l)if(t==="input"&&e.type==="hidden"){nt(n.name,"name");var r=n.name==null?null:""+n.name;if(n.type==="hidden"&&e.getAttribute("name")===r)return e}else return e;else if(!e[jd])switch(t){case"meta":if(!e.hasAttribute("itemprop"))break;return e;case"link":if(r=e.getAttribute("rel"),r==="stylesheet"&&e.hasAttribute("data-precedence"))break;else if(r!==n.rel||e.getAttribute("href")!==(n.href==null||n.href===""?null:n.href)||e.getAttribute("crossorigin")!==(n.crossOrigin==null?null:n.crossOrigin)||e.getAttribute("title")!==(n.title==null?null:n.title))break;return e;case"style":if(e.hasAttribute("data-precedence"))break;return e;case"script":if(r=e.getAttribute("src"),(r!==(n.src==null?null:n.src)||e.getAttribute("type")!==(n.type==null?null:n.type)||e.getAttribute("crossorigin")!==(n.crossOrigin==null?null:n.crossOrigin))&&r&&e.hasAttribute("async")&&!e.hasAttribute("itemprop"))break;return e;default:return e}if(e=Bl(e.nextSibling),e===null)break}return null}function HF(e,t,a){if(t==="")return null;for(;e.nodeType!==3;){if((e.nodeType!==1||e.nodeName!=="INPUT"||e.type!=="hidden")&&!a)return null;if(e=Bl(e.nextSibling),e===null)return null}return e}function f2(e,t){for(;e.nodeType!==8;){if((e.nodeType!==1||e.nodeName!=="INPUT"||e.type!=="hidden")&&!t)return null;if(e=Bl(e.nextSibling),e===null)return null}return e}function y1(e){return e.data===Hr||e.data===bi}function S1(e){return e.data===w0||e.data===Hr&&e.ownerDocument.readyState!==sI}function PF(e,t){var a=e.ownerDocument;if(e.data===bi)e._reactRetry=t;else if(e.data!==Hr||a.readyState!==sI)t();else{var l=function(){t(),a.removeEventListener("DOMContentLoaded",l)};a.addEventListener("DOMContentLoaded",l),e._reactRetry=l}}function Bl(e){for(;e!=null;e=e.nextSibling){var t=e.nodeType;if(t===1||t===3)break;if(t===8){if(t=e.data,t===Xs||t===w0||t===Hr||t===bi||t===hi||t===hb||t===dI)break;if(t===qs||t===I$)return null}}return e}function B2(e){if(e.nodeType===1){for(var t=e.nodeName.toLowerCase(),a={},l=e.attributes,n=0;n<l.length;n++){var r=l[n];a[jH(r.name)]=r.name.toLowerCase()==="style"?I1(e):r.value}return{type:t,props:a}}return e.nodeType===8?e.data===hi?{type:"Activity",props:{}}:{type:"Suspense",props:{}}:e.nodeValue}function A2(e,t,a){return a===null||a[mR]!==!0?(e.nodeValue===t?e=null:(t=Zn(t),e=Zn(e.nodeValue)===t?null:e.nodeValue),e):null}function x1(e){e=e.nextSibling;for(var t=0;e;){if(e.nodeType===8){var a=e.data;if(a===qs||a===I$){if(t===0)return Bl(e.nextSibling);t--}else a!==Xs&&a!==w0&&a!==Hr&&a!==bi&&a!==hi||t++}e=e.nextSibling}return null}function H2(e){e=e.previousSibling;for(var t=0;e;){if(e.nodeType===8){var a=e.data;if(a===Xs||a===w0||a===Hr||a===bi||a===hi){if(t===0)return e;t--}else a!==qs&&a!==I$||t++}e=e.previousSibling}return null}function LF(e){n0(e)}function IF(e){n0(e)}function EF(e){n0(e)}function mF(e,t){function a(){l=!0}if(e.ownerDocument.activeElement===e)return!0;var l=!1;try{e.ownerDocument.addEventListener("focus",a,!0),(e.focus||HTMLElement.prototype.focus).call(e,t)}finally{e.ownerDocument.removeEventListener("focus",a,!0)}return l}function CF(e){pI(function(){pI(function(t){return e(t)})})}function P2(e,t,a,l,n){switch(n&&TD(e,l.ancestorInfo),t=qd(a),e){case"html":if(e=t.documentElement,!e)throw Error("React expected an <html> element (document.documentElement) to exist in the Document but one was not found. React never removes the documentElement for any Document it renders into so the cause is likely in some other script running on this page.");return e;case"head":if(e=t.head,!e)throw Error("React expected a <head> element (document.head) to exist in the Document but one was not found. React never removes the head for any Document it renders into so the cause is likely in some other script running on this page.");return e;case"body":if(e=t.body,!e)throw Error("React expected a <body> element (document.body) to exist in the Document but one was not found. React never removes the body for any Document it renders into so the cause is likely in some other script running on this page.");return e;default:throw Error("resolveSingletonInstance was called with an element type that is not supported. This is a bug in React.")}}function FF(e,t,a,l){if(!a[tr]&&po(a)){var n=a.tagName.toLowerCase();console.error("You are mounting a new %s component when a previous one has not first unmounted. It is an error to render more than one %s component at a time and attributes and children of these components will likely fail in unpredictable ways. Please only render a single instance of <%s> and if you need to mount a new one, ensure any previous ones have unmounted first.",n,n,n)}switch(e){case"html":case"head":case"body":break;default:console.error("acquireSingletonInstance was called with an element type that is not supported. This is a bug in React.")}for(n=a.attributes;n.length;)a.removeAttributeNode(n[0]);ha(a,e,t),a[ba]=l,a[va]=t}function L2(e,t,a){for(var l in a){var n=a[l];a.hasOwnProperty(l)&&n!=null&&Dt(e,t,l,null,IR,n)}a.dangerouslySetInnerHTML!=null&&(e.textContent=""),e.onclick===ho&&(e.onclick=null),Ji(e)}function Q1(e){for(var t=e.attributes;t.length;)e.removeAttributeNode(t[0]);Ji(e)}function Yd(e){if(typeof e.getRootNode==="function"){var t=e.getRootNode();if(t.nodeType===9||t.nodeType===11)return t}return e.nodeType===9?e:e.ownerDocument}function I2(e,t,a){var l=U0;if(l&&typeof t==="string"&&t){var n=Rl(t);n='link[rel="'+e+'"][href="'+n+'"]',typeof a==="string"&&(n+='[crossorigin="'+a+'"]'),fI.has(n)||(fI.add(n),e={rel:e,crossOrigin:a,href:t},l.querySelector(n)===null&&(t=l.createElement("link"),ha(t,"link",e),ia(t),l.head.appendChild(t)))}}function E2(e,t,a,l){var n=(n=er.current)?Yd(n):null;if(!n)throw Error('"resourceRoot" was expected to exist. This is a bug in React.');switch(e){case"meta":case"title":return null;case"style":return typeof a.precedence==="string"&&typeof a.href==="string"?(a=l0(a.href),t=gi(n).hoistableStyles,l=t.get(a),l||(l={type:"style",instance:null,count:0,state:null},t.set(a,l)),l):{type:"void",instance:null,count:0,state:null};case"link":if(a.rel==="stylesheet"&&typeof a.href==="string"&&typeof a.precedence==="string"){e=l0(a.href);var r=gi(n).hoistableStyles,d=r.get(e);if(d||(n=n.ownerDocument||n,d={type:"stylesheet",instance:null,count:0,state:{loading:Bi,preload:null}},r.set(e,d),(r=n.querySelector(Gd(e)))?r._p||(d.instance=r,d.state.loading=vs|Gl):(r=wl.get(e),r||(r={rel:"preload",as:"style",href:a.href,crossOrigin:a.crossOrigin,integrity:a.integrity,media:a.media,hrefLang:a.hrefLang,referrerPolicy:a.referrerPolicy},wl.set(e,r)),TF(n,e,r,d.state))),t&&l===null)throw a=`

  - `+$u(t)+`
  + `+$u(a),Error("Expected <link> not to update to be updated to a stylesheet with precedence. Check the `rel`, `href`, and `precedence` props of this component. Alternatively, check whether two different <link> components render in the same slot or share the same key."+a);return d}if(t&&l!==null)throw a=`

  - `+$u(t)+`
  + `+$u(a),Error("Expected stylesheet with precedence to not be updated to a different kind of <link>. Check the `rel`, `href`, and `precedence` props of this component. Alternatively, check whether two different <link> components render in the same slot or share the same key."+a);return null;case"script":return t=a.async,a=a.src,typeof a==="string"&&t&&typeof t!=="function"&&typeof t!=="symbol"?(a=o0(a),t=gi(n).hoistableScripts,l=t.get(a),l||(l={type:"script",instance:null,count:0,state:null},t.set(a,l)),l):{type:"void",instance:null,count:0,state:null};default:throw Error('getResource encountered a type it did not expect: "'+e+'". this is a bug in React.')}}function $u(e){var t=0,a="<link";return typeof e.rel==="string"?(t++,a+=' rel="'+e.rel+'"'):Ql.call(e,"rel")&&(t++,a+=' rel="'+(e.rel===null?"null":"invalid type "+typeof e.rel)+'"'),typeof e.href==="string"?(t++,a+=' href="'+e.href+'"'):Ql.call(e,"href")&&(t++,a+=' href="'+(e.href===null?"null":"invalid type "+typeof e.href)+'"'),typeof e.precedence==="string"?(t++,a+=' precedence="'+e.precedence+'"'):Ql.call(e,"precedence")&&(t++,a+=" precedence={"+(e.precedence===null?"null":"invalid type "+typeof e.precedence)+"}"),Object.getOwnPropertyNames(e).length>t&&(a+=" ..."),a+" />"}function l0(e){return'href="'+Rl(e)+'"'}function Gd(e){return'link[rel="stylesheet"]['+e+"]"}function m2(e){return ge({},e,{"data-precedence":e.precedence,precedence:null})}function TF(e,t,a,l){if(t=e.querySelector('link[rel="preload"][as="style"]['+t+"]")){if(t[Cu]!==!0){l.loading=vs;return}}else t=e.createElement("link"),t[Cu]=!0,t.onload=t.onerror=Af.bind(null,t),ha(t,"link",a),ia(t),e.head.appendChild(t);l.preload=t,t.addEventListener("load",function(){return l.loading|=vs}),t.addEventListener("error",function(){return l.loading|=hI})}function o0(e){return'[src="'+Rl(e)+'"]'}function wd(e){return"script[async]"+e}function C2(e,t,a){if(t.count++,t.instance===null)switch(t.type){case"style":var l=e.querySelector('style[data-href~="'+Rl(a.href)+'"]');if(l)return t.instance=l,ia(l),l;var n=ge({},a,{"data-href":a.href,"data-precedence":a.precedence,href:null,precedence:null});return l=(e.ownerDocument||e).createElement("style"),ia(l),ha(l,"style",n),Du(l,a.precedence,e),t.instance=l;case"stylesheet":n=l0(a.href);var r=e.querySelector(Gd(n));if(r)return t.state.loading|=Gl,t.instance=r,ia(r),r;l=m2(a),(n=wl.get(n))&&J1(l,n),r=(e.ownerDocument||e).createElement("link"),ia(r);var d=r;return d._p=new Promise(function(s,p){d.onload=s,d.onerror=p}),ha(r,"link",l),t.state.loading|=Gl,Du(r,a.precedence,e),t.instance=r;case"script":if(r=o0(a.src),n=e.querySelector(wd(r)))return t.instance=n,ia(n),n;if(l=a,n=wl.get(r))l=ge({},a),g1(l,n);return e=e.ownerDocument||e,n=e.createElement("script"),ia(n),ha(n,"link",l),e.head.appendChild(n),t.instance=n;case"void":return null;default:throw Error('acquireResource encountered a resource type it did not expect: "'+t.type+'". this is a bug in React.')}else t.type==="stylesheet"&&(t.state.loading&Gl)===Bi&&(l=t.instance,t.state.loading|=Gl,Du(l,a.precedence,e));return t.instance}function Du(e,t,a){for(var l=a.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),n=l.length?l[l.length-1]:null,r=n,d=0;d<l.length;d++){var s=l[d];if(s.dataset.precedence===t)r=s;else if(r!==n)break}r?r.parentNode.insertBefore(e,r.nextSibling):(t=a.nodeType===9?a.head:a,t.insertBefore(e,t.firstChild))}function J1(e,t){e.crossOrigin==null&&(e.crossOrigin=t.crossOrigin),e.referrerPolicy==null&&(e.referrerPolicy=t.referrerPolicy),e.title==null&&(e.title=t.title)}function g1(e,t){e.crossOrigin==null&&(e.crossOrigin=t.crossOrigin),e.referrerPolicy==null&&(e.referrerPolicy=t.referrerPolicy),e.integrity==null&&(e.integrity=t.integrity)}function F2(e,t,a){if(m$===null){var l=new Map,n=m$=new Map;n.set(a,l)}else n=m$,l=n.get(a),l||(l=new Map,n.set(a,l));if(l.has(e))return l;l.set(e,null),a=a.getElementsByTagName(e);for(n=0;n<a.length;n++){var r=a[n];if(!(r[jd]||r[ba]||e==="link"&&r.getAttribute("rel")==="stylesheet")&&r.namespaceURI!==$0){var d=r.getAttribute(t)||"";d=e+d;var s=l.get(d);s?s.push(r):l.set(d,[r])}}return l}function M1(e,t,a){e=e.ownerDocument||e,e.head.insertBefore(a,t==="title"?e.querySelector("head > title"):null)}function RF(e,t,a){var l=!a.ancestorInfo.containerTagInScope;if(a.context===O0||t.itemProp!=null)return!l||t.itemProp==null||e!=="meta"&&e!=="title"&&e!=="style"&&e!=="link"&&e!=="script"||console.error("Cannot render a <%s> outside the main document if it has an `itemProp` prop. `itemProp` suggests the tag belongs to an `itemScope` which can appear anywhere in the DOM. If you were intending for React to hoist this <%s> remove the `itemProp` prop. Otherwise, try moving this tag into the <head> or <body> of the Document.",e,e),!1;switch(e){case"meta":case"title":return!0;case"style":if(typeof t.precedence!=="string"||typeof t.href!=="string"||t.href===""){l&&console.error('Cannot render a <style> outside the main document without knowing its precedence and a unique href key. React can hoist and deduplicate <style> tags if you provide a `precedence` prop along with an `href` prop that does not conflict with the `href` values used in any other hoisted <style> or <link rel="stylesheet" ...> tags.  Note that hoisting <style> tags is considered an advanced feature that most will not use directly. Consider moving the <style> tag to the <head> or consider adding a `precedence="default"` and `href="some unique resource identifier"`.');break}return!0;case"link":if(typeof t.rel!=="string"||typeof t.href!=="string"||t.href===""||t.onLoad||t.onError){if(t.rel==="stylesheet"&&typeof t.precedence==="string"){e=t.href;var n=t.onError,r=t.disabled;a=[],t.onLoad&&a.push("`onLoad`"),n&&a.push("`onError`"),r!=null&&a.push("`disabled`"),n=v4(a,"and"),n+=a.length===1?" prop":" props",r=a.length===1?"an "+n:"the "+n,a.length&&console.error('React encountered a <link rel="stylesheet" href="%s" ... /> with a `precedence` prop that also included %s. The presence of loading and error handlers indicates an intent to manage the stylesheet loading state from your from your Component code and React will not hoist or deduplicate this stylesheet. If your intent was to have React hoist and deduplciate this stylesheet using the `precedence` prop remove the %s, otherwise remove the `precedence` prop.',e,r,n)}l&&(typeof t.rel!=="string"||typeof t.href!=="string"||t.href===""?console.error("Cannot render a <link> outside the main document without a `rel` and `href` prop. Try adding a `rel` and/or `href` prop to this <link> or moving the link into the <head> tag"):(t.onError||t.onLoad)&&console.error("Cannot render a <link> with onLoad or onError listeners outside the main document. Try removing onLoad={...} and onError={...} or moving it into the root <head> tag or somewhere in the <body>."));break}switch(t.rel){case"stylesheet":return e=t.precedence,t=t.disabled,typeof e!=="string"&&l&&console.error('Cannot render a <link rel="stylesheet" /> outside the main document without knowing its precedence. Consider adding precedence="default" or moving it into the root <head> tag.'),typeof e==="string"&&t==null;default:return!0}case"script":if(e=t.async&&typeof t.async!=="function"&&typeof t.async!=="symbol",!e||t.onLoad||t.onError||!t.src||typeof t.src!=="string"){l&&(e?t.onLoad||t.onError?console.error("Cannot render a <script> with onLoad or onError listeners outside the main document. Try removing onLoad={...} and onError={...} or moving it into the root <head> tag or somewhere in the <body>."):console.error("Cannot render a <script> outside the main document without `async={true}` and a non-empty `src` prop. Ensure there is a valid `src` and either make the script async or move it into the root <head> tag or somewhere in the <body>."):console.error('Cannot render a sync or defer <script> outside the main document without knowing its order. Try adding async="" or moving it into the root <head> tag.'));break}return!0;case"noscript":case"template":l&&console.error("Cannot render <%s> outside the main document. Try moving it into the root <head> tag.",e)}return!1}function T2(e,t){return e==="img"&&t.src!=null&&t.src!==""&&t.onLoad==null&&t.loading!=="lazy"}function R2(e){return e.type==="stylesheet"&&(e.state.loading&bI)===Bi?!1:!0}function y2(e){return(e.width||100)*(e.height||100)*(typeof devicePixelRatio==="number"?devicePixelRatio:1)*0.25}function S2(e,t){typeof t.decode==="function"&&(e.imgCount++,t.complete||(e.imgBytes+=y2(t),e.suspenseyImages.push(t)),e=xF.bind(e),t.decode().then(e,e))}function yF(e,t,a,l){if(a.type==="stylesheet"&&(typeof l.media!=="string"||matchMedia(l.media).matches!==!1)&&(a.state.loading&Gl)===Bi){if(a.instance===null){var n=l0(l.href),r=t.querySelector(Gd(n));if(r){t=r._p,t!==null&&typeof t==="object"&&typeof t.then==="function"&&(e.count++,e=Od.bind(e),t.then(e,e)),a.state.loading|=Gl,a.instance=r,ia(r);return}r=t.ownerDocument||t,l=m2(l),(n=wl.get(n))&&J1(l,n),r=r.createElement("link"),ia(r);var d=r;d._p=new Promise(function(s,p){d.onload=s,d.onerror=p}),ha(r,"link",l),a.instance=r}e.stylesheets===null&&(e.stylesheets=new Map),e.stylesheets.set(a,t),(t=a.state.preload)&&(a.state.loading&bI)===Bi&&(e.count++,a=Od.bind(e),t.addEventListener("load",a),t.addEventListener("error",a))}}function SF(e,t){return e.stylesheets&&e.count===0&&pu(e,e.stylesheets),0<e.count||0<e.imgCount?function(a){var l=setTimeout(function(){if(e.stylesheets&&pu(e,e.stylesheets),e.unsuspend){var r=e.unsuspend;e.unsuspend=null,r()}},xR+t);0<e.imgBytes&&C$===0&&(C$=125*Y4()*JR);var n=setTimeout(function(){if(e.waitingForImages=!1,e.count===0&&(e.stylesheets&&pu(e,e.stylesheets),e.unsuspend)){var r=e.unsuspend;e.unsuspend=null,r()}},(e.imgBytes>C$?50:QR)+t);return e.unsuspend=a,function(){e.unsuspend=null,clearTimeout(l),clearTimeout(n)}}:null}function x2(e){if(e.count===0&&(e.imgCount===0||!e.waitingForImages)){if(e.stylesheets)pu(e,e.stylesheets);else if(e.unsuspend){var t=e.unsuspend;e.unsuspend=null,t()}}}function Od(){this.count--,x2(this)}function xF(){this.imgCount--,x2(this)}function pu(e,t){e.stylesheets=null,e.unsuspend!==null&&(e.count++,F$=new Map,t.forEach(QF,e),F$=null,Od.call(e))}function QF(e,t){if(!(t.state.loading&Gl)){var a=F$.get(e);if(a)var l=a.get(Lb);else{a=new Map,F$.set(e,a);for(var n=e.querySelectorAll("link[data-precedence],style[data-precedence]"),r=0;r<n.length;r++){var d=n[r];if(d.nodeName==="LINK"||d.getAttribute("media")!=="not all")a.set(d.dataset.precedence,d),l=d}l&&a.set(Lb,l)}n=t.instance,d=n.getAttribute("data-precedence"),r=a.get(d)||l,r===l&&a.set(Lb,n),a.set(d,n),this.count++,l=Od.bind(this),n.addEventListener("load",l),n.addEventListener("error",l),r?r.parentNode.insertBefore(n,r.nextSibling):(e=e.nodeType===9?e.head:e,e.insertBefore(n,e.firstChild)),t.state.loading|=Gl}}function JF(e,t,a,l,n,r,d,s,p){this.tag=1,this.containerInfo=e,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=fi,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=f(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=f(0),this.hiddenUpdates=f(null),this.identifierPrefix=l,this.onUncaughtError=n,this.onCaughtError=r,this.onRecoverableError=d,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=p,this.transitionTypes=null,this.incompleteTransitions=new Map,this.passiveEffectDuration=this.effectDuration=-0,this.memoizedUpdaters=new Set,e=this.pendingUpdatersLaneMap=[];for(t=0;31>t;t++)e.push(new Set);this._debugRootType=a?"hydrateRoot()":"createRoot()"}function Q2(e,t,a,l,n,r,d,s,p,b,P,F){return e=new JF(e,t,a,d,p,b,P,F,s),t=oR,r===!0&&(t|=Ea|eo),t|=Me,r=I(3,null,null,t),e.current=r,r.stateNode=e,t=UD(),Yr(t),e.pooledCache=t,Yr(t),r.memoizedState={element:l,isDehydrated:a,cache:t},VD(r),e}function J2(e){if(!e)return rr;return e=rr,e}function X1(e,t,a,l,n,r){if(Ia&&typeof Ia.onScheduleFiberRoot==="function")try{Ia.onScheduleFiberRoot(c0,l,a)}catch(d){xo||(xo=!0,console.error("React instrumentation encountered an error: %o",d))}n=J2(n),l.context===null?l.context=n:l.pendingContext=n,So&&Al!==null&&!PI&&(PI=!0,console.error(`Render methods should be a pure function of props and state; triggering nested component updates from render is not allowed. If necessary, trigger nested updates in componentDidUpdate.

Check the render method of %s.`,J(Al)||"Unknown")),l=On(t),l.payload={element:a},r=r===void 0?null:r,r!==null&&(typeof r!=="function"&&console.error("Expected the last optional `callback` argument to be a function. Instead received: %s.",r),l.callback=r),a=Un(e,l,t),a!==null&&(Bo(t,"root.render()",null),Mt(a,e,t),Pd(a,e,t))}function g2(e,t){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var a=e.retryLane;e.retryLane=a!==0&&a<t?a:t}}function q1(e,t){g2(e,t),(e=e.alternate)&&g2(e,t)}function M2(e){if(e.tag===13||e.tag===31){var t=La(e,67108864);t!==null&&Mt(t,e,67108864),q1(e,67108864)}}function X2(e){if(e.tag===13||e.tag===31){var t=bl(e);t=De(t);var a=La(e,t);a!==null&&Mt(a,e,t),q1(e,t)}}function gF(){return Al}function MF(e,t,a,l){var n=v.T;v.T=null;var r=it.p;try{it.p=Na,N1(e,t,a,l)}finally{it.p=r,v.T=n}}function XF(e,t,a,l){var n=v.T;v.T=null;var r=it.p;try{it.p=Wl,N1(e,t,a,l)}finally{it.p=r,v.T=n}}function N1(e,t,a,l){if(K0){var n=v1(l);if(n===null)H1(e,t,l,R$,a),N2(e,l);else if(qF(n,e,t,a,l))l.stopPropagation();else if(N2(e,l),t&4&&-1<MR.indexOf(e)){for(;n!==null;){var r=po(n);if(r!==null)switch(r.tag){case 3:if(r=r.stateNode,r.current.memoizedState.isDehydrated){var d=ja(r.pendingLanes);if(d!==0){var s=r;s.pendingLanes|=2;for(s.entangledLanes|=2;d;){var p=1<<31-qa(d);s.entanglements[1]|=p,d&=~p}To(r),(ke&(la|Il))===Da&&(s$=Gt()+VL,Md(0,!1))}}break;case 31:case 13:s=La(r,2),s!==null&&Mt(s,r,2),Wi(),q1(r,2)}if(r=v1(l),r===null&&H1(e,t,l,R$,a),r===n)break;n=r}n!==null&&l.stopPropagation()}else H1(e,t,l,null,a)}}function v1(e){return e=RD(e),Y1(e)}function Y1(e){if(R$=null,e=Sr(e),e!==null){var t=Y(e);if(t===null)e=null;else{var a=t.tag;if(a===13){if(e=ee(t),e!==null)return e;e=null}else if(a===31){if(e=w(t),e!==null)return e;e=null}else if(a===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;e=null}else t!==e&&(e=null)}}return R$=e,null}function q2(e){switch(e){case"beforetoggle":case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"seeked":case"submit":case"toggle":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"fullscreenerror":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return Na;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"resize":case"scroll":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return Wl;case"message":switch(_F()){case ah:return Na;case lh:return Wl;case s0:case VF:return Jo;case oh:return mu;default:return Jo}default:return Jo}}function N2(e,t){switch(e){case"focusin":case"focusout":Pr=null;break;case"dragenter":case"dragleave":Lr=null;break;case"mouseover":case"mouseout":Ir=null;break;case"pointerover":case"pointerout":Ys.delete(t.pointerId);break;case"gotpointercapture":case"lostpointercapture":Gs.delete(t.pointerId)}}function Ud(e,t,a,l,n,r){if(e===null||e.nativeEvent!==r)return e={blockedOn:t,domEventName:a,eventSystemFlags:l,nativeEvent:r,targetContainers:[n]},t!==null&&(t=po(t),t!==null&&M2(t)),e;return e.eventSystemFlags|=l,t=e.targetContainers,n!==null&&t.indexOf(n)===-1&&t.push(n),e}function qF(e,t,a,l,n){switch(t){case"focusin":return Pr=Ud(Pr,e,t,a,l,n),!0;case"dragenter":return Lr=Ud(Lr,e,t,a,l,n),!0;case"mouseover":return Ir=Ud(Ir,e,t,a,l,n),!0;case"pointerover":var r=n.pointerId;return Ys.set(r,Ud(Ys.get(r)||null,e,t,a,l,n)),!0;case"gotpointercapture":return r=n.pointerId,Gs.set(r,Ud(Gs.get(r)||null,e,t,a,l,n)),!0}return!1}function v2(e){var t=Sr(e.target);if(t!==null){var a=Y(t);if(a!==null){if(t=a.tag,t===13){if(t=ee(a),t!==null){e.blockedOn=t,oc(e.priority,function(){X2(a)});return}}else if(t===31){if(t=w(a),t!==null){e.blockedOn=t,oc(e.priority,function(){X2(a)});return}}else if(t===3&&a.stateNode.current.memoizedState.isDehydrated){e.blockedOn=a.tag===3?a.stateNode.containerInfo:null;return}}}e.blockedOn=null}function hu(e){if(e.blockedOn!==null)return!1;for(var t=e.targetContainers;0<t.length;){var a=v1(e.nativeEvent);if(a===null){a=e.nativeEvent;var l=new a.constructor(a.type,a),n=l;_d!==null&&console.error("Expected currently replaying event to be null. This error is likely caused by a bug in React. Please file an issue."),_d=n,a.target.dispatchEvent(l),_d===null&&console.error("Expected currently replaying event to not be null. This error is likely caused by a bug in React. Please file an issue."),_d=null}else return t=po(a),t!==null&&M2(t),e.blockedOn=a,!1;t.shift()}return!0}function Y2(e,t,a){hu(e)&&a.delete(t)}function NF(){Ib=!1,Pr!==null&&hu(Pr)&&(Pr=null),Lr!==null&&hu(Lr)&&(Lr=null),Ir!==null&&hu(Ir)&&(Ir=null),Ys.forEach(Y2),Gs.forEach(Y2)}function bu(e,t){e.blockedOn===t&&(e.blockedOn=null,Ib||(Ib=!0,tt.unstable_scheduleCallback(tt.unstable_NormalPriority,NF)))}function G2(e){y$!==e&&(y$=e,tt.unstable_scheduleCallback(tt.unstable_NormalPriority,function(){y$===e&&(y$=null);for(var t=0;t<e.length;t+=3){var a=e[t],l=e[t+1],n=e[t+2];if(typeof l!=="function")if(Y1(l||a)===null)continue;else break;var r=po(a);r!==null&&(e.splice(t,3),t-=3,a={pending:!0,data:n,method:a.method,action:l},Object.freeze(a),Ip(r,a,l,n))}}))}function n0(e){function t(p){return bu(p,e)}Pr!==null&&bu(Pr,e),Lr!==null&&bu(Lr,e),Ir!==null&&bu(Ir,e),Ys.forEach(t),Gs.forEach(t);for(var a=0;a<Er.length;a++){var l=Er[a];l.blockedOn===e&&(l.blockedOn=null)}for(;0<Er.length&&(a=Er[0],a.blockedOn===null);)v2(a),a.blockedOn===null&&Er.shift();if(a=(e.ownerDocument||e).$$reactFormReplay,a!=null)for(l=0;l<a.length;l+=3){var n=a[l],r=a[l+1],d=n[va]||null;if(typeof r==="function")d||G2(a);else if(d){var s=null;if(r&&r.hasAttribute("formAction")){if(n=r,d=r[va]||null)s=d.formAction;else if(Y1(n)!==null)continue}else s=d.action;typeof s==="function"?a[l+1]=s:(a.splice(l,3),l-=3),G2(a)}}}function w2(){function e(r){r.canIntercept&&r.info==="react-transition"&&r.intercept({handler:function(){return new Promise(function(d){return n=d})},focusReset:"manual",scroll:"manual"})}function t(){n!==null&&(n(),n=null),l||setTimeout(a,20)}function a(){if(!l&&!navigation.transition){var r=navigation.currentEntry;r&&r.url!=null&&navigation.navigate(r.url,{state:r.getState(),info:"react-transition",history:"replace"})}}if(typeof navigation==="object"){var l=!1,n=null;return navigation.addEventListener("navigate",e),navigation.addEventListener("navigatesuccess",t),navigation.addEventListener("navigateerror",t),setTimeout(a,100),function(){l=!0,navigation.removeEventListener("navigate",e),navigation.removeEventListener("navigatesuccess",t),navigation.removeEventListener("navigateerror",t),n!==null&&(n(),n=null)}}}function G1(e){this._internalRoot=e}function fu(e){this._internalRoot=e}function O2(e){e[tr]&&(e._reactRootContainer?console.error("You are calling ReactDOMClient.createRoot() on a container that was previously passed to ReactDOM.render(). This is not supported."):console.error("You are calling ReactDOMClient.createRoot() on a container that has already been passed to createRoot() before. Instead, call root.render() on the existing root instead if you want to update it."))}typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart==="function"&&__REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(Error());var r0=null,w1=null,ge=Object.assign,vF=Symbol.for("react.element"),yo=Symbol.for("react.transitional.element"),i0=Symbol.for("react.portal"),d0=Symbol.for("react.fragment"),Bu=Symbol.for("react.strict_mode"),O1=Symbol.for("react.profiler"),U1=Symbol.for("react.consumer"),kl=Symbol.for("react.context"),Au=Symbol.for("react.forward_ref"),z1=Symbol.for("react.suspense"),K1=Symbol.for("react.suspense_list"),Hu=Symbol.for("react.memo"),Va=Symbol.for("react.lazy"),j1=Symbol.for("react.activity"),YF=Symbol.for("react.legacy_hidden"),GF=Symbol.for("react.memo_cache_sentinel"),_1=Symbol.for("react.view_transition"),wF=Symbol.for("react.recoverable"),U2=Symbol.iterator,OF=Symbol.for("react.client.reference"),ta=Array.isArray,v=_0.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,it=mb.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,UF=Object.freeze({pending:!1,data:null,method:null,action:null}),V1=[],Z1=[],un=-1,Wn=de(null),zd=de(null),er=de(null),Pu=de(null),Kd=0,z2,K2,j2,_2,V2,Z2,k2;dl.__reactDisabledLog=!0;var k1,W2,W1=!1,eh=new(typeof WeakMap==="function"?WeakMap:Map),Al=null,So=!1,Ql=Object.prototype.hasOwnProperty,th=tt.unstable_scheduleCallback,zF=tt.unstable_cancelCallback,KF=tt.unstable_shouldYield,jF=tt.unstable_requestPaint,Gt=tt.unstable_now,_F=tt.unstable_getCurrentPriorityLevel,ah=tt.unstable_ImmediatePriority,lh=tt.unstable_UserBlockingPriority,s0=tt.unstable_NormalPriority,VF=tt.unstable_LowPriority,oh=tt.unstable_IdlePriority,ZF=tt.log,kF=tt.unstable_setDisableYieldValue,c0=null,Ia=null,xo=!1,Qo=typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u",qa=Math.clz32?Math.clz32:Qi,{log:WF,LN2:eT}=Math,Lu=256,Iu=262144,Eu=4194304,Na=2,Wl=8,Jo=32,mu=268435456,$n=Math.random().toString(36).slice(2),ba="__reactFiber$"+$n,va="__reactProps$"+$n,tr="__reactContainer$"+$n,eP="__reactEvents$"+$n,tT="__reactListeners$"+$n,aT="__reactHandles$"+$n,tP="__reactResources$"+$n,jd="__reactMarker$"+$n,Cu="__reactLoad$"+$n,aP=new Set,_r={},nh={},lT={button:!0,checkbox:!0,image:!0,hidden:!0,radio:!0,reset:!0,submit:!0},oT=RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),lP={},oP={},lt=!1,nT=/[\n"\\]/g,nP=!1,rP=!1,iP=!1,dP=!1,sP=!1,cP=!1,uP=["value","defaultValue"],$P=!1,DP=/["'&<>\n\t]|^\s|\s$/,rT="address applet area article aside base basefont bgsound blockquote body br button caption center col colgroup dd details dir div dl dt embed fieldset figcaption figure footer form frame frameset h1 h2 h3 h4 h5 h6 head header hgroup hr html iframe img input isindex li link listing main marquee menu menuitem meta nav noembed noframes noscript object ol p param plaintext pre script section select source style summary table tbody td template textarea tfoot th thead title tr track ul wbr xmp".split(" "),pP="applet caption html table td th marquee object select template foreignObject desc title".split(" "),iT=pP.concat(["button"]),dT="dd dt li option optgroup p rp rt".split(" "),hP={current:null,formTag:null,aTagInScope:null,buttonTagInScope:null,nobrTagInScope:null,pTagInButtonScope:null,listItemTagAutoclosing:null,dlItemTagAutoclosing:null,containerTagInScope:null,implicitRootScope:!1},Fu={},rh={animation:"animationDelay animationDirection animationDuration animationFillMode animationIterationCount animationName animationPlayState animationTimingFunction".split(" "),background:"backgroundAttachment backgroundClip backgroundColor backgroundImage backgroundOrigin backgroundPositionX backgroundPositionY backgroundRepeat backgroundSize".split(" "),backgroundPosition:["backgroundPositionX","backgroundPositionY"],border:"borderBottomColor borderBottomStyle borderBottomWidth borderImageOutset borderImageRepeat borderImageSlice borderImageSource borderImageWidth borderLeftColor borderLeftStyle borderLeftWidth borderRightColor borderRightStyle borderRightWidth borderTopColor borderTopStyle borderTopWidth".split(" "),borderBlock:"borderBlockEndColor borderBlockEndStyle borderBlockEndWidth borderBlockStartColor borderBlockStartStyle borderBlockStartWidth".split(" "),borderBlockColor:["borderBlockEndColor","borderBlockStartColor"],borderBlockEnd:["borderBlockEndColor","borderBlockEndStyle","borderBlockEndWidth"],borderBlockStart:["borderBlockStartColor","borderBlockStartStyle","borderBlockStartWidth"],borderBlockStyle:["borderBlockEndStyle","borderBlockStartStyle"],borderBlockWidth:["borderBlockEndWidth","borderBlockStartWidth"],borderBottom:["borderBottomColor","borderBottomStyle","borderBottomWidth"],borderColor:["borderBottomColor","borderLeftColor","borderRightColor","borderTopColor"],borderImage:["borderImageOutset","borderImageRepeat","borderImageSlice","borderImageSource","borderImageWidth"],borderInline:"borderInlineEndColor borderInlineEndStyle borderInlineEndWidth borderInlineStartColor borderInlineStartStyle borderInlineStartWidth".split(" "),borderInlineColor:["borderInlineEndColor","borderInlineStartColor"],borderInlineEnd:["borderInlineEndColor","borderInlineEndStyle","borderInlineEndWidth"],borderInlineStart:["borderInlineStartColor","borderInlineStartStyle","borderInlineStartWidth"],borderInlineStyle:["borderInlineEndStyle","borderInlineStartStyle"],borderInlineWidth:["borderInlineEndWidth","borderInlineStartWidth"],borderLeft:["borderLeftColor","borderLeftStyle","borderLeftWidth"],borderRadius:["borderBottomLeftRadius","borderBottomRightRadius","borderTopLeftRadius","borderTopRightRadius"],borderRight:["borderRightColor","borderRightStyle","borderRightWidth"],borderStyle:["borderBottomStyle","borderLeftStyle","borderRightStyle","borderTopStyle"],borderTop:["borderTopColor","borderTopStyle","borderTopWidth"],borderWidth:["borderBottomWidth","borderLeftWidth","borderRightWidth","borderTopWidth"],colorAdjust:["printColorAdjust"],columnRule:["columnRuleColor","columnRuleStyle","columnRuleWidth"],columns:["columnCount","columnWidth"],containIntrinsicSize:["containIntrinsicHeight","containIntrinsicWidth"],container:["containerName","containerType"],flex:["flexBasis","flexGrow","flexShrink"],flexFlow:["flexDirection","flexWrap"],font:"fontFamily fontFeatureSettings fontKerning fontLanguageOverride fontSize fontSizeAdjust fontStretch fontStyle fontVariant fontVariantAlternates fontVariantCaps fontVariantEastAsian fontVariantLigatures fontVariantNumeric fontVariantPosition fontWeight lineHeight".split(" "),fontSynthesis:["fontSynthesisPosition","fontSynthesisSmallCaps","fontSynthesisStyle","fontSynthesisWeight"],fontVariant:"fontVariantAlternates fontVariantCaps fontVariantEastAsian fontVariantLigatures fontVariantNumeric fontVariantPosition".split(" "),gap:["columnGap","rowGap"],grid:"gridAutoColumns gridAutoFlow gridAutoRows gridTemplateAreas gridTemplateColumns gridTemplateRows".split(" "),gridArea:["gridColumnEnd","gridColumnStart","gridRowEnd","gridRowStart"],gridColumn:["gridColumnEnd","gridColumnStart"],gridColumnGap:["columnGap"],gridGap:["columnGap","rowGap"],gridRow:["gridRowEnd","gridRowStart"],gridRowGap:["rowGap"],gridTemplate:["gridTemplateAreas","gridTemplateColumns","gridTemplateRows"],inset:["bottom","left","right","top"],insetBlock:["insetBlockEnd","insetBlockStart"],insetInline:["insetInlineEnd","insetInlineStart"],listStyle:["listStyleImage","listStylePosition","listStyleType"],margin:["marginBottom","marginLeft","marginRight","marginTop"],marginBlock:["marginBlockEnd","marginBlockStart"],marginInline:["marginInlineEnd","marginInlineStart"],marker:["markerEnd","markerMid","markerStart"],mask:"maskClip maskComposite maskImage maskMode maskOrigin maskPositionX maskPositionY maskRepeat maskSize".split(" "),maskPosition:["maskPositionX","maskPositionY"],offset:["offsetAnchor","offsetDistance","offsetPath","offsetPosition","offsetRotate"],outline:["outlineColor","outlineStyle","outlineWidth"],overflow:["overflowX","overflowY"],overscrollBehavior:["overscrollBehaviorX","overscrollBehaviorY"],padding:["paddingBottom","paddingLeft","paddingRight","paddingTop"],paddingBlock:["paddingBlockEnd","paddingBlockStart"],paddingInline:["paddingInlineEnd","paddingInlineStart"],pageBreakAfter:["breakAfter"],pageBreakBefore:["breakBefore"],pageBreakInside:["breakInside"],placeContent:["alignContent","justifyContent"],placeItems:["alignItems","justifyItems"],placeSelf:["alignSelf","justifySelf"],scrollMargin:["scrollMarginBottom","scrollMarginLeft","scrollMarginRight","scrollMarginTop"],scrollMarginBlock:["scrollMarginBlockEnd","scrollMarginBlockStart"],scrollMarginInline:["scrollMarginInlineEnd","scrollMarginInlineStart"],scrollPadding:["scrollPaddingBottom","scrollPaddingLeft","scrollPaddingRight","scrollPaddingTop"],scrollPaddingBlock:["scrollPaddingBlockEnd","scrollPaddingBlockStart"],scrollPaddingInline:["scrollPaddingInlineEnd","scrollPaddingInlineStart"],textDecoration:["textDecorationColor","textDecorationLine","textDecorationStyle","textDecorationThickness"],textEmphasis:["textEmphasisColor","textEmphasisStyle"],textWrap:["textWrapMode","textWrapStyle"],transition:["transitionBehavior","transitionDelay","transitionDuration","transitionProperty","transitionTimingFunction"],verticalAlign:["alignmentBaseline","baselineShift","baselineSource"],whiteSpace:["textWrapMode","whiteSpaceCollapse"],wordWrap:["overflowWrap"]},bP=/([A-Z])/g,fP=/^ms-/,sT=/^(?:webkit|moz|o)[A-Z]/,cT=/^-ms-/,uT=/-(.)/g,BP=/;\s*$/,u0={},ih={},AP=!1,HP=!1,PP=new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" ")),Tu="http://www.w3.org/1998/Math/MathML",$0="http://www.w3.org/2000/svg",$T=new Map([["acceptCharset","accept-charset"],["htmlFor","for"],["httpEquiv","http-equiv"],["crossOrigin","crossorigin"],["accentHeight","accent-height"],["alignmentBaseline","alignment-baseline"],["arabicForm","arabic-form"],["baselineShift","baseline-shift"],["capHeight","cap-height"],["clipPath","clip-path"],["clipRule","clip-rule"],["colorInterpolation","color-interpolation"],["colorInterpolationFilters","color-interpolation-filters"],["colorProfile","color-profile"],["colorRendering","color-rendering"],["dominantBaseline","dominant-baseline"],["enableBackground","enable-background"],["fillOpacity","fill-opacity"],["fillRule","fill-rule"],["floodColor","flood-color"],["floodOpacity","flood-opacity"],["fontFamily","font-family"],["fontSize","font-size"],["fontSizeAdjust","font-size-adjust"],["fontStretch","font-stretch"],["fontStyle","font-style"],["fontVariant","font-variant"],["fontWeight","font-weight"],["glyphName","glyph-name"],["glyphOrientationHorizontal","glyph-orientation-horizontal"],["glyphOrientationVertical","glyph-orientation-vertical"],["horizAdvX","horiz-adv-x"],["horizOriginX","horiz-origin-x"],["imageRendering","image-rendering"],["letterSpacing","letter-spacing"],["lightingColor","lighting-color"],["markerEnd","marker-end"],["markerMid","marker-mid"],["markerStart","marker-start"],["maskType","mask-type"],["overlinePosition","overline-position"],["overlineThickness","overline-thickness"],["paintOrder","paint-order"],["panose-1","panose-1"],["pointerEvents","pointer-events"],["renderingIntent","rendering-intent"],["shapeRendering","shape-rendering"],["stopColor","stop-color"],["stopOpacity","stop-opacity"],["strikethroughPosition","strikethrough-position"],["strikethroughThickness","strikethrough-thickness"],["strokeDasharray","stroke-dasharray"],["strokeDashoffset","stroke-dashoffset"],["strokeLinecap","stroke-linecap"],["strokeLinejoin","stroke-linejoin"],["strokeMiterlimit","stroke-miterlimit"],["strokeOpacity","stroke-opacity"],["strokeWidth","stroke-width"],["textAnchor","text-anchor"],["textDecoration","text-decoration"],["textRendering","text-rendering"],["transformOrigin","transform-origin"],["underlinePosition","underline-position"],["underlineThickness","underline-thickness"],["unicodeBidi","unicode-bidi"],["unicodeRange","unicode-range"],["unitsPerEm","units-per-em"],["vAlphabetic","v-alphabetic"],["vHanging","v-hanging"],["vIdeographic","v-ideographic"],["vMathematical","v-mathematical"],["vectorEffect","vector-effect"],["vertAdvY","vert-adv-y"],["vertOriginX","vert-origin-x"],["vertOriginY","vert-origin-y"],["wordSpacing","word-spacing"],["writingMode","writing-mode"],["xmlnsXlink","xmlns:xlink"],["xHeight","x-height"]]),Ru={accept:"accept",acceptcharset:"acceptCharset","accept-charset":"acceptCharset",accesskey:"accessKey",action:"action",allowfullscreen:"allowFullScreen",alt:"alt",as:"as",async:"async",autocapitalize:"autoCapitalize",autocomplete:"autoComplete",autocorrect:"autoCorrect",autofocus:"autoFocus",autoplay:"autoPlay",autosave:"autoSave",capture:"capture",cellpadding:"cellPadding",cellspacing:"cellSpacing",challenge:"challenge",charset:"charSet",checked:"checked",children:"children",cite:"cite",class:"className",classid:"classID",classname:"className",cols:"cols",colspan:"colSpan",content:"content",contenteditable:"contentEditable",contextmenu:"contextMenu",controls:"controls",controlslist:"controlsList",coords:"coords",credentialless:"credentialless",crossorigin:"crossOrigin",dangerouslysetinnerhtml:"dangerouslySetInnerHTML",data:"data",datetime:"dateTime",default:"default",defaultchecked:"defaultChecked",defaultvalue:"defaultValue",defer:"defer",dir:"dir",disabled:"disabled",disablepictureinpicture:"disablePictureInPicture",disableremoteplayback:"disableRemotePlayback",download:"download",draggable:"draggable",enctype:"encType",enterkeyhint:"enterKeyHint",fetchpriority:"fetchPriority",for:"htmlFor",form:"form",formmethod:"formMethod",formaction:"formAction",formenctype:"formEncType",formnovalidate:"formNoValidate",formtarget:"formTarget",frameborder:"frameBorder",headers:"headers",height:"height",hidden:"hidden",high:"high",href:"href",hreflang:"hrefLang",htmlfor:"htmlFor",httpequiv:"httpEquiv","http-equiv":"httpEquiv",icon:"icon",id:"id",imagesizes:"imageSizes",imagesrcset:"imageSrcSet",inert:"inert",innerhtml:"innerHTML",inputmode:"inputMode",integrity:"integrity",is:"is",itemid:"itemID",itemprop:"itemProp",itemref:"itemRef",itemscope:"itemScope",itemtype:"itemType",keyparams:"keyParams",keytype:"keyType",kind:"kind",label:"label",lang:"lang",list:"list",loop:"loop",low:"low",manifest:"manifest",marginwidth:"marginWidth",marginheight:"marginHeight",max:"max",maxlength:"maxLength",media:"media",mediagroup:"mediaGroup",method:"method",min:"min",minlength:"minLength",multiple:"multiple",muted:"muted",name:"name",nomodule:"noModule",nonce:"nonce",novalidate:"noValidate",open:"open",optimum:"optimum",pattern:"pattern",placeholder:"placeholder",playsinline:"playsInline",poster:"poster",preload:"preload",profile:"profile",radiogroup:"radioGroup",readonly:"readOnly",referrerpolicy:"referrerPolicy",rel:"rel",required:"required",reversed:"reversed",role:"role",rows:"rows",rowspan:"rowSpan",sandbox:"sandbox",scope:"scope",scoped:"scoped",scrolling:"scrolling",seamless:"seamless",selected:"selected",shape:"shape",size:"size",sizes:"sizes",span:"span",spellcheck:"spellCheck",src:"src",srcdoc:"srcDoc",srclang:"srcLang",srcset:"srcSet",start:"start",step:"step",style:"style",summary:"summary",tabindex:"tabIndex",target:"target",title:"title",type:"type",usemap:"useMap",value:"value",width:"width",wmode:"wmode",wrap:"wrap",about:"about",accentheight:"accentHeight","accent-height":"accentHeight",accumulate:"accumulate",additive:"additive",alignmentbaseline:"alignmentBaseline","alignment-baseline":"alignmentBaseline",allowreorder:"allowReorder",alphabetic:"alphabetic",amplitude:"amplitude",arabicform:"arabicForm","arabic-form":"arabicForm",ascent:"ascent",attributename:"attributeName",attributetype:"attributeType",autoreverse:"autoReverse",azimuth:"azimuth",basefrequency:"baseFrequency",baselineshift:"baselineShift","baseline-shift":"baselineShift",baseprofile:"baseProfile",bbox:"bbox",begin:"begin",bias:"bias",by:"by",calcmode:"calcMode",capheight:"capHeight","cap-height":"capHeight",clip:"clip",clippath:"clipPath","clip-path":"clipPath",clippathunits:"clipPathUnits",cliprule:"clipRule","clip-rule":"clipRule",color:"color",colorinterpolation:"colorInterpolation","color-interpolation":"colorInterpolation",colorinterpolationfilters:"colorInterpolationFilters","color-interpolation-filters":"colorInterpolationFilters",colorprofile:"colorProfile","color-profile":"colorProfile",colorrendering:"colorRendering","color-rendering":"colorRendering",contentscripttype:"contentScriptType",contentstyletype:"contentStyleType",cursor:"cursor",cx:"cx",cy:"cy",d:"d",datatype:"datatype",decelerate:"decelerate",descent:"descent",diffuseconstant:"diffuseConstant",direction:"direction",display:"display",divisor:"divisor",dominantbaseline:"dominantBaseline","dominant-baseline":"dominantBaseline",dur:"dur",dx:"dx",dy:"dy",edgemode:"edgeMode",elevation:"elevation",enablebackground:"enableBackground","enable-background":"enableBackground",end:"end",exponent:"exponent",externalresourcesrequired:"externalResourcesRequired",fill:"fill",fillopacity:"fillOpacity","fill-opacity":"fillOpacity",fillrule:"fillRule","fill-rule":"fillRule",filter:"filter",filterres:"filterRes",filterunits:"filterUnits",floodopacity:"floodOpacity","flood-opacity":"floodOpacity",floodcolor:"floodColor","flood-color":"floodColor",focusable:"focusable",fontfamily:"fontFamily","font-family":"fontFamily",fontsize:"fontSize","font-size":"fontSize",fontsizeadjust:"fontSizeAdjust","font-size-adjust":"fontSizeAdjust",fontstretch:"fontStretch","font-stretch":"fontStretch",fontstyle:"fontStyle","font-style":"fontStyle",fontvariant:"fontVariant","font-variant":"fontVariant",fontweight:"fontWeight","font-weight":"fontWeight",format:"format",from:"from",fx:"fx",fy:"fy",g1:"g1",g2:"g2",glyphname:"glyphName","glyph-name":"glyphName",glyphorientationhorizontal:"glyphOrientationHorizontal","glyph-orientation-horizontal":"glyphOrientationHorizontal",glyphorientationvertical:"glyphOrientationVertical","glyph-orientation-vertical":"glyphOrientationVertical",glyphref:"glyphRef",gradienttransform:"gradientTransform",gradientunits:"gradientUnits",hanging:"hanging",horizadvx:"horizAdvX","horiz-adv-x":"horizAdvX",horizoriginx:"horizOriginX","horiz-origin-x":"horizOriginX",ideographic:"ideographic",imagerendering:"imageRendering","image-rendering":"imageRendering",in2:"in2",in:"in",inlist:"inlist",intercept:"intercept",k1:"k1",k2:"k2",k3:"k3",k4:"k4",k:"k",kernelmatrix:"kernelMatrix",kernelunitlength:"kernelUnitLength",kerning:"kerning",keypoints:"keyPoints",keysplines:"keySplines",keytimes:"keyTimes",lengthadjust:"lengthAdjust",letterspacing:"letterSpacing","letter-spacing":"letterSpacing",lightingcolor:"lightingColor","lighting-color":"lightingColor",limitingconeangle:"limitingConeAngle",local:"local",markerend:"markerEnd","marker-end":"markerEnd",markerheight:"markerHeight",markermid:"markerMid","marker-mid":"markerMid",markerstart:"markerStart","marker-start":"markerStart",markerunits:"markerUnits",markerwidth:"markerWidth",mask:"mask",maskcontentunits:"maskContentUnits",masktype:"maskType",maskunits:"maskUnits",mathematical:"mathematical",mode:"mode",numoctaves:"numOctaves",offset:"offset",opacity:"opacity",operator:"operator",order:"order",orient:"orient",orientation:"orientation",origin:"origin",overflow:"overflow",overlineposition:"overlinePosition","overline-position":"overlinePosition",overlinethickness:"overlineThickness","overline-thickness":"overlineThickness",paintorder:"paintOrder","paint-order":"paintOrder",panose1:"panose1","panose-1":"panose1",pathlength:"pathLength",patterncontentunits:"patternContentUnits",patterntransform:"patternTransform",patternunits:"patternUnits",pointerevents:"pointerEvents","pointer-events":"pointerEvents",points:"points",pointsatx:"pointsAtX",pointsaty:"pointsAtY",pointsatz:"pointsAtZ",popover:"popover",popovertarget:"popoverTarget",popovertargetaction:"popoverTargetAction",prefix:"prefix",preservealpha:"preserveAlpha",preserveaspectratio:"preserveAspectRatio",primitiveunits:"primitiveUnits",property:"property",r:"r",radius:"radius",refx:"refX",refy:"refY",renderingintent:"renderingIntent","rendering-intent":"renderingIntent",repeatcount:"repeatCount",repeatdur:"repeatDur",requiredextensions:"requiredExtensions",requiredfeatures:"requiredFeatures",resource:"resource",restart:"restart",result:"result",results:"results",rotate:"rotate",rx:"rx",ry:"ry",scale:"scale",security:"security",seed:"seed",shaperendering:"shapeRendering","shape-rendering":"shapeRendering",slope:"slope",spacing:"spacing",specularconstant:"specularConstant",specularexponent:"specularExponent",speed:"speed",spreadmethod:"spreadMethod",startoffset:"startOffset",stddeviation:"stdDeviation",stemh:"stemh",stemv:"stemv",stitchtiles:"stitchTiles",stopcolor:"stopColor","stop-color":"stopColor",stopopacity:"stopOpacity","stop-opacity":"stopOpacity",strikethroughposition:"strikethroughPosition","strikethrough-position":"strikethroughPosition",strikethroughthickness:"strikethroughThickness","strikethrough-thickness":"strikethroughThickness",string:"string",stroke:"stroke",strokedasharray:"strokeDasharray","stroke-dasharray":"strokeDasharray",strokedashoffset:"strokeDashoffset","stroke-dashoffset":"strokeDashoffset",strokelinecap:"strokeLinecap","stroke-linecap":"strokeLinecap",strokelinejoin:"strokeLinejoin","stroke-linejoin":"strokeLinejoin",strokemiterlimit:"strokeMiterlimit","stroke-miterlimit":"strokeMiterlimit",strokewidth:"strokeWidth","stroke-width":"strokeWidth",strokeopacity:"strokeOpacity","stroke-opacity":"strokeOpacity",suppresscontenteditablewarning:"suppressContentEditableWarning",suppresshydrationwarning:"suppressHydrationWarning",surfacescale:"surfaceScale",systemlanguage:"systemLanguage",tablevalues:"tableValues",targetx:"targetX",targety:"targetY",textanchor:"textAnchor","text-anchor":"textAnchor",textdecoration:"textDecoration","text-decoration":"textDecoration",textlength:"textLength",textrendering:"textRendering","text-rendering":"textRendering",to:"to",transform:"transform",transformorigin:"transformOrigin","transform-origin":"transformOrigin",typeof:"typeof",u1:"u1",u2:"u2",underlineposition:"underlinePosition","underline-position":"underlinePosition",underlinethickness:"underlineThickness","underline-thickness":"underlineThickness",unicode:"unicode",unicodebidi:"unicodeBidi","unicode-bidi":"unicodeBidi",unicoderange:"unicodeRange","unicode-range":"unicodeRange",unitsperem:"unitsPerEm","units-per-em":"unitsPerEm",unselectable:"unselectable",valphabetic:"vAlphabetic","v-alphabetic":"vAlphabetic",values:"values",vectoreffect:"vectorEffect","vector-effect":"vectorEffect",version:"version",vertadvy:"vertAdvY","vert-adv-y":"vertAdvY",vertoriginx:"vertOriginX","vert-origin-x":"vertOriginX",vertoriginy:"vertOriginY","vert-origin-y":"vertOriginY",vhanging:"vHanging","v-hanging":"vHanging",videographic:"vIdeographic","v-ideographic":"vIdeographic",viewbox:"viewBox",viewtarget:"viewTarget",visibility:"visibility",vmathematical:"vMathematical","v-mathematical":"vMathematical",vocab:"vocab",widths:"widths",wordspacing:"wordSpacing","word-spacing":"wordSpacing",writingmode:"writingMode","writing-mode":"writingMode",x1:"x1",x2:"x2",x:"x",xchannelselector:"xChannelSelector",xheight:"xHeight","x-height":"xHeight",xlinkactuate:"xlinkActuate","xlink:actuate":"xlinkActuate",xlinkarcrole:"xlinkArcrole","xlink:arcrole":"xlinkArcrole",xlinkhref:"xlinkHref","xlink:href":"xlinkHref",xlinkrole:"xlinkRole","xlink:role":"xlinkRole",xlinkshow:"xlinkShow","xlink:show":"xlinkShow",xlinktitle:"xlinkTitle","xlink:title":"xlinkTitle",xlinktype:"xlinkType","xlink:type":"xlinkType",xmlbase:"xmlBase","xml:base":"xmlBase",xmllang:"xmlLang","xml:lang":"xmlLang",xmlns:"xmlns","xml:space":"xmlSpace",xmlnsxlink:"xmlnsXlink","xmlns:xlink":"xmlnsXlink",xmlspace:"xmlSpace",y1:"y1",y2:"y2",y:"y",ychannelselector:"yChannelSelector",z:"z",zoomandpan:"zoomAndPan"},LP={"aria-current":0,"aria-description":0,"aria-details":0,"aria-disabled":0,"aria-hidden":0,"aria-invalid":0,"aria-keyshortcuts":0,"aria-label":0,"aria-roledescription":0,"aria-autocomplete":0,"aria-checked":0,"aria-expanded":0,"aria-haspopup":0,"aria-level":0,"aria-modal":0,"aria-multiline":0,"aria-multiselectable":0,"aria-orientation":0,"aria-placeholder":0,"aria-pressed":0,"aria-readonly":0,"aria-required":0,"aria-selected":0,"aria-sort":0,"aria-valuemax":0,"aria-valuemin":0,"aria-valuenow":0,"aria-valuetext":0,"aria-atomic":0,"aria-busy":0,"aria-live":0,"aria-relevant":0,"aria-dropeffect":0,"aria-grabbed":0,"aria-activedescendant":0,"aria-colcount":0,"aria-colindex":0,"aria-colspan":0,"aria-controls":0,"aria-describedby":0,"aria-errormessage":0,"aria-flowto":0,"aria-labelledby":0,"aria-owns":0,"aria-posinset":0,"aria-rowcount":0,"aria-rowindex":0,"aria-rowspan":0,"aria-setsize":0,"aria-braillelabel":0,"aria-brailleroledescription":0,"aria-colindextext":0,"aria-rowindextext":0},D0={},DT=RegExp("^(aria)-[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),pT=RegExp("^(aria)[A-Z][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),IP=!1,Ya={},EP=/^on./,hT=/^on[^A-Z]/,bT=RegExp("^(aria)-[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),fT=RegExp("^(aria)[A-Z][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),BT=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i,_d=null,p0=null,h0=null,dh=!1,go=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),sh=!1;if(go)try{var Vd={};Object.defineProperty(Vd,"passive",{get:function(){sh=!0}}),window.addEventListener("test",Vd,Vd),window.removeEventListener("test",Vd,Vd)}catch(e){sh=!1}var ar=null,ch=null,yu=null,lr={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},Su=Qa(lr),Zd=ge({},lr,{view:0,detail:0}),AT=Qa(Zd),uh,$h,kd,xu=ge({},Zd,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:yD,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){if("movementX"in e)return e.movementX;return e!==kd&&(kd&&e.type==="mousemove"?(uh=e.screenX-kd.screenX,$h=e.screenY-kd.screenY):$h=uh=0,kd=e),uh},movementY:function(e){return"movementY"in e?e.movementY:$h}}),mP=Qa(xu),HT=ge({},xu,{dataTransfer:0}),PT=Qa(HT),LT=ge({},Zd,{relatedTarget:0}),Dh=Qa(LT),IT=ge({},lr,{animationName:0,elapsedTime:0,pseudoElement:0}),ET=Qa(IT),mT=ge({},lr,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),CT=Qa(mT),FT=ge({},lr,{data:0}),CP=Qa(FT),TT=CP,RT={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},yT={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},ST={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"},xT=ge({},Zd,{key:function(e){if(e.key){var t=RT[e.key]||e.key;if(t!=="Unidentified")return t}return e.type==="keypress"?(e=sc(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?yT[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:yD,charCode:function(e){return e.type==="keypress"?sc(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?sc(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),QT=Qa(xT),JT=ge({},xu,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),FP=Qa(JT),gT=ge({},lr,{submitter:0}),MT=Qa(gT),XT=ge({},Zd,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:yD}),qT=Qa(XT),NT=ge({},lr,{propertyName:0,elapsedTime:0,pseudoElement:0}),vT=Qa(NT),YT=ge({},xu,{deltaX:function(e){return"deltaX"in e?e.deltaX:("wheelDeltaX"in e)?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:("wheelDeltaY"in e)?-e.wheelDeltaY:("wheelDelta"in e)?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),GT=Qa(YT),wT=ge({},lr,{newState:0,oldState:0,source:0}),OT=Qa(wT),UT=[9,13,27,32],TP=229,ph=go&&"CompositionEvent"in window,Wd=null;go&&"documentMode"in document&&(Wd=document.documentMode);var zT=go&&"TextEvent"in window&&!Wd,RP=go&&(!ph||Wd&&8<Wd&&11>=Wd),yP=32,SP=String.fromCharCode(yP),xP=!1,b0=!1,KT={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0},es=null,ts=null,QP=!1;go&&(QP=vC("input")&&(!document.documentMode||9<document.documentMode));var Ga=typeof Object.is==="function"?Object.is:zC,jT=go&&"documentMode"in document&&11>=document.documentMode,f0=null,hh=null,as=null,bh=!1,B0={animationend:Jr("Animation","AnimationEnd"),animationiteration:Jr("Animation","AnimationIteration"),animationstart:Jr("Animation","AnimationStart"),transitionrun:Jr("Transition","TransitionRun"),transitionstart:Jr("Transition","TransitionStart"),transitioncancel:Jr("Transition","TransitionCancel"),transitionend:Jr("Transition","TransitionEnd")},fh={},JP={};go&&(JP=document.createElement("div").style,("AnimationEvent"in window)||(delete B0.animationend.animation,delete B0.animationiteration.animation,delete B0.animationstart.animation),("TransitionEvent"in window)||delete B0.transitionend.transition);var gP=gr("animationend"),MP=gr("animationiteration"),XP=gr("animationstart"),_T=gr("transitionrun"),VT=gr("transitionstart"),ZT=gr("transitioncancel"),qP=gr("transitionend"),NP=new Map,Bh="abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");Bh.push("scrollEnd");var kT=0,vP=0;if(typeof performance==="object"&&typeof performance.now==="function")var WT=performance,YP=function(){return WT.now()};else{var eR=Date;YP=function(){return eR.now()}}var Ah=typeof reportError==="function"?reportError:function(e){if(typeof window==="object"&&typeof window.ErrorEvent==="function"){var t=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof e==="object"&&e!==null&&typeof e.message==="string"?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process==="object"&&typeof process.emit==="function"){process.emit("uncaughtException",e);return}console.error(e)},tR="This object has been omitted by React in the console log to avoid sending too much data from the server. Try logging smaller or more specific objects.",Qu=0,Hh=1,Ph=2,Lh=3,Jl=100,Ju="- ",gu="+ ",GP="  ",It=typeof console<"u"&&typeof console.timeStamp==="function"&&typeof performance<"u"&&typeof performance.measure==="function",Za="Components ⚛",we="Scheduler ⚛",ze="Blocking",or=!1,Dn={color:"primary",properties:null,tooltipText:"",track:Za},nr={start:-0,end:-0,detail:{devtools:Dn}},aR=["Changed Props",""],wP="This component received deeply equal props. It might benefit from useMemo or the React Compiler in its owner.",lR=["Changed Props",wP],ls=1,pn=2,gl=[],A0=0,Ih=0,rr={};Object.freeze(rr);var hn=null,H0=null,me=0,oR=1,Me=2,Ea=8,eo=16,OP=32,UP=!1;try{var zP=Object.preventExtensions({})}catch(e){UP=!0}var Eh=new WeakMap,P0=[],L0=0,Mu=null,os=0,Ml=[],Xl=0,Vr=null,bn=1,fn="",sa=null,Ht=null,Xe=!1,Mo=!1,Hl=null,ir=null,ql=!1,mh=Error("Hydration Mismatch Exception: This is not a real error, and should not leak into userspace. If you're seeing this, it's likely a bug in React."),Ch=de(null),Fh=de(null),KP={},Xu=null,I0=null,E0=!1,nR=typeof AbortController<"u"?AbortController:function(){var e=[],t=this.signal={aborted:!1,addEventListener:function(a,l){e.push(l)}};this.abort=function(){t.aborted=!0,e.forEach(function(a){return a()})}},rR=tt.unstable_scheduleCallback,iR=tt.unstable_NormalPriority,_t={$$typeof:kl,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0,_currentRenderer:null,_currentRenderer2:null},ns=null,wt=tt.unstable_now,qu=console.createTask?console.createTask:function(){return null},rs=1,Nu=2,ca=-0,Bn=-0,to=-0,An=null,wa=-1.1,Zr=-0,Tt=-0,Ae=-1.1,Le=-1.1,Ct=null,Xt=!1,dr=-0,Xo=-1.1,is=null,sr=0,Th=null,Rh=null,kr=-1.1,ds=null,m0=-1.1,vu=-1.1,ao=-0,Hn=-1.1,Nl=-1.1,yh=0,ss=null,jP=null,_P=null,cr=-1.1,Wr=null,ur=-1.1,Yu=-1.1,Sh=-0,xh=-0,ei=0,ka=null,VP=0,cs=-1.1,Gu=!1,wu=!1,us=null,Qh=0,$r=0,C0=null,ZP=v.S;v.S=function(e,t){if(jL=Gt(),typeof t==="object"&&t!==null&&typeof t.then==="function"){if(0>Hn&&0>Nl){Hn=wt();var a=vd(),l=Nd();if(a!==ur||l!==Wr)ur=-1.1;cr=a,Wr=l}kC(e,t)}if(ns!==null)for(a=Y0;a!==null;)LB(a,ns),a=a.next;if(a=e.types,a!==null){for(l=Y0;l!==null;)LB(l,a),l=l.next;if($r!==0){l=ns,l===null&&(l=ns=[]);for(var n=0;n<a.length;n++){var r=a[n];l.indexOf(r)===-1&&l.push(r)}}}ZP!==null&&ZP(e,t)};var ti=de(null),lo={recordUnsafeLifecycleWarnings:function(){},flushPendingUnsafeLifecycleWarnings:function(){},recordLegacyContextWarning:function(){},flushLegacyContextWarning:function(){},discardPendingWarnings:function(){}},$s=[],Ds=[],ps=[],hs=[],bs=[],fs=[],ai=new Set;lo.recordUnsafeLifecycleWarnings=function(e,t){ai.has(e.type)||(typeof t.componentWillMount==="function"&&t.componentWillMount.__suppressDeprecationWarning!==!0&&$s.push(e),e.mode&Ea&&typeof t.UNSAFE_componentWillMount==="function"&&Ds.push(e),typeof t.componentWillReceiveProps==="function"&&t.componentWillReceiveProps.__suppressDeprecationWarning!==!0&&ps.push(e),e.mode&Ea&&typeof t.UNSAFE_componentWillReceiveProps==="function"&&hs.push(e),typeof t.componentWillUpdate==="function"&&t.componentWillUpdate.__suppressDeprecationWarning!==!0&&bs.push(e),e.mode&Ea&&typeof t.UNSAFE_componentWillUpdate==="function"&&fs.push(e))},lo.flushPendingUnsafeLifecycleWarnings=function(){var e=new Set;0<$s.length&&($s.forEach(function(s){e.add(J(s)||"Component"),ai.add(s.type)}),$s=[]);var t=new Set;0<Ds.length&&(Ds.forEach(function(s){t.add(J(s)||"Component"),ai.add(s.type)}),Ds=[]);var a=new Set;0<ps.length&&(ps.forEach(function(s){a.add(J(s)||"Component"),ai.add(s.type)}),ps=[]);var l=new Set;0<hs.length&&(hs.forEach(function(s){l.add(J(s)||"Component"),ai.add(s.type)}),hs=[]);var n=new Set;0<bs.length&&(bs.forEach(function(s){n.add(J(s)||"Component"),ai.add(s.type)}),bs=[]);var r=new Set;if(0<fs.length&&(fs.forEach(function(s){r.add(J(s)||"Component"),ai.add(s.type)}),fs=[]),0<t.size){var d=R(t);console.error(`Using UNSAFE_componentWillMount in strict mode is not recommended and may indicate bugs in your code. See https://react.dev/link/unsafe-component-lifecycles for details.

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

Please update the following components: %s`,d))};var Ou=new Map,kP=new Set;lo.recordLegacyContextWarning=function(e,t){var a=null;for(var l=e;l!==null;)l.mode&Ea&&(a=l),l=l.return;a===null?console.error("Expected to find a StrictMode component in a strict mode tree. This error is likely caused by a bug in React. Please file an issue."):!kP.has(e.type)&&(l=Ou.get(a),e.type.contextTypes!=null||e.type.childContextTypes!=null||t!==null&&typeof t.getChildContext==="function")&&(l===void 0&&(l=[],Ou.set(a,l)),l.push(e))},lo.flushLegacyContextWarning=function(){Ou.forEach(function(e){if(e.length!==0){var t=e[0],a=new Set;e.forEach(function(n){a.add(J(n)||"Component"),kP.add(n.type)});var l=R(a);te(t,function(){console.error(`Legacy context API has been detected within a strict-mode tree.

The old API will be supported in all 16.x releases, but applications using it should migrate to the new version.

Please update the following components: %s

Learn more about this warning here: https://react.dev/link/legacy-context`,l)})}})},lo.discardPendingWarnings=function(){$s=[],Ds=[],ps=[],hs=[],bs=[],fs=[],Ou=new Map};var dR="",WP={react_stack_bottom_frame:function(e,t,a){var l=So;So=!0;try{return e(t,a)}finally{So=l}}},Jh=WP.react_stack_bottom_frame.bind(WP),eL={react_stack_bottom_frame:function(e){var t=So;So=!0;try{return e.render()}finally{So=t}}},tL=eL.react_stack_bottom_frame.bind(eL),aL={react_stack_bottom_frame:function(e,t){try{t.componentDidMount()}catch(a){rt(e,e.return,a)}}},gh=aL.react_stack_bottom_frame.bind(aL),lL={react_stack_bottom_frame:function(e,t,a,l,n){try{t.componentDidUpdate(a,l,n)}catch(r){rt(e,e.return,r)}}},oL=lL.react_stack_bottom_frame.bind(lL),nL={react_stack_bottom_frame:function(e,t){var a=t.stack;e.componentDidCatch(t.value,{componentStack:a!==null?a:""})}},sR=nL.react_stack_bottom_frame.bind(nL),rL={react_stack_bottom_frame:function(e,t,a){try{a.componentWillUnmount()}catch(l){rt(e,t,l)}}},iL=rL.react_stack_bottom_frame.bind(rL),dL={react_stack_bottom_frame:function(e){var t=e.create;return e=e.inst,t=t(),e.destroy=t}},cR=dL.react_stack_bottom_frame.bind(dL),sL={react_stack_bottom_frame:function(e,t,a){try{a()}catch(l){rt(e,t,l)}}},uR=sL.react_stack_bottom_frame.bind(sL),cL={react_stack_bottom_frame:function(e){var t=e._init;return t(e._payload)}},$R=cL.react_stack_bottom_frame.bind(cL),F0=Error("Suspense Exception: This is not a real error! It's an implementation detail of `use` to interrupt the current render. You must either rethrow it immediately, or move the `use` call outside of the `try/catch` block. Capturing without rethrowing will lead to unexpected behavior.\n\nTo handle async errors, wrap your component in an error boundary, or call the promise's `.catch` method and pass the result to `use`."),Mh=Error("Suspense Exception: This is not a real error, and should not leak into userspace. If you're seeing this, it's likely a bug in React."),Uu=Error("Suspense Exception: This is not a real error! It's an implementation detail of `useActionState` to interrupt the current render. You must either rethrow it immediately, or move the `useActionState` call outside of the `try/catch` block. Capturing without rethrowing will lead to unexpected behavior.\n\nTo handle async errors, wrap your component in an error boundary."),zu={then:function(){console.error('Internal React error: A listener was unexpectedly attached to a "noop" thenable. This is a bug in React. Please file an issue.')}},li=null,Ku=null,Xh=!1,oi=null,Bs=!1,T0=null,As=0,Oe=null,qh,uL=qh=!1,$L={},DL={},pL={};S=function(e,t,a){if(a!==null&&typeof a==="object"&&a._store&&(!a._store.validated&&a.key==null||a._store.validated===2)){if(typeof a._store!=="object")throw Error("React Component in warnForMissingKey should have a _store. This error is likely caused by a bug in React. Please file an issue.");a._store.validated=1;var l=J(e),n=l||"null";if(!$L[n]){$L[n]=!0,a=a._owner,e=e._debugOwner;var r="";e&&typeof e.tag==="number"&&(n=J(e))&&(r=`

Check the render method of \``+n+"`."),r||l&&(r=`

Check the top-level render call using <`+l+">.");var d="";a!=null&&e!==a&&(l=null,typeof a.tag==="number"?l=J(a):typeof a.name==="string"&&(l=a.name),l&&(d=" It was passed a child from "+l+".")),te(t,function(){console.error('Each child in a list should have a unique "key" prop.%s%s See https://react.dev/link/warning-keys for more information.',r,d)})}}};var ni=MB(!0),hL=MB(!1),bL=0,fL=1,BL=2,Nh=3,Dr=!1,AL=!1,vh=null,Yh=!1,pr=de(null),ju=de(0),fa=de(null),ma=null,R0=1,Hs=2,Ba=de(0),Ps=0,vl=1,Oa=2,Pl=4,Ca=8,y0,HL=new Set,PL=new Set,Gh=new Set,LL=new Set,Pn=0,Fe=null,ft=null,Vt=null,_u=!1,S0=!1,ri=!1,Vu=0,Ls=0,qo=null,DR=0,pR=25,X=null,Yl=null,Ln=-1,Is=!1,Zu={readContext:mt,use:jn,useCallback:vt,useContext:vt,useEffect:vt,useImperativeHandle:vt,useLayoutEffect:vt,useInsertionEffect:vt,useMemo:vt,useReducer:vt,useRef:vt,useState:vt,useDebugValue:vt,useDeferredValue:vt,useTransition:vt,useSyncExternalStore:vt,useId:vt,useHostTransitionStatus:vt,useFormState:vt,useActionState:vt,useOptimistic:vt,useMemoCache:vt,useCacheRefresh:vt,useEffectEvent:vt},wh=null,IL=null,Oh=null,EL=null,No=null,oo=null,ku=null;wh={readContext:function(e){return mt(e)},use:jn,useCallback:function(e,t){return X="useCallback",Ge(),wi(t),Ap(e,t)},useContext:function(e){return X="useContext",Ge(),mt(e)},useEffect:function(e,t){return X="useEffect",Ge(),wi(t),Yc(e,t)},useImperativeHandle:function(e,t,a){return X="useImperativeHandle",Ge(),wi(a),Bp(e,t,a)},useInsertionEffect:function(e,t){X="useInsertionEffect",Ge(),wi(t),wr(4,Oa,e,t)},useLayoutEffect:function(e,t){return X="useLayoutEffect",Ge(),wi(t),fp(e,t)},useMemo:function(e,t){X="useMemo",Ge(),wi(t);var a=v.H;v.H=No;try{return Hp(e,t)}finally{v.H=a}},useReducer:function(e,t,a){X="useReducer",Ge();var l=v.H;v.H=No;try{return dp(e,t,a)}finally{v.H=l}},useRef:function(e){return X="useRef",Ge(),hp(e)},useState:function(e){X="useState",Ge();var t=v.H;v.H=No;try{return $p(e)}finally{v.H=t}},useDebugValue:function(){X="useDebugValue",Ge()},useDeferredValue:function(e,t){return X="useDeferredValue",Ge(),Pp(e,t)},useTransition:function(){return X="useTransition",Ge(),Ep()},useSyncExternalStore:function(e,t,a){return X="useSyncExternalStore",Ge(),cp(e,t,a)},useId:function(){return X="useId",Ge(),mp()},useFormState:function(e,t){return X="useFormState",Ge(),Mc(),Ui(e,t)},useActionState:function(e,t){return X="useActionState",Ge(),Ui(e,t)},useOptimistic:function(e){return X="useOptimistic",Ge(),Dp(e)},useHostTransitionStatus:Or,useMemoCache:Gr,useCacheRefresh:function(){return X="useCacheRefresh",Ge(),Cp()},useEffectEvent:function(e){return X="useEffectEvent",Ge(),bp(e)}},IL={readContext:function(e){return mt(e)},use:jn,useCallback:function(e,t){return X="useCallback",O(),Ap(e,t)},useContext:function(e){return X="useContext",O(),mt(e)},useEffect:function(e,t){return X="useEffect",O(),Yc(e,t)},useImperativeHandle:function(e,t,a){return X="useImperativeHandle",O(),Bp(e,t,a)},useInsertionEffect:function(e,t){X="useInsertionEffect",O(),wr(4,Oa,e,t)},useLayoutEffect:function(e,t){return X="useLayoutEffect",O(),fp(e,t)},useMemo:function(e,t){X="useMemo",O();var a=v.H;v.H=No;try{return Hp(e,t)}finally{v.H=a}},useReducer:function(e,t,a){X="useReducer",O();var l=v.H;v.H=No;try{return dp(e,t,a)}finally{v.H=l}},useRef:function(e){return X="useRef",O(),hp(e)},useState:function(e){X="useState",O();var t=v.H;v.H=No;try{return $p(e)}finally{v.H=t}},useDebugValue:function(){X="useDebugValue",O()},useDeferredValue:function(e,t){return X="useDeferredValue",O(),Pp(e,t)},useTransition:function(){return X="useTransition",O(),Ep()},useSyncExternalStore:function(e,t,a){return X="useSyncExternalStore",O(),cp(e,t,a)},useId:function(){return X="useId",O(),mp()},useActionState:function(e,t){return X="useActionState",O(),Ui(e,t)},useFormState:function(e,t){return X="useFormState",O(),Mc(),Ui(e,t)},useOptimistic:function(e){return X="useOptimistic",O(),Dp(e)},useHostTransitionStatus:Or,useMemoCache:Gr,useCacheRefresh:function(){return X="useCacheRefresh",O(),Cp()},useEffectEvent:function(e){return X="useEffectEvent",O(),bp(e)}},Oh={readContext:function(e){return mt(e)},use:jn,useCallback:function(e,t){return X="useCallback",O(),Oc(e,t)},useContext:function(e){return X="useContext",O(),mt(e)},useEffect:function(e,t){X="useEffect",O(),_a(2048,Ca,e,t)},useImperativeHandle:function(e,t,a){return X="useImperativeHandle",O(),wc(e,t,a)},useInsertionEffect:function(e,t){return X="useInsertionEffect",O(),_a(4,Oa,e,t)},useLayoutEffect:function(e,t){return X="useLayoutEffect",O(),_a(4,Pl,e,t)},useMemo:function(e,t){X="useMemo",O();var a=v.H;v.H=oo;try{return Uc(e,t)}finally{v.H=a}},useReducer:function(e,t,a){X="useReducer",O();var l=v.H;v.H=oo;try{return Oi(e,t,a)}finally{v.H=l}},useRef:function(){return X="useRef",O(),dt().memoizedState},useState:function(){X="useState",O();var e=v.H;v.H=oo;try{return Oi(_l)}finally{v.H=e}},useDebugValue:function(){X="useDebugValue",O()},useDeferredValue:function(e,t){return X="useDeferredValue",O(),oA(e,t)},useTransition:function(){return X="useTransition",O(),cA()},useSyncExternalStore:function(e,t,a){return X="useSyncExternalStore",O(),qc(e,t,a)},useId:function(){return X="useId",O(),dt().memoizedState},useFormState:function(e){return X="useFormState",O(),Mc(),Nc(e)},useActionState:function(e){return X="useActionState",O(),Nc(e)},useOptimistic:function(e,t){return X="useOptimistic",O(),jB(e,t)},useHostTransitionStatus:Or,useMemoCache:Gr,useCacheRefresh:function(){return X="useCacheRefresh",O(),dt().memoizedState},useEffectEvent:function(e){return X="useEffectEvent",O(),Gc(e)}},EL={readContext:function(e){return mt(e)},use:jn,useCallback:function(e,t){return X="useCallback",O(),Oc(e,t)},useContext:function(e){return X="useContext",O(),mt(e)},useEffect:function(e,t){X="useEffect",O(),_a(2048,Ca,e,t)},useImperativeHandle:function(e,t,a){return X="useImperativeHandle",O(),wc(e,t,a)},useInsertionEffect:function(e,t){return X="useInsertionEffect",O(),_a(4,Oa,e,t)},useLayoutEffect:function(e,t){return X="useLayoutEffect",O(),_a(4,Pl,e,t)},useMemo:function(e,t){X="useMemo",O();var a=v.H;v.H=ku;try{return Uc(e,t)}finally{v.H=a}},useReducer:function(e,t,a){X="useReducer",O();var l=v.H;v.H=ku;try{return Cd(e,t,a)}finally{v.H=l}},useRef:function(){return X="useRef",O(),dt().memoizedState},useState:function(){X="useState",O();var e=v.H;v.H=ku;try{return Cd(_l)}finally{v.H=e}},useDebugValue:function(){X="useDebugValue",O()},useDeferredValue:function(e,t){return X="useDeferredValue",O(),nA(e,t)},useTransition:function(){return X="useTransition",O(),uA()},useSyncExternalStore:function(e,t,a){return X="useSyncExternalStore",O(),qc(e,t,a)},useId:function(){return X="useId",O(),dt().memoizedState},useFormState:function(e){return X="useFormState",O(),Mc(),vc(e)},useActionState:function(e){return X="useActionState",O(),vc(e)},useOptimistic:function(e,t){return X="useOptimistic",O(),VB(e,t)},useHostTransitionStatus:Or,useMemoCache:Gr,useCacheRefresh:function(){return X="useCacheRefresh",O(),dt().memoizedState},useEffectEvent:function(e){return X="useEffectEvent",O(),Gc(e)}},No={readContext:function(e){return L(),mt(e)},use:function(e){return B(),jn(e)},useCallback:function(e,t){return X="useCallback",B(),Ge(),Ap(e,t)},useContext:function(e){return X="useContext",B(),Ge(),mt(e)},useEffect:function(e,t){return X="useEffect",B(),Ge(),Yc(e,t)},useImperativeHandle:function(e,t,a){return X="useImperativeHandle",B(),Ge(),Bp(e,t,a)},useInsertionEffect:function(e,t){X="useInsertionEffect",B(),Ge(),wr(4,Oa,e,t)},useLayoutEffect:function(e,t){return X="useLayoutEffect",B(),Ge(),fp(e,t)},useMemo:function(e,t){X="useMemo",B(),Ge();var a=v.H;v.H=No;try{return Hp(e,t)}finally{v.H=a}},useReducer:function(e,t,a){X="useReducer",B(),Ge();var l=v.H;v.H=No;try{return dp(e,t,a)}finally{v.H=l}},useRef:function(e){return X="useRef",B(),Ge(),hp(e)},useState:function(e){X="useState",B(),Ge();var t=v.H;v.H=No;try{return $p(e)}finally{v.H=t}},useDebugValue:function(){X="useDebugValue",B(),Ge()},useDeferredValue:function(e,t){return X="useDeferredValue",B(),Ge(),Pp(e,t)},useTransition:function(){return X="useTransition",B(),Ge(),Ep()},useSyncExternalStore:function(e,t,a){return X="useSyncExternalStore",B(),Ge(),cp(e,t,a)},useId:function(){return X="useId",B(),Ge(),mp()},useFormState:function(e,t){return X="useFormState",B(),Ge(),Ui(e,t)},useActionState:function(e,t){return X="useActionState",B(),Ge(),Ui(e,t)},useOptimistic:function(e){return X="useOptimistic",B(),Ge(),Dp(e)},useMemoCache:function(e){return B(),Gr(e)},useHostTransitionStatus:Or,useCacheRefresh:function(){return X="useCacheRefresh",Ge(),Cp()},useEffectEvent:function(e){return X="useEffectEvent",B(),Ge(),bp(e)}},oo={readContext:function(e){return L(),mt(e)},use:function(e){return B(),jn(e)},useCallback:function(e,t){return X="useCallback",B(),O(),Oc(e,t)},useContext:function(e){return X="useContext",B(),O(),mt(e)},useEffect:function(e,t){X="useEffect",B(),O(),_a(2048,Ca,e,t)},useImperativeHandle:function(e,t,a){return X="useImperativeHandle",B(),O(),wc(e,t,a)},useInsertionEffect:function(e,t){return X="useInsertionEffect",B(),O(),_a(4,Oa,e,t)},useLayoutEffect:function(e,t){return X="useLayoutEffect",B(),O(),_a(4,Pl,e,t)},useMemo:function(e,t){X="useMemo",B(),O();var a=v.H;v.H=oo;try{return Uc(e,t)}finally{v.H=a}},useReducer:function(e,t,a){X="useReducer",B(),O();var l=v.H;v.H=oo;try{return Oi(e,t,a)}finally{v.H=l}},useRef:function(){return X="useRef",B(),O(),dt().memoizedState},useState:function(){X="useState",B(),O();var e=v.H;v.H=oo;try{return Oi(_l)}finally{v.H=e}},useDebugValue:function(){X="useDebugValue",B(),O()},useDeferredValue:function(e,t){return X="useDeferredValue",B(),O(),oA(e,t)},useTransition:function(){return X="useTransition",B(),O(),cA()},useSyncExternalStore:function(e,t,a){return X="useSyncExternalStore",B(),O(),qc(e,t,a)},useId:function(){return X="useId",B(),O(),dt().memoizedState},useFormState:function(e){return X="useFormState",B(),O(),Nc(e)},useActionState:function(e){return X="useActionState",B(),O(),Nc(e)},useOptimistic:function(e,t){return X="useOptimistic",B(),O(),jB(e,t)},useMemoCache:function(e){return B(),Gr(e)},useHostTransitionStatus:Or,useCacheRefresh:function(){return X="useCacheRefresh",O(),dt().memoizedState},useEffectEvent:function(e){return X="useEffectEvent",B(),O(),Gc(e)}},ku={readContext:function(e){return L(),mt(e)},use:function(e){return B(),jn(e)},useCallback:function(e,t){return X="useCallback",B(),O(),Oc(e,t)},useContext:function(e){return X="useContext",B(),O(),mt(e)},useEffect:function(e,t){X="useEffect",B(),O(),_a(2048,Ca,e,t)},useImperativeHandle:function(e,t,a){return X="useImperativeHandle",B(),O(),wc(e,t,a)},useInsertionEffect:function(e,t){return X="useInsertionEffect",B(),O(),_a(4,Oa,e,t)},useLayoutEffect:function(e,t){return X="useLayoutEffect",B(),O(),_a(4,Pl,e,t)},useMemo:function(e,t){X="useMemo",B(),O();var a=v.H;v.H=oo;try{return Uc(e,t)}finally{v.H=a}},useReducer:function(e,t,a){X="useReducer",B(),O();var l=v.H;v.H=oo;try{return Cd(e,t,a)}finally{v.H=l}},useRef:function(){return X="useRef",B(),O(),dt().memoizedState},useState:function(){X="useState",B(),O();var e=v.H;v.H=oo;try{return Cd(_l)}finally{v.H=e}},useDebugValue:function(){X="useDebugValue",B(),O()},useDeferredValue:function(e,t){return X="useDeferredValue",B(),O(),nA(e,t)},useTransition:function(){return X="useTransition",B(),O(),uA()},useSyncExternalStore:function(e,t,a){return X="useSyncExternalStore",B(),O(),qc(e,t,a)},useId:function(){return X="useId",B(),O(),dt().memoizedState},useFormState:function(e){return X="useFormState",B(),O(),vc(e)},useActionState:function(e){return X="useActionState",B(),O(),vc(e)},useOptimistic:function(e,t){return X="useOptimistic",B(),O(),VB(e,t)},useMemoCache:function(e){return B(),Gr(e)},useHostTransitionStatus:Or,useCacheRefresh:function(){return X="useCacheRefresh",O(),dt().memoizedState},useEffectEvent:function(e){return X="useEffectEvent",B(),O(),Gc(e)}};var mL={},CL=new Set,FL=new Set,TL=new Set,RL=new Set,yL=new Set,SL=new Set,xL=new Set,QL=new Set,JL=new Set,gL=new Set;Object.freeze(mL);var Uh={enqueueSetState:function(e,t,a){e=e._reactInternals;var l=bl(e),n=On(l);n.payload=t,a!==void 0&&a!==null&&(Tp(a),n.callback=a),t=Un(e,n,l),t!==null&&(Bo(l,"this.setState()",e),Mt(t,e,l),Pd(t,e,l))},enqueueReplaceState:function(e,t,a){e=e._reactInternals;var l=bl(e),n=On(l);n.tag=fL,n.payload=t,a!==void 0&&a!==null&&(Tp(a),n.callback=a),t=Un(e,n,l),t!==null&&(Bo(l,"this.replaceState()",e),Mt(t,e,l),Pd(t,e,l))},enqueueForceUpdate:function(e,t){e=e._reactInternals;var a=bl(e),l=On(a);l.tag=BL,t!==void 0&&t!==null&&(Tp(t),l.callback=t),t=Un(e,l,a),t!==null&&(Bo(a,"this.forceUpdate()",e),Mt(t,e,a),Pd(t,e,a))}},x0=null,zh=null,Kh=Error("This is not a real error. It's an implementation detail of React's selective hydration feature. If this leaks into userspace, it's a bug in React. Please file an issue."),Ot=!1,ML={},XL={},qL={},NL={},Q0=!1,vL={},jh={},YL={},_h={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null},GL=!1,wL=null;wL=new Set;var Wu=!1,Ll=null,vo=null,Wa=0,e$=new Map,OL={},Es=0,Vh=1,t$=2,ua=!1,st=!1,Yo=!1,Zh=!1,UL=typeof WeakSet==="function"?WeakSet:Set,$a=null,J0=null,g0=null,Go=!1,ms=!1,a$=!1,kh=!1,Zt=null,el=!1,no=null,aa=!1,ii=8192,hR={getCacheForType:function(e){var t=mt(_t),a=t.data.get(e);return a===void 0&&(a=e(),t.data.set(e,a)),a},cacheSignal:function(){return mt(_t).controller.signal},getOwner:function(){return Al}};if(typeof Symbol==="function"&&Symbol.for){var Cs=Symbol.for;Cs("selector.component"),Cs("selector.has_pseudo_class"),Cs("selector.role"),Cs("selector.test_id"),Cs("selector.text")}var bR=[],fR=typeof WeakMap==="function"?WeakMap:Map,Da=0,la=2,Il=4,In=0,Fs=1,di=2,l$=3,hr=4,Ts=6,zL=5,ke=Da,Bt=null,qe=null,ye=0,tl=0,o$=1,si=2,Rs=3,KL=4,Wh=5,ys=6,n$=7,eb=8,ci=9,ct=tl,El=null,En=!1,M0=!1,tb=!1,wo=0,Rt=In,br=0,fr=0,r$=0,al=0,ui=0,Ss=null,Ua=null,i$=!1,d$=0,jL=0,_L=300,s$=1/0,VL=500,xs=null,qt=null,Br=null,c$=0,Qs=1,ab=2,ZL=3,Oo=0,kL=1,WL=2,lb=3,ob=4,u$=5,yt=0,ro=null,$i=null,ll=0,nb=0,$$=-0,rb=null,eI=null,X0=null,q0=null,N0=null,D$=null,ml=c$,ib=null,BR=50,Js=0,p$=null,db=!1,h$=!1,AR=50,Di=0,gs=null,v0=!1,tI=!1,b$=null,aI=!1,lI=new Set,HR={},Y0=null,G0=null,sb=!1,cb=!1,f$=!1,ub=!1,Ar=0,$b={};(function(){for(var e=0;e<Bh.length;e++){var t=Bh[e],a=t.toLowerCase();t=t[0].toUpperCase()+t.slice(1),Kl(a,"on"+t)}Kl(gP,"onAnimationEnd"),Kl(MP,"onAnimationIteration"),Kl(XP,"onAnimationStart"),Kl("dblclick","onDoubleClick"),Kl("focusin","onFocus"),Kl("focusout","onBlur"),Kl(_T,"onTransitionRun"),Kl(VT,"onTransitionStart"),Kl(ZT,"onTransitionCancel"),Kl(qP,"onTransitionEnd")})(),Mi("onMouseEnter",["mouseout","mouseover"]),Mi("onMouseLeave",["mouseout","mouseover"]),Mi("onPointerEnter",["pointerout","pointerover"]),Mi("onPointerLeave",["pointerout","pointerover"]),xr("onChange","change click focusin focusout input keydown keyup selectionchange".split(" ")),xr("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")),xr("onBeforeInput",["compositionend","keypress","textInput","paste"]),xr("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" ")),xr("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" ")),xr("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var Ms="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),Db=new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(Ms)),B$="_reactListening"+Math.random().toString(36).slice(2),oI=!1,nI=!1,A$=!1,rI=!1,H$=!1,P$=!1,iI=!1,L$={},PR=/\r\n?/g,LR=/\u0000|\uFFFD/g,pi="http://www.w3.org/1999/xlink",pb="http://www.w3.org/XML/1998/namespace",IR={},ER="javascript:throw new Error('React form unexpectedly submitted.')",mR="suppressHydrationWarning",hi="&",I$="/&",Xs="$",qs="/$",Hr="$?",bi="$~",w0="$!",CR="html",FR="body",TR="head",hb="F!",dI="F",sI="loading",cI="style",mn=0,O0=1,E$=2,bb=null,fb=null,uI=!1,$I={dialog:!0,webview:!0},Bb=null,Ns=void 0,Ab=typeof setTimeout==="function"?setTimeout:void 0,RR=typeof clearTimeout==="function"?clearTimeout:void 0,fi=-1,DI=typeof Promise==="function"?Promise:void 0,pI=typeof requestAnimationFrame==="function"?requestAnimationFrame:Ab,yR=typeof queueMicrotask==="function"?queueMicrotask:typeof DI<"u"?function(e){return DI.resolve(null).then(e).catch(O4)}:Ab,SR=500;jr.prototype.animate=function(e,t){return t=typeof t==="number"?{duration:t}:ge({},t),t.pseudoElement=this._selector,this._scope.animate(e,t)},jr.prototype.getAnimations=function(){for(var e=this._scope,t=this._selector,a=e.getAnimations({subtree:!0}),l=[],n=0;n<a.length;n++){var r=a[n].effect;r!==null&&r.target===e&&r.pseudoElement===t&&l.push(a[n])}return l},jr.prototype.getComputedStyle=function(){return getComputedStyle(this._scope,this._selector)},fl.prototype.addEventListener=function(e,t,a){var l=null,n=null;if(a!=null&&typeof a!=="boolean"&&(l=a.signal||null,l!==null&&l.aborted))return;this._eventListeners===null&&(this._eventListeners=[]);var r=this._eventListeners;if($2(r,e,t,a)===-1){var d=this,s=t;a!=null&&typeof a!=="boolean"&&a.once===!0&&(s=function(p){d.removeEventListener(e,t,a),typeof t==="function"?t.call(this,p):t.handleEvent(p)}),l!==null&&(n=d.removeEventListener.bind(d,e,t,a),l.addEventListener("abort",n,{once:!0}),n=l.removeEventListener.bind(l,"abort",n)),l=a0(a),r.push({type:e,listener:t,optionsOrUseCapture:a,attachedListener:s,cleanup:n}),le(this._fragmentFiber,sF,e,s,l)}this._eventListeners=r},fl.prototype.removeEventListener=function(e,t,a){var l=this._eventListeners;if(l!==null&&(t=$2(l,e,t,a),t!==-1)){var n=l[t];a=n.attachedListener;var r=n.cleanup;n=a0(n.optionsOrUseCapture),le(this._fragmentFiber,cF,e,a,n),l.splice(t,1),r!==null&&r()}},fl.prototype.dispatchEvent=function(e){var t=ne(this._fragmentFiber);if(t===null)return!0;t=He(t);var a=this._eventListeners;if(a!==null&&0<a.length||!e.bubbles){var l=t.nodeType===9?t.createComment(""):document.createTextNode("");if(a)for(var n=0;n<a.length;n++){var r=a[n];l.addEventListener(r.type,r.attachedListener,a0(r.optionsOrUseCapture))}if(t.appendChild(l),e=l.dispatchEvent(e),a)for(n=0;n<a.length;n++)r=a[n],l.removeEventListener(r.type,r.attachedListener,a0(r.optionsOrUseCapture));return t.removeChild(l),e}return t.dispatchEvent(e)},fl.prototype.focus=function(e){Z(this._fragmentFiber.child,!0,D2,e,void 0,void 0)},fl.prototype.focusLast=function(e){var t=[];Z(this._fragmentFiber.child,!0,T1,t,void 0,void 0);for(var a=t.length-1;0<=a&&!D2(t[a],e);a--);},fl.prototype.blur=function(){var e=ne(this._fragmentFiber);e!==null&&(e=He(e),e=qd(e).activeElement,e!==null&&le(this._fragmentFiber,uF,e))},fl.prototype.observeUsing=function(e){var t=!1,a=!1;le(this._fragmentFiber,function(l){if(l.tag===6)t=!0;else return a=!0;return!1}),t&&!a&&console.error("observeUsing() was called on a FragmentInstance with only text children. Observers do not work on text nodes."),this._observers===null&&(this._observers=new Set),this._observers.add(e),le(this._fragmentFiber,$F,e)},fl.prototype.unobserveUsing=function(e){var t=this._observers;if(t!==null&&t.has(e)){t.delete(e),le(this._fragmentFiber,DF,e);for(var a=t=0;a<io.length;a++){var l=io[a];l.fragmentInstance===this&&l.observer===e?e.unobserve(l.instance):io[t++]=l}io.length=t}else console.error("You are calling unobserveUsing() with an observer that is not being observed with this fragment instance. First attach the observer with observeUsing()")};var io=[],Hb=!1;fl.prototype.getClientRects=function(){var e=[];return le(this._fragmentFiber,hF,e),e},fl.prototype.getRootNode=function(e){var t=ne(this._fragmentFiber);return t===null?this:He(t).getRootNode(e)},fl.prototype.compareDocumentPosition=function(e){var t=ne(this._fragmentFiber);if(t===null)return Node.DOCUMENT_POSITION_DISCONNECTED;var a=[];le(this._fragmentFiber,T1,a);var l=He(t);if(a.length===0){if(t=l,W(this._fragmentFiber)){e:{for(a=this._fragmentFiber.return;a!==null;){if(a.tag===4){a=a.stateNode.containerInfo;break e}if(a.tag===3||a.tag===5||a.tag===27)break;a=a.return}a=null}a!=null&&(t=a)}a=this._fragmentFiber;var n=l=t.compareDocumentPosition(e);return t===e?n=Node.DOCUMENT_POSITION_CONTAINS:l&Node.DOCUMENT_POSITION_CONTAINED_BY&&(a=We(a)[1],a===null?n=Node.DOCUMENT_POSITION_PRECEDING:(e=He(a).compareDocumentPosition(e),n=e===0||e&Node.DOCUMENT_POSITION_FOLLOWING?Node.DOCUMENT_POSITION_FOLLOWING:Node.DOCUMENT_POSITION_PRECEDING)),n|=Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC}t=He(a[0]),n=He(a[a.length-1]);var r=W(this._fragmentFiber)?t.parentElement:l;if(r==null)return Node.DOCUMENT_POSITION_DISCONNECTED;l=r.compareDocumentPosition(t)&Node.DOCUMENT_POSITION_CONTAINED_BY,r=r.compareDocumentPosition(n)&Node.DOCUMENT_POSITION_CONTAINED_BY;var d=t.compareDocumentPosition(e),s=n.compareDocumentPosition(e),p=d&Node.DOCUMENT_POSITION_CONTAINED_BY||s&Node.DOCUMENT_POSITION_CONTAINED_BY;return s=l&&r&&d&Node.DOCUMENT_POSITION_FOLLOWING&&s&Node.DOCUMENT_POSITION_PRECEDING,t=l&&t===e||r&&n===e||p||s?Node.DOCUMENT_POSITION_CONTAINED_BY:!l&&t===e||!r&&n===e?Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC:d,t&Node.DOCUMENT_POSITION_DISCONNECTED||t&Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC||bF(t,this._fragmentFiber,a[0],a[a.length-1],e)?t:Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC},fl.prototype.scrollIntoView=function(e){if(typeof e==="object")throw Error("FragmentInstance.scrollIntoView() does not support scrollIntoViewOptions. Use the alignToTop boolean instead.");var t=[];le(this._fragmentFiber,T1,t);var a=e!==!1;if(t.length===0){var l=We(this._fragmentFiber);if(l=a?l[1]||l[0]||ne(this._fragmentFiber):l[0]||l[1],l===null)return;if(l.tag===6){e=He(l),p2(e,a);return}if(l=He(l),l.nodeType!==9){if(l.nodeType===11){a="host"in l?l.host:null,a!==null?a.scrollIntoView(e):console.warn("You are attempting to scroll a FragmentInstance that is only mounted inside a detached DocumentFragment. No scroll was performed.");return}l.scrollIntoView(e)}}for(l=a?t.length-1:0;l!==(a?-1:t.length);){var n=t[l];n.tag===6?(n=He(n),p2(n,a)):He(n).scrollIntoView(e),l+=a?-1:1}};var Pb=null,Bi=0,vs=1,hI=2,bI=3,Gl=4,wl=new Map,fI=new Set,Cn=it.d;it.d={f:function(){var e=Cn.f(),t=Wi();return e||t},r:function(e){var t=po(e);t!==null&&t.tag===5&&t.type==="form"?sA(t):Cn.r(e)},D:function(e){Cn.D(e),I2("dns-prefetch",e,null)},C:function(e,t){Cn.C(e,t),I2("preconnect",e,t)},L:function(e,t,a){Cn.L(e,t,a);var l=U0;if(l&&e&&t){var n='link[rel="preload"][as="'+Rl(t)+'"]';t==="image"?a&&a.imageSrcSet?(n+='[imagesrcset="'+Rl(a.imageSrcSet)+'"]',typeof a.imageSizes==="string"&&(n+='[imagesizes="'+Rl(a.imageSizes)+'"]')):n+='[href="'+Rl(e)+'"]':n+='[href="'+Rl(e)+'"]';var r=n;switch(t){case"style":r=l0(e);break;case"script":r=o0(e)}if(!(wl.has(r)||(e=ge({rel:"preload",href:t==="image"&&a&&a.imageSrcSet?void 0:e,as:t},a),wl.set(r,e),l.querySelector(n)!==null||t==="style"&&l.querySelector(Gd(r))||t==="script"&&l.querySelector(wd(r))))){var d=l.createElement("link");ha(d,"link",e),t==="style"&&(d[Cu]=!0,d.onload=d.onerror=function(){Af(d)}),ia(d),l.head.appendChild(d)}}},m:function(e,t){Cn.m(e,t);var a=U0;if(a&&e){var l=t&&typeof t.as==="string"?t.as:"script",n='link[rel="modulepreload"][as="'+Rl(l)+'"][href="'+Rl(e)+'"]',r=n;switch(l){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":r=o0(e)}if(!wl.has(r)&&(e=ge({rel:"modulepreload",href:e},t),wl.set(r,e),a.querySelector(n)===null)){switch(l){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":if(a.querySelector(wd(r)))return}l=a.createElement("link"),ha(l,"link",e),ia(l),a.head.appendChild(l)}}},X:function(e,t){Cn.X(e,t);var a=U0;if(a&&e){var l=gi(a).hoistableScripts,n=o0(e),r=l.get(n);r||(r=a.querySelector(wd(n)),r||(e=ge({src:e,async:!0},t),(t=wl.get(n))&&g1(e,t),r=a.createElement("script"),ia(r),ha(r,"link",e),a.head.appendChild(r)),r={type:"script",instance:r,count:1,state:null},l.set(n,r))}},S:function(e,t,a){Cn.S(e,t,a);var l=U0;if(l&&e){var n=gi(l).hoistableStyles,r=l0(e);t=t||"default";var d=n.get(r);if(!d){var s={loading:Bi,preload:null};if(d=l.querySelector(Gd(r)))s.loading=vs|Gl;else{e=ge({rel:"stylesheet",href:e,"data-precedence":t},a),(a=wl.get(r))&&J1(e,a);var p=d=l.createElement("link");ia(p),ha(p,"link",e),p._p=new Promise(function(b,P){p.onload=b,p.onerror=P}),p.addEventListener("load",function(){s.loading|=vs}),p.addEventListener("error",function(){s.loading|=hI}),s.loading|=Gl,Du(d,t,l)}d={type:"stylesheet",instance:d,count:1,state:s},n.set(r,d)}}},M:function(e,t){Cn.M(e,t);var a=U0;if(a&&e){var l=gi(a).hoistableScripts,n=o0(e),r=l.get(n);r||(r=a.querySelector(wd(n)),r||(e=ge({src:e,async:!0,type:"module"},t),(t=wl.get(n))&&g1(e,t),r=a.createElement("script"),ia(r),ha(r,"link",e),a.head.appendChild(r)),r={type:"script",instance:r,count:1,state:null},l.set(n,r))}}};var U0=typeof document>"u"?null:document,m$=null,xR=60000,QR=800,JR=500,C$=0,Lb=null,F$=null,Ai=UF,z0={$$typeof:kl,Provider:null,Consumer:null,_currentValue:Ai,_currentValue2:Ai,_threadCount:0},BI="%c%s%c",AI="background: #e6e6e6;background: light-dark(rgba(0,0,0,0.1), rgba(255,255,255,0.25));color: #000000;color: light-dark(#000000, #ffffff);border-radius: 2px",HI="",T$=" ",gR=Function.prototype.bind,PI=!1,LI=null,II=null,EI=null,mI=null,CI=null,FI=null,TI=null,RI=null,yI=null,SI=null;LI=function(e,t,a,l){t=o(e,t),t!==null&&(a=i(t.memoizedState,a,0,l),t.memoizedState=a,t.baseState=a,e.memoizedProps=ge({},e.memoizedProps),a=La(e,2),a!==null&&Mt(a,e,2))},II=function(e,t,a){t=o(e,t),t!==null&&(a=D(t.memoizedState,a,0),t.memoizedState=a,t.baseState=a,e.memoizedProps=ge({},e.memoizedProps),a=La(e,2),a!==null&&Mt(a,e,2))},EI=function(e,t,a,l){t=o(e,t),t!==null&&(a=c(t.memoizedState,a,l),t.memoizedState=a,t.baseState=a,e.memoizedProps=ge({},e.memoizedProps),a=La(e,2),a!==null&&Mt(a,e,2))},mI=function(e,t,a){e.pendingProps=i(e.memoizedProps,t,0,a),e.alternate&&(e.alternate.pendingProps=e.pendingProps),t=La(e,2),t!==null&&Mt(t,e,2)},CI=function(e,t){e.pendingProps=D(e.memoizedProps,t,0),e.alternate&&(e.alternate.pendingProps=e.pendingProps),t=La(e,2),t!==null&&Mt(t,e,2)},FI=function(e,t,a){e.pendingProps=c(e.memoizedProps,t,a),e.alternate&&(e.alternate.pendingProps=e.pendingProps),t=La(e,2),t!==null&&Mt(t,e,2)},TI=function(e){var t=La(e,2);t!==null&&Mt(t,e,2)},RI=function(e){var t=gt(),a=La(e,t);a!==null&&Mt(a,e,t)},yI=function(e){A=e},SI=function(e){h=e};var K0=!0,R$=null,Ib=!1,Pr=null,Lr=null,Ir=null,Ys=new Map,Gs=new Map,Er=[],MR="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" "),y$=null;if(fu.prototype.render=G1.prototype.render=function(e){var t=this._internalRoot;if(t===null)throw Error("Cannot update an unmounted root.");var a=arguments;typeof a[1]==="function"?console.error("does not support the second callback argument. To execute a side effect after rendering, declare it in a component body with useEffect()."):g(a[1])?console.error("You passed a container to the second argument of root.render(...). You don't need to pass it again since you already passed it to create the root."):typeof a[1]<"u"&&console.error("You passed a second argument to root.render(...) but it only accepts one argument."),a=e;var l=t.current,n=bl(l);X1(l,n,a,t,null,null)},fu.prototype.unmount=G1.prototype.unmount=function(){var e=arguments;if(typeof e[0]==="function"&&console.error("does not support a callback argument. To execute a side effect after rendering, declare it in a component body with useEffect()."),e=this._internalRoot,e!==null){this._internalRoot=null;var t=e.containerInfo;(ke&(la|Il))!==Da&&console.error("Attempted to synchronously unmount a root while React was already rendering. React cannot finish unmounting the root until the current render has completed, which may lead to a race condition."),X1(e.current,2,null,e,null,null),Wi(),t[tr]=null}},fu.prototype.unstable_scheduleHydration=function(e){if(e){var t=Do();e={blockedOn:null,target:e,priority:t};for(var a=0;a<Er.length&&t!==0&&t<Er[a].priority;a++);Er.splice(a,0,e),a===0&&v2(e)}},function(){var e=_0.version;if(e!=="19.3.1")throw Error(`Incompatible React versions: The "react" and "react-dom" packages must have the exact same version. Instead got:
  - react:      `+(e+`
  - react-dom:  19.3.1
Learn more: https://react.dev/warnings/version-mismatch`))}(),typeof Map==="function"&&Map.prototype!=null&&typeof Map.prototype.forEach==="function"&&typeof Set==="function"&&Set.prototype!=null&&typeof Set.prototype.clear==="function"&&typeof Set.prototype.forEach==="function"||console.error("React depends on Map and Set built-in types. Make sure that you load a polyfill in older browsers. https://react.dev/link/react-polyfills"),it.findDOMNode=function(e){var t=e._reactInternals;if(t===void 0){if(typeof e.render==="function")throw Error("Unable to find node on an unmounted component.");throw e=Object.keys(e).join(","),Error("Argument appears to not be a ReactComponent. Keys: "+e)}return e=ie(t),e=e!==null?re(e):null,e=e===null?null:e.stateNode,e},!function(){var e={bundleType:1,version:"19.3.1",rendererPackageName:"react-dom",currentDispatcherRef:v,reconcilerVersion:"19.3.1"};return e.overrideHookState=LI,e.overrideHookStateDeletePath=II,e.overrideHookStateRenamePath=EI,e.overrideProps=mI,e.overridePropsDeletePath=CI,e.overridePropsRenamePath=FI,e.scheduleUpdate=TI,e.scheduleRetry=RI,e.setErrorHandler=yI,e.setSuspenseHandler=SI,e.scheduleRefresh=N,e.scheduleRoot=H,e.setRefreshHandler=M,e.getCurrentFiber=gF,yr(e)}()&&go&&window.top===window.self&&(-1<navigator.userAgent.indexOf("Chrome")&&navigator.userAgent.indexOf("Edge")===-1||-1<navigator.userAgent.indexOf("Firefox"))){var xI=window.location.protocol;/^(https?|file):$/.test(xI)&&console.info("%cDownload the React DevTools for a better development experience: https://react.dev/link/react-devtools"+(xI==="file:"?`
You might need to use a local HTTP server (instead of file://): https://react.dev/link/react-devtools-faq`:""),"font-weight:bold")}KR.createRoot=function(e,t){if(!g(e))throw Error("Target container is not a DOM element.");O2(e);var a=!1,l="",n=fA,r=BA,d=AA;return t!==null&&t!==void 0&&(t.hydrate?console.warn("hydrate through createRoot is deprecated. Use ReactDOMClient.hydrateRoot(container, <App />) instead."):typeof t==="object"&&t!==null&&t.$$typeof===yo&&console.error(`You passed a JSX element to createRoot. You probably meant to call root.render instead. Example usage:

  let root = createRoot(domContainer);
  root.render(<App />);`),t.unstable_strictMode===!0&&(a=!0),t.identifierPrefix!==void 0&&(l=t.identifierPrefix),t.onUncaughtError!==void 0&&(n=t.onUncaughtError),t.onCaughtError!==void 0&&(r=t.onCaughtError),t.onRecoverableError!==void 0&&(d=t.onRecoverableError)),t=Q2(e,1,!1,null,null,a,l,null,n,r,d,w2),e[tr]=t.current,A1(e),new G1(t)},KR.hydrateRoot=function(e,t,a){if(!g(e))throw Error("Target container is not a DOM element.");O2(e),t===void 0&&console.error("Must provide initial children as second argument to hydrateRoot. Example usage: hydrateRoot(domContainer, <App />)");var l=!1,n="",r=fA,d=BA,s=AA,p=null;return a!==null&&a!==void 0&&(a.unstable_strictMode===!0&&(l=!0),a.identifierPrefix!==void 0&&(n=a.identifierPrefix),a.onUncaughtError!==void 0&&(r=a.onUncaughtError),a.onCaughtError!==void 0&&(d=a.onCaughtError),a.onRecoverableError!==void 0&&(s=a.onRecoverableError),a.formState!==void 0&&(p=a.formState)),t=Q2(e,1,!0,t,a!=null?a:null,l,n,p,r,d,s,w2),t.context=J2(null),a=t.current,l=bl(a),l=De(l),n=On(l),n.callback=null,Un(a,n,l),Bo(l,"hydrateRoot()",null),a=l,t.current.lanes=a,Q(t,a),To(t),e[tr]=t.current,A1(e),new fu(t)},KR.version="19.3.1",typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop==="function"&&__REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(Error())})()});var NI=Hi(function(jR,Q$){Q$.exports=Te(qI())});var Ft=Hi(function(ix){var Si=Te(kt());(function(){function o(J){if(J==null)return null;if(typeof J==="function")return J.$$typeof===We?null:J.displayName||J.name||null;if(typeof J==="string")return J;switch(J){case M:return"Fragment";case Y:return"Profiler";case g:return"StrictMode";case ie:return"Suspense";case re:return"SuspenseList";case ne:return"Activity";case W:return"ViewTransition"}if(typeof J==="object")switch(typeof J.tag==="number"&&console.error("Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue."),J.$$typeof){case N:return"Portal";case w:return J.displayName||"Context";case ee:return(J._context.displayName||"Context")+".Consumer";case V:var de=J.render;return J=J.displayName,J||(J=de.displayName||de.name||"",J=J!==""?"ForwardRef("+J+")":"ForwardRef"),J;case le:return de=J.displayName||null,de!==null?de:o(J.type)||"Memo";case Z:de=J._payload,J=J._init;try{return o(J(de))}catch(se){}}return null}function i(J){return""+J}function c(J){try{i(J);var de=!1}catch(ot){de=!0}if(de){de=console;var se=de.error,ce=typeof Symbol==="function"&&Symbol.toStringTag&&J[Symbol.toStringTag]||J.constructor.name||"Object";return se.call(de,"The provided key is an unsupported type %s. This value must be coerced to a string before using it here.",ce),i(J)}}function u(J){if(J===M)return"<>";if(typeof J==="object"&&J!==null&&J.$$typeof===Z)return"<...>";try{var de=o(J);return de?"<"+de+">":"<...>"}catch(se){return"<...>"}}function D(){var J=Ye.A;return J===null?null:J.getOwner()}function h(){return Error("react-stack-top-frame")}function A(J){if(He.call(J,"key")){var de=Object.getOwnPropertyDescriptor(J,"key").get;if(de&&de.isReactWarning)return!1}return J.key!==void 0}function B(J,de){function se(){be||(be=!0,console.error("%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://react.dev/link/special-props)",de))}se.isReactWarning=!0,Object.defineProperty(J,"key",{get:se,configurable:!0})}function L(){var J=o(this.type);return fe[J]||(fe[J]=!0,console.error("Accessing element.ref was removed in React 19. ref is now a regular prop. It will be removed from the JSX Element type in a future release.")),J=this.props.ref,J!==void 0?J:null}function y(J,de,se,ce,ot,Ze){var Ue=se.ref;return J={$$typeof:H,type:J,key:de,props:se,_owner:ce},(Ue!==void 0?Ue:null)!==null?Object.defineProperty(J,"ref",{enumerable:!1,get:L}):Object.defineProperty(J,"ref",{enumerable:!1,value:null}),J._store={},Object.defineProperty(J._store,"validated",{configurable:!1,enumerable:!1,writable:!0,value:0}),Object.defineProperty(J,"_debugInfo",{configurable:!1,enumerable:!1,writable:!0,value:null}),Object.defineProperty(J,"_debugStack",{configurable:!1,enumerable:!1,writable:!0,value:ot}),Object.defineProperty(J,"_debugTask",{configurable:!1,enumerable:!1,writable:!0,value:Ze}),Object.freeze&&(Object.freeze(J.props),Object.freeze(J)),J}function S(J,de,se,ce,ot,Ze){var Ue=de.children;if(Ue!==void 0)if(ce)if(je(Ue)){for(ce=0;ce<Ue.length;ce++)R(Ue[ce]);Object.freeze&&Object.freeze(Ue)}else console.error("React.jsx: Static children should always be an array. You are likely explicitly calling React.jsxs or React.jsxDEV. Use the Babel transform instead.");else R(Ue);if(He.call(de,"key")){Ue=o(J);var At=Object.keys(de).filter(function(Qt){return Qt!=="key"});ce=0<At.length?"{key: someKey, "+At.join(": ..., ")+": ...}":"{key: someKey}",ut[Ue+ce]||(At=0<At.length?"{"+At.join(": ..., ")+": ...}":"{}",console.error(`A props object containing a "key" prop is being spread into JSX:
  let props = %s;
  <%s {...props} />
React keys must be passed directly to JSX without using spread:
  let props = %s;
  <%s key={someKey} {...props} />`,ce,Ue,At,Ue),ut[Ue+ce]=!0)}if(Ue=null,se!==void 0&&(c(se),Ue=""+se),A(de)&&(c(de.key),Ue=""+de.key),"key"in de){se={};for(var Lt in de)Lt!=="key"&&(se[Lt]=de[Lt])}else se=de;return Ue&&B(se,typeof J==="function"?J.displayName||J.name||"Unknown":J),y(J,Ue,se,D(),ot,Ze)}function R(J){I(J)?J._store&&(J._store.validated=1):typeof J==="object"&&J!==null&&J.$$typeof===Z&&(J._payload.status==="fulfilled"?I(J._payload.value)&&J._payload.value._store&&(J._payload.value._store.validated=1):J._store&&(J._store.validated=1))}function I(J){return typeof J==="object"&&J!==null&&J.$$typeof===H}var H=Symbol.for("react.transitional.element"),N=Symbol.for("react.portal"),M=Symbol.for("react.fragment"),g=Symbol.for("react.strict_mode"),Y=Symbol.for("react.profiler"),ee=Symbol.for("react.consumer"),w=Symbol.for("react.context"),V=Symbol.for("react.forward_ref"),ie=Symbol.for("react.suspense"),re=Symbol.for("react.suspense_list"),le=Symbol.for("react.memo"),Z=Symbol.for("react.lazy"),ne=Symbol.for("react.activity"),W=Symbol.for("react.view_transition"),We=Symbol.for("react.client.reference"),Ye=Si.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,He=Object.prototype.hasOwnProperty,je=Array.isArray,z=console.createTask?console.createTask:function(){return null};Si={react_stack_bottom_frame:function(J){return J()}};var be,fe={},Ce=Si.react_stack_bottom_frame.bind(Si,h)(),$e=z(u(h)),ut={};ix.Fragment=M,ix.jsx=function(J,de,se){var ce=1e4>Ye.recentlyCreatedOwnerStacks++;if(ce){var ot=Error.stackTraceLimit;Error.stackTraceLimit=10;var Ze=Error("react-stack-top-frame");Error.stackTraceLimit=ot}else Ze=Ce;return S(J,de,se,!1,Ze,ce?z(u(J)):$e)},ix.jsxs=function(J,de,se){var ce=1e4>Ye.recentlyCreatedOwnerStacks++;if(ce){var ot=Error.stackTraceLimit;Error.stackTraceLimit=10;var Ze=Error("react-stack-top-frame");Error.stackTraceLimit=ot}else Ze=Ce;return S(J,de,se,!0,Ze,ce?z(u(J)):$e)}})()});var mC=Te(NI(),1);var ue=Te(kt(),1);var Fa={alpine:{name:"Alpine lake",caption:"Glacial lake under eroded peaks",shape:{baseCells:6,octaves:9,ridge:0.8,warp:0.35,sharpness:1.25,terrace:0,basinDepth:1,basinFloor:0,basinRadius:[2.3,5.5],ringHeight:1,ringRadius:[4,13],erosion:0.035,reliefKm:2.2},waterFraction:0.1,snowFraction:0.5,treeFraction:0.33,forest:0.9,flowers:0.4,lushness:1,fluvial:0.0016,rock:[1,0.96,0.9],waterAbsorb:[300,45,38],waterScatter:[0.01,0.075,0.08],camera:{distance:6.5,altitude:0.45,pitch:-11,fov:60},previewCoords:{lat:46.58,lon:7.96}},dolomites:{name:"Dolomites",caption:"Pale towers above flowering meadows",shape:{baseCells:8,octaves:8,ridge:0.95,warp:0.5,sharpness:1.7,terrace:0.55,basinDepth:0.9,basinFloor:0.06,basinRadius:[3,4.5],ringHeight:1.3,ringRadius:[3.5,10],erosion:0.025,reliefKm:1.9},waterFraction:0.13,snowFraction:0.72,treeFraction:0.28,forest:1.1,flowers:1,lushness:1.2,fluvial:0.001,rock:[1.4,1.24,1],waterAbsorb:[320,60,40],waterScatter:[0.01,0.06,0.05],camera:{distance:4.5,altitude:0.16,pitch:4,fov:56},previewCoords:{lat:46.54,lon:12.14}},highlands:{name:"Highlands",caption:"Rolling moorland and a dark loch",shape:{baseCells:6,octaves:8,ridge:0.55,warp:0.55,sharpness:1.2,terrace:0,basinDepth:1,basinFloor:0,basinRadius:[1.3,6.5],ringHeight:0.9,ringRadius:[1.6,7],erosion:0.04,reliefKm:1.05},waterFraction:0.07,snowFraction:2,treeFraction:0.3,forest:0.25,flowers:0.3,lushness:0.9,fluvial:0.0024,rock:[0.78,0.76,0.72],waterAbsorb:[380,140,90],waterScatter:[0.02,0.085,0.07],camera:{distance:4.2,altitude:0.04,pitch:0,fov:52},previewCoords:{lat:56.68,lon:-5}},fjord:{name:"Fjord",caption:"Sheer walls over a deep sea inlet",shape:{baseCells:6,octaves:9,ridge:0.85,warp:0.3,sharpness:1.15,terrace:0,basinDepth:1,basinFloor:-0.25,basinRadius:[1.6,14],ringHeight:0.7,ringRadius:[2.2,9],erosion:0.06,reliefKm:1.5},waterFraction:0.2,snowFraction:0.68,treeFraction:0.42,forest:1,flowers:0.1,lushness:1.1,fluvial:0.0016,rock:[0.85,0.86,0.88],waterAbsorb:[420,90,55],waterScatter:[0.004,0.03,0.04],camera:{distance:10,altitude:0.05,pitch:2,fov:52},previewCoords:{lat:62.1,lon:7.09}},meadows:{name:"Meadows",caption:"Flower fields, woods and distant ranges",shape:{baseCells:4,octaves:8,ridge:0.35,warp:0.7,sharpness:1.3,terrace:0,basinDepth:1,basinFloor:0,basinRadius:[2,3.2],ringHeight:3.5,ringRadius:[4,12],erosion:0.03,reliefKm:0.65},waterFraction:0.12,snowFraction:0.7,treeFraction:0.55,forest:0.9,flowers:1.4,lushness:1.6,fluvial:0.0012,rock:[1.05,1,0.9],waterAbsorb:[300,80,60],waterScatter:[0.01,0.05,0.04],camera:{distance:3,altitude:0.05,pitch:-2,fov:60},previewCoords:{lat:47.42,lon:12.84}},archipelago:{name:"Archipelago",caption:"Forested islands in a clear sea",shape:{baseCells:16,octaves:7,ridge:0.45,warp:0.5,sharpness:1.6,terrace:0,basinDepth:0.5,basinFloor:0,basinRadius:[1.2,1.8],ringHeight:0.3,ringRadius:[6,15],erosion:0.03,reliefKm:0.7},waterFraction:0.3,snowFraction:2,treeFraction:0.6,forest:0.9,flowers:0.2,lushness:1.2,fluvial:0.0014,rock:[0.95,0.9,0.84],waterAbsorb:[280,40,25],waterScatter:[0.006,0.05,0.06],camera:{distance:2.2,altitude:0.16,pitch:-5,fov:55},previewCoords:{lat:59.35,lon:18.85}}},xt={dawn:{name:"Pastel dawn",bearing:-60,elevation:6,zenith:[0.049,0.135,0.38],horizon:[1.35,0.77,0.62],below:[0.167,0.137,0.29],direct:[3.45,1.49,0.93],sky:[0.5,0.45,0.75],bounce:[0.21,0.147,0.24],mist:1.1,halo:0.67,clouds:0.3,fog:0.8,cirrus:0.55,stars:0,exposure:0.1,cloudType:{dewSpread:3,tower:0.1,layer:0.65,dark:0.2},grade:{shadows:[0.94,0.96,1.08],highlights:[1.06,1,0.94],punch:-0.02}},morning:{name:"Clear morning",bearing:105,elevation:24,zenith:[0.006,0.062,0.215],horizon:[0.52,0.89,1.32],below:[0.076,0.22,0.47],direct:[2.68,2.53,2.32],sky:[0.3,0.48,0.8],bounce:[0.13,0.16,0.2],mist:0.7,halo:0.32,clouds:0.42,fog:0.5,cirrus:0.3,stars:0,exposure:-0.1,cloudType:{dewSpread:8,tower:0.15,layer:0,dark:0.3},grade:{shadows:[0.96,0.99,1.05],highlights:[1.03,1.01,0.97],punch:0.04}},noon:{name:"High summer",bearing:165,elevation:55,zenith:[0.01,0.07,0.25],horizon:[0.6,0.95,1.35],below:[0.1,0.25,0.5],direct:[3,2.9,2.75],sky:[0.33,0.52,0.88],bounce:[0.15,0.17,0.2],mist:0.78,halo:0.25,clouds:0.5,fog:0,cirrus:0.2,stars:0,exposure:-0.3,cloudType:{dewSpread:12,tower:0.15,layer:0,dark:0.3},grade:{shadows:[0.95,0.98,1.05],highlights:[1.02,1,0.97],punch:-0.02}},golden:{name:"Golden hour",bearing:60,elevation:7,zenith:[0.009,0.061,0.185],horizon:[0.96,0.69,0.49],below:[0.047,0.121,0.248],direct:[4.84,2.27,0.89],sky:[0.3,0.46,0.8],bounce:[0.15,0.115,0.1],mist:1.04,halo:0.92,clouds:0.45,fog:0,cirrus:0.45,stars:0,exposure:0,cloudType:{dewSpread:9,tower:0.15,layer:0.55,dark:0.3},grade:{shadows:[0.9,0.96,1.1],highlights:[1.1,1,0.86],punch:0.06}},sunset:{name:"Afterglow",bearing:-25,elevation:2,zenith:[0.012,0.015,0.056],horizon:[1.17,0.228,0.071],below:[0.061,0.024,0.064],direct:[5.85,1.04,0.25],sky:[0.255,0.153,0.34],bounce:[0.112,0.039,0.056],mist:1.15,halo:1.14,clouds:0.4,fog:0,cirrus:0.6,stars:0,exposure:0.2,cloudType:{dewSpread:7,tower:0.2,layer:0.35,dark:0.4},grade:{shadows:[0.92,0.94,1.12],highlights:[1.1,0.98,0.88],punch:0.05}},bluehour:{name:"Blue hour",bearing:-20,elevation:-4,zenith:[0.01,0.025,0.09],horizon:[0.3,0.22,0.32],below:[0.04,0.05,0.11],direct:[0.6,0.3,0.25],sky:[0.16,0.2,0.4],bounce:[0.04,0.04,0.07],mist:0.9,halo:0.6,clouds:0.3,fog:0,cirrus:0.4,stars:0.25,exposure:0.7,cloudType:{dewSpread:5,tower:0.2,layer:0.5,dark:0.4},grade:{shadows:[0.94,0.98,1.1],highlights:[1.04,0.98,1],punch:0}},storm:{name:"Storm light",bearing:40,elevation:9,zenith:[0.01,0.025,0.041],horizon:[0.257,0.334,0.34],below:[0.022,0.051,0.077],direct:[1.71,1.64,1.29],sky:[0.11,0.19,0.26],bounce:[0.056,0.076,0.1],mist:1.32,halo:0.745,clouds:0.85,fog:0,cirrus:0.45,stars:0,exposure:0.35,cloudType:{dewSpread:2,tower:0.95,layer:0,dark:1},grade:{shadows:[0.96,1,1.04],highlights:[1,1,0.99],punch:0.08}},night:{name:"Moonlight",bearing:150,elevation:18,zenith:[0.002,0.004,0.016],horizon:[0.037,0.08,0.16],below:[0.003,0.009,0.034],direct:[0.292,0.51,0.84],sky:[0.047,0.093,0.2],bounce:[0.011,0.021,0.041],mist:0.78,halo:0.52,clouds:0.25,fog:0,cirrus:0.2,stars:1,exposure:1.4,cloudType:{dewSpread:6,tower:0.2,layer:0.3,dark:0.4},grade:{shadows:[0.92,0.98,1.12],highlights:[0.98,1,1.04],punch:0}}},J$={solid:"Solid",volume:"Volume"},g$=Object.keys(Fa),M$=Object.keys(xt);var Ut=(o,i,c)=>o+(i-o)*c,ve=(o,i,c)=>Math.min(c,Math.max(i,o)),Re=(o,i,c)=>{let u=ve((c-o)/(i-o),0,1);return u*u*(3-2*u)};var Z0=6371,ol=Math.PI/180,Uo=180/Math.PI,vI="EDEM0001",Os=16,YI=65535,_R=255,VR=1000,ZR=0.005,kR=256,WR=Math.sin(76*ol),GI=Math.sin(-68*ol),wI=28,OI=50,X$=18,UI=3,e8=0.82,e5=0.45,ws=0.002,t5=0,a5=-160,zI=85,l5=89.2,KI=[35,110,260,520],jI=90;function Li(o){return((o+180)%360+360)%360-180}function N$(o){return Math.max(-jI,Math.min(jI,o))}function q$(o,i){return o[0]*i[0]+o[1]*i[1]+o[2]*i[2]}function _I(o,i){return[o[1]*i[2]-o[2]*i[1],o[2]*i[0]-o[0]*i[2],o[0]*i[1]-o[1]*i[0]]}function o5(o){let i=o+1831565813|0;return i=Math.imul(i^i>>>15,1|i),i^=i+Math.imul(i^i>>>7,61|i),(i^i>>>14)>>>0}function VI(o){let i=o5(o);return[i/4294967296,i]}function n5(o){if(o.length<Os)throw Error("Earth DEM binary is truncated.");for(let i=0;i<vI.length;i++)if(o[i]!==vI.charCodeAt(i))throw Error("Invalid Earth DEM header.")}function r5(o,i,c,u){for(let D=0;D<u;D++){let h=Math.abs(90-(D+0.5)/u*180);if(h<=zI)continue;let A=Re(zI,l5,h),B=D*c,L=0,y=0;for(let I=0;I<c;I++)L+=o[B+I]??0,y+=i[B+I]??0;let S=L/c,R=y/c;for(let I=0;I<c;I++){let H=B+I;o[H]=(o[H]??0)*(1-A)+S*A,i[H]=(i[H]??0)*(1-A)+R*A}}}function i5(o,i,c){let u=i*c,D=new Uint8Array(u),h=new Int32Array(u),A=Math.floor((a5+180)/360*i),L=Math.floor((90-t5)/180*c)*i+A;if((o[L]??1)>ws)return D;let y=0,S=0;D[L]=1,h[S++]=L;while(y<S){let R=h[y++],I=R/i|0,H=R-I*i,N=I*i+(H===0?i-1:H-1),M=I*i+(H===i-1?0:H+1);if(D[N]===0&&(o[N]??1)<=ws)D[N]=1,h[S++]=N;if(D[M]===0&&(o[M]??1)<=ws)D[M]=1,h[S++]=M;if(I>0){let g=R-i;if(D[g]===0&&(o[g]??1)<=ws)D[g]=1,h[S++]=g}if(I+1<c){let g=R+i;if(D[g]===0&&(o[g]??1)<=ws)D[g]=1,h[S++]=g}}return D}function d5(o){n5(o);let i=new DataView(o.buffer,o.byteOffset,o.byteLength),c=i.getUint16(8,!0),u=i.getUint16(10,!0),D=i.getInt16(12,!0),h=i.getInt16(14,!0),A=c*u;if(o.length<Os+A*3)throw Error("Earth DEM payload is incomplete.");let B=new Float32Array(A),L=new Float32Array(A),y=Os,S=Os+A,R=Os+A*2,I=(h-D)/YI,H=0;for(let g=0;g<A;g++){let Y=(o[y+g]??0)<<8|(o[S+g]??0);H=H+Y&YI,B[g]=(D+H*I)/VR,L[g]=(o[R+g]??0)/_R}r5(B,L,c,u);let N=i5(B,c,u),M=new Float32Array(A*2);for(let g=0;g<A;g++)M[g*2]=B[g],M[g*2+1]=L[g];return{width:c,height:u,elevationsKm:B,waterMask:L,oceanMask:N,gpuData:M}}async function t8(o){let i=await fetch(o);if(!i.ok||!i.body)throw Error(`Could not load Earth elevation data (${i.status}).`);let c=i.body.pipeThrough(new DecompressionStream("gzip")),u=await new Response(c).arrayBuffer();return d5(new Uint8Array(u))}function Tn(o,i,c){let{width:u,height:D,elevationsKm:h,waterMask:A,oceanMask:B}=o,L=(Li(c)+180)/360,y=Math.max(0,Math.min(1,(90-N$(i))/180)),S=L*u-0.5,R=Math.max(0,Math.min(D-1,y*D-0.5)),I=(Math.floor(S)%u+u)%u,H=(I+1)%u,N=Math.floor(R),M=Math.min(D-1,N+1),g=S-Math.floor(S),Y=R-N,ee=(re)=>{let le=re[N*u+I]??0,Z=re[N*u+H]??0,ne=re[M*u+I]??0,W=re[M*u+H]??0;return(le*(1-g)+Z*g)*(1-Y)+(ne*(1-g)+W*g)*Y},w=g<0.5?I:H,V=Y<0.5?N:M,ie=(B[V*u+w]??0)===1;return{elevationKm:ee(h),waterMask:ee(A),isOcean:ie}}var s5=[4.5,9],ZI=12;function c5(o,i){let c=Math.PI,u=1/0;for(let D=0;D<ZI;D++){let h=D*Math.PI*2/ZI,A=Math.sin(h),B=Math.cos(h),L=0;for(let y of s5){let S=V0(i,[A*y,B*y]),R=Tn(o,S.latDeg,S.lonDeg),I=R.isOcean||R.waterMask>=e8?-0.35:0;L+=R.elevationKm+I}if(L<u)u=L,c=h}return c}function u5(o,i){let c=0,u=[0.45,0.3,0.15,0.1];for(let D=0;D<KI.length;D++){let h=KI[D],A=0,B=8;for(let L=0;L<B;L++){let y=L*Math.PI*2/B,S=V0(i,[Math.cos(y)*h,Math.sin(y)*h]);if(Tn(o,S.latDeg,S.lonDeg).isOcean)A++}if(A>0)c+=(u[D]??0)*Math.min(1,A/3)}return Math.min(1,c)}function a8(o,i,c){let u={latDeg:i,lonDeg:c},D=1/0,h=-1/0,A=1/0,B=0;for(let g=-1;g<=1;g++)for(let Y=-1;Y<=1;Y++){let ee=V0(u,[Y*wI,g*wI]),w=Tn(o,ee.latDeg,ee.lonDeg);if(w.elevationKm<D)D=w.elevationKm;if(w.elevationKm>h)h=w.elevationKm;if(w.isOcean)B++;let V=V0(u,[Y*OI,g*OI]),ie=Tn(o,V.latDeg,V.lonDeg);if(ie.elevationKm<A)A=ie.elevationKm}let L=1/0,y=!1,S=!1,R=[];for(let g=-X$;g<=X$;g+=UI)for(let Y=-X$;Y<=X$;Y+=UI){let ee=V0(u,[Y,g]),w=Tn(o,ee.latDeg,ee.lonDeg);if(w.elevationKm<L)L=w.elevationKm;if(w.isOcean)y=!0;if(w.waterMask>=e8)R.push(w.elevationKm);else if(w.waterMask>=e5)S=!0}let I=null;if(R.length>0){R.sort((Y,ee)=>Y-ee);let g=Math.floor((R.length-1)*0.02);I=R[g]??R[0]}let H=y||B>0&&L<=0.15,N=H?1:u5(o,u),M=c5(o,u);return{localReliefKm:Math.max(0,h-D),minNearbyElevationKm:Math.min(D,A),patchMinElevationKm:L,isCoastalOcean:H,oceanProximity:N,lakeElevationKm:I,hasRiver:S,vantageAzimuthRad:M}}function Ei(o,i,c){let u=N$(i),D=Li(c),h=Tn(o,u,D);return{latDeg:u,lonDeg:D,...h,...a8(o,u,D)}}function Us(o,i){let c=(Math.imul(i|0,2654435761)^1367130551)>>>0;for(let u=0;u<kR;u++){let[D,h]=VI(c),[A,B]=VI(h);c=B;let L=D*360-180,y=GI+A*(WR-GI),S=Math.asin(y)*Uo,R=Tn(o,S,L);if(!R.isOcean&&R.elevationKm>ZR)return{latDeg:S,lonDeg:L,...R,...a8(o,S,L)}}return Ei(o,46.55,7.98)}function Ii(o,i){let c=N$(o)*ol,u=Li(i)*ol,D=Math.cos(c),h=Math.sin(c),A=Math.cos(u),B=Math.sin(u);return{east:[-B,0,A],up:[D*A,h,D*B],north:[-h*A,D,-h*B]}}function v$(o,i){let c=Z0/i,u=o.up[0]*c,D=o.up[1]*c,h=o.up[2]*c,A=Math.floor(u),B=Math.floor(D),L=Math.floor(h);return{cell:[A,B,L],frac:[u-A,D-B,h-L]}}function V0(o,i){let[c,u]=i,D=Math.hypot(c,u);if(D<0.000000001)return{latDeg:N$(o.latDeg),lonDeg:Li(o.lonDeg)};let h=Ii(o.latDeg,o.lonDeg),A=D/Z0,B=Math.cos(A),L=Math.sin(A),y=c/D,S=u/D,R=B*h.up[0]+L*(y*h.east[0]+S*h.north[0]),I=B*h.up[1]+L*(y*h.east[1]+S*h.north[1]),H=B*h.up[2]+L*(y*h.east[2]+S*h.north[2]),N=Math.asin(Math.max(-1,Math.min(1,I)))*Uo,M=Math.abs(I)>0.9999999999?Li(o.lonDeg):Math.atan2(H,R)*Uo;return{latDeg:N,lonDeg:Li(M)}}function l8(o,i,c){let u=Ii(o.latDeg,o.lonDeg),D=Ii(i.latDeg,i.lonDeg),h=Math.sin(c),A=Math.cos(c),B=[h*u.east[0]+A*u.north[0],h*u.east[1]+A*u.north[1],h*u.east[2]+A*u.north[2]],L=_I(u.up,D.up),y=Math.hypot(L[0],L[1],L[2]),S=B;if(y>0.000000001){let R=Math.max(-1,Math.min(1,q$(u.up,D.up))),I=[L[0]/y,L[1]/y,L[2]/y],H=_I(I,B),N=q$(I,B);S=[B[0]*R+H[0]*y+I[0]*N*(1-R),B[1]*R+H[1]*y+I[1]*N*(1-R),B[2]*R+H[2]*y+I[2]*N*(1-R)]}return Math.atan2(q$(S,D.east),q$(S,D.north))}function o8(o,i){if(i.x===0&&i.z===0)return o;let c=Z0/(Z0+Math.max(0,i.altitude));return V0(o,[i.x*c,i.z*c])}function n8(o,i){let c=o.createTexture();return o.bindTexture(o.TEXTURE_2D,c),o.texStorage2D(o.TEXTURE_2D,1,o.RG32F,i.width,i.height),o.texSubImage2D(o.TEXTURE_2D,0,0,0,i.width,i.height,o.RG,o.FLOAT,i.gpuData),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.REPEAT),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),c}var kI=3,$5=/^([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*°?\s*([NSEWnsew])?$/,D5={positive:"N",negative:"S",maxAbs:90},p5={positive:"E",negative:"W",maxAbs:180};function WI(o,i){let c=$5.exec(o.trim());if(!c)return null;let u=c[1],D=c[2]?.toUpperCase(),h=u.startsWith("+")||u.startsWith("-");if(D&&h)return null;if(D&&D!==i.positive&&D!==i.negative)return null;let A=Number(u);if(!Number.isFinite(A))return null;let B=D===i.negative?-A:A;return Math.abs(B)<=i.maxAbs?B:null}function Cb(o){return`${o.latDeg.toFixed(kI)}, ${Li(o.lonDeg).toFixed(kI)}`}function Fb(o){let i=o.trim();if(!i)return null;let c=i.includes(",")?i.split(","):i.split(/\s+/);if(c.length!==2)return null;let u=WI(c[0],D5),D=WI(c[1],p5);if(u===null||D===null)return null;return{latDeg:u,lonDeg:D}}var Tb=20,h5=23.44;function b5(o,i){return((o-i+180)%360+360)%360-180}function f5(o,i,c,u){return Re(i-u,i+u,o)*(1-Re(c-u,c+u,o))}function Aa(o,i,c,u){let[D,h,A,B]=c,L=(A+B)*0.5,y=(B-A)*0.5,S=Math.abs(b5(i,L)),R=1-Re(y-u,y+u,S);return f5(o,D,h,u)*R}function Y$(o){let{latDeg:i,lonDeg:c,elevationKm:u,minNearbyElevationKm:D}=o,h=Math.abs(i),A=o.declinationDeg??Tb,B=o.oceanProximity??1-Re(0.02,0.25,D),L=o.localReliefKm??Math.max(0,u-D),y=o.waterMask??0,S=Math.tanh(i/22)*(A/h5),R=Aa(i,c,[-30,-16,11,25],3.5),I=Aa(i,c,[-27.5,-21,13.5,17.5],2.2),H=Aa(i,c,[26,40.5,-119,-104],3.5),N=Aa(i,c,[34.5,38.5,-114.5,-108.5],1.8),M=Aa(i,c,[14,33,-18,60],4.5),g=Aa(i,c,[36,46,54,106],4),Y=Aa(i,c,[-31,-18,114,144],4),ee=Aa(i,c,[-29,-15,-73,-66],2.5),w=Aa(i,c,[-51,-38,-71,-64],2.5)*(1-Re(0.4,1,B)),V=Math.max(R,H,M,g,Y,ee,w*0.55),ie=(1-Re(0.015,0.06,Math.max(0,u)))*B*(1-Re(26,40,h))*(1-V*0.85),le=Re(0.18,0.55,y)*(1-Re(0.76,0.92,y))*(1-Re(0.15,0.8,Math.max(0,u))),Z=Math.min(1,Math.max(ie,le*0.85)),ne=1-Re(3.2,5.2,u),W=Math.min(1,Math.max(0,V*ne*(1-Z*0.72))),We=Math.min(1,Math.max(0,1-W+Z*0.35+B*0.15*(1-V))),Ye=Aa(i,c,[16,31,-14,56],4)*(1-Re(0.9,1.8,u)),He=Math.min(1,Math.max(I*0.96,Ye*0.72,Y*0.42)*(1-Re(1.2,2,u))*(1-Z)),je=Math.min(1,Math.max(N*0.95,H*0.45)),z=Math.min(1,je*Re(0.35,0.85,L)),be=Math.max(Aa(i,c,[58,71.5,4,27],2.5),Aa(i,c,[-47.5,-43.2,166,169.5],1.5),Aa(i,c,[-55.5,-41,-76.5,-71.5],2),Aa(i,c,[52,62,-152,-126],2.5),Aa(i,c,[60,72,-55,-13],2.5)),fe=Math.min(1,be*Re(0.35,0.65,B)*Re(0.55,0.92,L)*(1-W)),Ce=Aa(i,c,[45,70,-12,24],5),$e=Ut(5,0.32,Re(0,78,h)**1.45),ut=S*0.55*Re(12,55,h),J=Ce*0.55,de=W*2.1,se=Math.max(0.15,$e+ut+J+de),ce=Aa(i,c,[60,83,-72,-16],3)*Re(0.4,1.1,u),ot=Re(-64,-70,i),Ze=Re(se+0.15,se+0.9,u)*Re(0.2,0.6,We),Ue=Math.min(1,Math.max(ce,ot,Ze)),At=Math.max(0.05,se-1.05),Lt=Ut(At,0.08,Re(0.55,0.92,W)),Qt=Ut(1,0.08,Re(0.28,0.85,W)),dl=Math.min(1.25,Qt+Z*0.65),sl=Ut(0.58,1,Re(0.18,0.85,u)),Fl=Ut(sl,0,Re(0.35,0.78,W)),zl=1-Re(64,73,h),Jt=Math.min(1.1,(Fl+Z*0.45)*zl),xa=Math.max(R,H,Y*0.75),uo=[Ut(0.42,0.52,xa),Ut(0.3,0.21,xa),Ut(0.16,0.1,xa)],Wt=[Ut(1,Ut(1.22,1.48,xa),W),Ut(1,Ut(1.02,0.72,xa),W),Ut(1,Ut(0.84,0.44,xa),W)];return{aridity:W,moisture:We,duneStrength:He,strataStrength:je,fjordPotential:fe,canyonPotential:z,wetland:Z,glacier:Ue,snowLineKm:se,treeLineKm:Lt,greeneryScale:dl,forestScale:Jt,desertSand:uo,rockTint:Wt}}function G$(o,i,c=Tb){let u=o*ol,D=c*ol,h=Math.asin(Math.max(-1,Math.min(1,Math.sin(u)*Math.sin(D)+Math.cos(u)*Math.cos(D))))*Uo,A=Math.asin(Math.max(-1,Math.min(1,Math.sin(u)*Math.sin(D)-Math.cos(u)*Math.cos(D))))*Uo,B=i.bearing;if(o<-5){let S=B*ol;B=Math.atan2(Math.sin(S),-Math.cos(S))*Uo}let L=Math.max(Math.min(-8,A),Math.min(Math.max(-8,h),i.elevation)),y=Math.max(-8,Math.min(75,L));return{bearing:Math.round(B),elevation:Math.round(y*2)/2}}function Rb(o,i,c,u=Tb){let D=c*ol,h=u*ol,A=Math.asin(Math.max(-1,Math.min(1,Math.sin(D)*Math.sin(h)+Math.cos(D)*Math.cos(h))))*Uo,B=Math.asin(Math.max(-1,Math.min(1,Math.sin(D)*Math.sin(h)-Math.cos(D)*Math.cos(h))))*Uo,L=o.bearing;if(i!==null&&(i>=5&&c<-5||i<=-5&&c>5)){let H=L*ol;L=Math.atan2(Math.sin(H),-Math.cos(H))*Uo}let S=Math.max(-8,Math.min(B,-8)),R=Math.min(75,Math.max(-8,A)),I=Math.max(S,Math.min(R,o.elevation));return{bearing:Math.round(L),elevation:Math.round(I*2)/2}}var nl=Math.PI/180,mi=0.004,yb=30000,r8=89.8*nl,B5=12*nl,A5=55;function k0(o,i){let c=Fa[o].camera,u=Math.sin(i*12.9898)*B5;return{x:Math.sin(u)*c.distance*0.3,z:-c.distance,altitude:c.altitude,yaw:u*0.5,pitch:c.pitch*nl,fov:c.fov}}function zs(o,i){let{previewCoords:c}=Fa[o];return{...k0(o,i),lat:c.lat,lon:c.lon}}var H5=Math.PI,P5=4.4,L5=[-2.5,-2.1],I5=2.5,E5=4,m5=2.8,C5=2;function w$(o,i=A5){let c=Number(o.latDeg.toFixed(4)),u=Number(o.lonDeg.toFixed(4)),D={lat:c,lon:u,fov:i},h=Y$(o);if(h.fjordPotential>=0.35)return{...D,x:0,z:-P5,altitude:0.18,yaw:0,pitch:3*nl};if(h.canyonPotential>=0.35){let[L,y]=L5;return{...D,x:L,z:y,altitude:0.24,yaw:Math.atan2(-L,-y),pitch:-5*nl}}if(h.duneStrength>=0.45)return{...D,x:0,z:-I5,altitude:0.14,yaw:0.1,pitch:-1.5*nl};let A=o.vantageAzimuthRad??H5,B=(L,y,S)=>{let R=Math.sin(A)*L,I=Math.cos(A)*L;return{...D,x:R,z:I,altitude:y,yaw:Math.atan2(-R,-I),pitch:S*nl}};if(o.elevationKm>=1.5||o.localReliefKm>=0.9)return B(E5,0.34,4);if(o.elevationKm>=0.45||o.localReliefKm>=0.35)return B(m5,0.22,-1.5);return B(C5,0.12,-2)}function Ol(o){return Math.max(-r8,Math.min(r8,o))}function rl(o){return Number.isFinite(o)?Math.min(yb,Math.max(mi,o)):mi}function i8(o,i){let c=Math.cos(o.pitch),u=[Math.sin(o.yaw)*c,Math.sin(o.pitch),Math.cos(o.yaw)*c],D=[Math.cos(o.yaw),0,-Math.sin(o.yaw)],h=[u[1]*D[2]-u[2]*D[1],u[2]*D[0]-u[0]*D[2],u[0]*D[1]-u[1]*D[0]],A=(o.x*o.x+o.z*o.z)/(2*Z0);return{eye:[o.x,i-A+o.altitude,o.z],forward:u,right:D,up:h,tanHalfFov:Math.tan(o.fov*nl/2)}}function d8(o,i,c){if(c<=i)return o;let u=Math.tan(o*nl/2)*(i/c);return 2*Math.atan(u)/nl}function s8(o,i,c){let u=(B)=>B[0]*i[0]+B[1]*i[1]+B[2]*i[2],D=u(o.forward);if(D<=0.01)return null;let h=u(o.right)/(D*o.tanHalfFov),A=u(o.up)/(D*o.tanHalfFov);return[0.5+h/(2*c),0.5+A/2]}var u8={high:{label:"High",rangeLabel:"6–13 km"},mid:{label:"Mid",rangeLabel:"2–6.5 km"},low:{label:"Low",rangeLabel:"0.5–4.5 km"}},zt={cirrus:{id:"cirrus",code:"Ci",name:"Cirrus",band:"high",shortInfo:"6–13 km ASL · Thin, feathery ice wisps blown by upper winds. Lets direct sunlight through.",renderPath:"high",baseRangeMeters:[6000,13000],thicknessRangeMeters:[400,2200],defaultBaseMeters:9600,defaultThicknessMeters:1100,defaultDensity:1,defaultScale:1,defaultWindDeg:265,baseOpticalDepth:0.14,castsShadow:!1,diffusesSun:0.04,ambientCutMax:0.02},cirrocumulus:{id:"cirrocumulus",code:"Cc",name:"Cirrocumulus",band:"high",shortInfo:"6–12.5 km ASL · Fine rippled ice wavelets in high mottled patches.",renderPath:"high",baseRangeMeters:[6000,12500],thicknessRangeMeters:[300,1400],defaultBaseMeters:8400,defaultThicknessMeters:650,defaultDensity:1,defaultScale:1,defaultWindDeg:255,baseOpticalDepth:0.18,castsShadow:!1,diffusesSun:0.06,ambientCutMax:0.03},cirrostratus:{id:"cirrostratus",code:"Cs",name:"Cirrostratus",band:"high",shortInfo:"6–12.5 km ASL · Smooth translucent high ice veil that can produce a 22° solar halo.",renderPath:"high",baseRangeMeters:[6000,12500],thicknessRangeMeters:[400,1800],defaultBaseMeters:9000,defaultThicknessMeters:1000,defaultDensity:1,defaultScale:1,defaultWindDeg:260,baseOpticalDepth:0.16,castsShadow:!0,diffusesSun:0.14,ambientCutMax:0.08},altocumulus:{id:"altocumulus",code:"Ac",name:"Altocumulus",band:"mid",shortInfo:"2–6.5 km ASL · Shaded mid-altitude cellular rolls and puffs with open sky lanes.",renderPath:"mid",baseRangeMeters:[2000,8500],thicknessRangeMeters:[400,1600],defaultBaseMeters:4200,defaultThicknessMeters:800,defaultDensity:1,defaultScale:1,defaultWindDeg:235,baseOpticalDepth:1.5,castsShadow:!0,diffusesSun:0.25,ambientCutMax:0.14},altostratus:{id:"altostratus",code:"As",name:"Altostratus",band:"mid",shortInfo:"2–6.2 km ASL · Smooth grey-silver mid-level sheet that softly diffuses sunlight.",renderPath:"mid",baseRangeMeters:[2000,8200],thicknessRangeMeters:[500,2200],defaultBaseMeters:3700,defaultThicknessMeters:1100,defaultDensity:1,defaultScale:1,defaultWindDeg:230,baseOpticalDepth:1.85,castsShadow:!0,diffusesSun:0.72,ambientCutMax:0.26},cumulus:{id:"cumulus",code:"Cu",name:"Cumulus",band:"low",shortInfo:"0.6–4.5 km ASL base · Sunlit puffy domes with flat bases and crisp sky gaps.",renderPath:"low",baseRangeMeters:[600,6200],thicknessRangeMeters:[800,4200],defaultBaseMeters:1900,defaultThicknessMeters:2100,defaultDensity:1,defaultScale:1,defaultWindDeg:210,baseOpticalDepth:1,castsShadow:!0,diffusesSun:0.12,ambientCutMax:0.14},stratocumulus:{id:"stratocumulus",code:"Sc",name:"Stratocumulus",band:"low",shortInfo:"0.6–3.8 km ASL base · Lumpy low rolls and broad banks with narrow sky breaks.",renderPath:"low",baseRangeMeters:[600,5800],thicknessRangeMeters:[500,2000],defaultBaseMeters:1650,defaultThicknessMeters:1050,defaultDensity:1,defaultScale:1,defaultWindDeg:215,baseOpticalDepth:0.95,castsShadow:!0,diffusesSun:0.35,ambientCutMax:0.22},stratus:{id:"stratus",code:"St",name:"Stratus",band:"low",shortInfo:"0.5–3.0 km ASL base · Soft, flat grey low deck that dims direct sunlight.",renderPath:"low",baseRangeMeters:[500,5500],thicknessRangeMeters:[300,1300],defaultBaseMeters:1300,defaultThicknessMeters:650,defaultDensity:1,defaultScale:1,defaultWindDeg:205,baseOpticalDepth:0.8,castsShadow:!0,diffusesSun:0.78,ambientCutMax:0.34},nimbostratus:{id:"nimbostratus",code:"Ns",name:"Nimbostratus",band:"low",shortInfo:"0.6–3.2 km ASL base · Thick, dark rain-bearing deck with sagging virga and heavy shade.",renderPath:"low",baseRangeMeters:[600,5500],thicknessRangeMeters:[1200,4200],defaultBaseMeters:1400,defaultThicknessMeters:2500,defaultDensity:1,defaultScale:1,defaultWindDeg:200,baseOpticalDepth:1.4,castsShadow:!0,diffusesSun:0.92,ambientCutMax:0.48},cumulonimbus:{id:"cumulonimbus",code:"Cb",name:"Cumulonimbus",band:"low",shortInfo:"0.6–3.2 km ASL base, tops to 14 km · Towering storm cores with a wide downwind ice anvil.",renderPath:"low",baseRangeMeters:[600,5500],thicknessRangeMeters:[5500,12000],defaultBaseMeters:1500,defaultThicknessMeters:9000,defaultDensity:1,defaultScale:1,defaultWindDeg:210,baseOpticalDepth:1.35,castsShadow:!0,diffusesSun:0.65,ambientCutMax:0.44}},jo=Object.keys(zt),$8=["high","mid","low"],mr={high:jo.filter((o)=>zt[o].band==="high"),mid:jo.filter((o)=>zt[o].band==="mid"),low:jo.filter((o)=>zt[o].band==="low")},zo={min:600,max:6000,step:50},Ks=2000,ed={min:0.2,max:2,step:0.05},td={min:0.4,max:2.4,step:0.05},c8=1600,F5=2400,Sb=14200,T5=0.52,W0=1000,R5=Math.PI/180,Rn=0.004;function D8(o){return o!==null&&Object.hasOwn(zt,o)}function p8(o){return o==="auto"||o==="manual"}function yn(o){return(o%360+360)%360}function Ci(o,i){return Math.round(o/i)*i}function Ko(o,i){let c=zt[o],u=ve(Math.round(i.baseMeters),c.baseRangeMeters[0],c.baseRangeMeters[1]),D=Math.min(c.thicknessRangeMeters[1],Math.max(c.thicknessRangeMeters[0],Sb-u)),h=ve(Math.round(i.thicknessMeters),c.thicknessRangeMeters[0],D);return{enabled:Boolean(i.enabled),coverage:ve(i.coverage,0,1),baseMeters:u,thicknessMeters:h,density:ve(i.density,ed.min,ed.max),scale:ve(i.scale,td.min,td.max),windDirectionDeg:Math.round(yn(i.windDirectionDeg))}}function xb(o,i){let c=zt[o];return Ko(o,{enabled:!1,coverage:0,baseMeters:c.defaultBaseMeters,thicknessMeters:c.defaultThicknessMeters,density:c.defaultDensity,scale:c.defaultScale,windDirectionDeg:c.defaultWindDeg,...i})}function h8(o,i){let c=jo.map((u)=>{if(u!==o)return[u,xb(u)];return[u,xb(u,{enabled:!0,coverage:1,...i!==void 0?{baseMeters:i}:{}})]});return Object.fromEntries(c)}function Qb(){let o=jo.map((i)=>[i,xb(i)]);return Object.fromEntries(o)}function b8(o){let{earth:i,biome:c,lighting:u,sunElevationDeg:D,fog:h}=o,A=Math.abs(i.latDeg),B=o.declinationDeg??20,L=Math.tanh(i.latDeg/22)*(B/23.44),y=i.latDeg>=0?1:-1,S=1-Re(18,36,A),R=yn(Ut(72,260,S)+i.lonDeg*0.35%40),I=yn(R+25*y),H=yn(R+50*y),N=Math.max(0,(i.elevationKm+Math.max(0.6,i.localReliefKm*1.15))*W0),M=i.lakeElevationKm!==null?(i.lakeElevationKm+0.85)*W0:0,g=c.aridity*450,Y=L*180,ee=ve(Ci(Math.max(1650,N+550,M)+g+Y,50),1000,5600),w=ve(Ci(Math.max(4200,ee+2000),50),3400,8200),V=ve(Ci(Math.max(9400,w+3200),50),8200,12600),ie=u==="storm"?0.55:u==="dawn"?0.08:0,re=ve(o.storminess+ie*(1-o.storminess*0.55),0,1),le=1-Re(0.28,0.72,re),Z=Re(0.3,0.78,re),ne=1-Re(2,18,D),W=Re(18,52,D),We=ve(Re(0.35,1.4,h)*0.5+i.oceanProximity*0.25+c.moisture*0.25-c.aridity*0.55,0,1),Ye=u==="dawn",He=u==="morning"||u==="noon",je=u==="golden"||u==="sunset"||u==="bluehour",z=u==="night",be=le*(He?0.94:je?0.88:Ye?0.45:z?0.6:0.82)*(1-0.35*c.aridity),fe=le*(Ye?0.62:je?0.24:He?0.16:0.35)*(0.7+0.45*We)+Z*0.2*(1-Z),Ce=ve(Re(0.65,1.8,h)*0.68*le+(Ye?0.18*We:0),0,0.85),$e=Z*0.66*(1-0.45*c.aridity),ut=Z*(0.72+0.18*W)*(1-0.4*c.aridity),J=le*(je?0.28:Ye?0.38:He?0.22:0.26)+Z*0.22*(1-Z*0.5),de=ve(Z*0.44+Re(0.85,2,h)*0.32,0,0.82),se=ve(le*(je?0.44:Ye?0.46:He?0.36:z?0.26:0.4)+Z*0.56,0,0.8),ce=le*(Ye?0.18:0.06)*(1-0.5*c.aridity),ot=ve(Z*0.26+ne*0.12*le*We,0,0.55),Ze=(Ue,At,Lt,Qt,dl,sl,Fl)=>Ko(Ue,{enabled:At>=0.08,coverage:At>=0.08?Number(ve(At,0,1).toFixed(2)):0,baseMeters:Ci(Lt,50),thicknessMeters:Ci(Qt,50),density:Number(dl.toFixed(2)),scale:Number(sl.toFixed(2)),windDirectionDeg:Fl});return{cirrus:Ze("cirrus",se,V+300,1100,0.95+0.2*Z,1,H),cirrocumulus:Ze("cirrocumulus",ce,V-700,600,0.95,1,yn(H-8*y)),cirrostratus:Ze("cirrostratus",ot,V-200,1000,0.9,1.05,H),altocumulus:Ze("altocumulus",J,w+200,800,1,1,I),altostratus:Ze("altostratus",de,w-250,1150,1+0.15*Z,1.05,yn(I-6*y)),cumulus:Ze("cumulus",be,ee+100,1900+600*W,1,1,R),stratocumulus:Ze("stratocumulus",fe,ee-150,1000,0.95,1.05,yn(R+6*y)),stratus:Ze("stratus",Ce,Math.max(900,ee-450),650,0.95,1.1,yn(R-4*y)),nimbostratus:Ze("nimbostratus",$e,Math.max(1050,ee-350),2400,1.15,1.05,yn(R-8*y)),cumulonimbus:Ze("cumulonimbus",ut,Math.max(1150,ee-250),8800+1200*re,1.18,1,R)}}function y5(o){let i=o*R5;return[Math.sin(i),Math.cos(i)]}function f8(o){let i=ve(o.globalClouds,0,1),u=ve(o.cloudHeightMeters,zo.min,zo.max)-Ks,D=0,h={};for(let w of mr.low){let V=Ko(w,o.layers[w]),ie=zt[w],re=V.enabled&&i>Rn?ve(V.coverage*i,0,1):0,le=ve(V.baseMeters+u,ie.baseRangeMeters[0],ie.baseRangeMeters[1]),Z=ve(V.thicknessMeters,ie.thicknessRangeMeters[0],Math.min(ie.thicknessRangeMeters[1],Sb-le));if(h[w]={baseM:le,thickM:Z,effCover:re},re>Rn)D=Math.max(D,le)}let A=D>0?D+c8:0,B={};for(let w of mr.mid){let V=Ko(w,o.layers[w]),ie=zt[w],re=V.enabled&&i>Rn?ve(V.coverage*i,0,1):0,le=D>0?Math.min(ie.baseRangeMeters[1],D+c8):ie.baseRangeMeters[0],Z=ve(V.baseMeters+u*0.85,Math.max(ie.baseRangeMeters[0],le),ie.baseRangeMeters[1]),ne=ve(V.thicknessMeters,ie.thicknessRangeMeters[0],ie.thicknessRangeMeters[1]);if(B[w]={baseM:Z,thickM:ne,effCover:re},re>Rn)A=Math.max(A,Z)}let L={};for(let w of mr.high){let V=Ko(w,o.layers[w]),ie=zt[w],re=V.enabled&&i>Rn?ve(V.coverage*i,0,1):0,le=A>0?Math.min(ie.baseRangeMeters[1],A+F5):ie.baseRangeMeters[0],Z=ve(V.baseMeters+u*0.7,Math.max(ie.baseRangeMeters[0],le),ie.baseRangeMeters[1]),ne=ve(V.thicknessMeters,ie.thicknessRangeMeters[0],ie.thicknessRangeMeters[1]);L[w]={baseM:Z,thickM:ne,effCover:re}}let y=jo.map((w)=>{let V=Ko(w,o.layers[w]),ie=h[w]??B[w]??L[w],re={...V,id:w,baseMeters:Math.round(ie.baseM),thicknessMeters:Math.round(ie.thickM),effectiveCoverage:ie.effCover,effectiveBaseKm:ie.baseM/W0,effectiveThicknessKm:ie.thickM/W0,windVec:y5(V.windDirectionDeg)};return[w,re]}),S=Object.fromEntries(y),R=1/0,I=0,H=!1;for(let w of mr.low){let V=S[w];if(V.effectiveCoverage<=Rn)continue;H=!0,R=Math.min(R,V.effectiveBaseKm),I=Math.max(I,V.effectiveBaseKm+V.effectiveThicknessKm)}let N=mr.mid.some((w)=>S[w].effectiveCoverage>Rn),M=mr.high.some((w)=>S[w].effectiveCoverage>Rn),g=1,Y=1,ee=0;for(let w of jo){let V=S[w],ie=V.effectiveCoverage;if(ie<=Rn)continue;let re=zt[w],le=ve(V.density,0.3,1.8);g*=1-ie,Y*=1-ve(ie*re.diffusesSun*Math.min(1.25,le),0,1),ee+=ie*re.ambientCutMax*Math.min(1.3,le)}return{layers:S,lowShellBaseKm:H?R:0,lowShellTopKm:H?Math.min(Sb/W0,I):0,hasAnyLow:H,hasAnyMid:N,hasAnyHigh:M,overallCover:ve(1-g,0,1),sunDiffusion:ve(1-Y,0,1),ambientCut:ve(ee,0,T5)}}function B8(o){let{layers:i}=o,c=(h)=>{let A=i[h];return[A.effectiveCoverage,A.effectiveBaseKm,A.density,A.scale]},u=(h)=>{let A=i[h];return[A.effectiveCoverage,A.effectiveBaseKm,A.effectiveThicknessKm,A.density]},D=(h)=>{let A=i[h];return[A.scale,A.windVec[0],A.windVec[1]]};return{cloudGlobalCover:o.overallCover,cloudBase:o.lowShellBaseKm,cloudTop:o.lowShellTopKm,cloudSunDiffusion:o.sunDiffusion,cloudAmbientCut:o.ambientCut,cloudCi:c("cirrus"),cloudCiWind:i.cirrus.windVec,cloudCc:c("cirrocumulus"),cloudCcWind:i.cirrocumulus.windVec,cloudCs:c("cirrostratus"),cloudCsWind:i.cirrostratus.windVec,cloudAc:c("altocumulus"),cloudAcWind:i.altocumulus.windVec,cloudAs:c("altostratus"),cloudAsWind:i.altostratus.windVec,cloudCu:u("cumulus"),cloudCuGeom:D("cumulus"),cloudSc:u("stratocumulus"),cloudScGeom:D("stratocumulus"),cloudSt:u("stratus"),cloudStGeom:D("stratus"),cloudNs:u("nimbostratus"),cloudNsGeom:D("nimbostratus"),cloudCb:u("cumulonimbus"),cloudCbGeom:D("cumulonimbus")}}function A8(o){let i=[];for(let c of jo){let u=Ko(c,o[c]);if(!u.enabled)continue;let D=zt[c];i.push(`${D.code}:${Math.round(u.coverage*100)},${u.baseMeters},${u.thicknessMeters},${Math.round(u.density*100)},${Math.round(u.scale*100)},${u.windDirectionDeg}`)}return i.join(";")}var S5=Object.fromEntries(jo.map((o)=>[zt[o].code,o]));function H8(o){if(!o)return null;let i={...Qb()},c=!1;for(let u of o.split(";")){let[D,h]=u.split(":");if(!D||!h)continue;let A=S5[D];if(!A)continue;let B=h.split(",").map(Number);if(B.length<6||B.some((L)=>!Number.isFinite(L)))continue;i[A]=Ko(A,{enabled:!0,coverage:B[0]/100,baseMeters:B[1],thicknessMeters:B[2],density:B[3]/100,scale:B[4]/100,windDirectionDeg:B[5]}),c=!0}return c?i:null}function Jb(o,i){if(o===i)return!0;for(let c of jo){let u=o[c],D=i[c];if(u.enabled!==D.enabled)return!1;if(!u.enabled)continue;if(u.coverage!==D.coverage||u.baseMeters!==D.baseMeters||u.thicknessMeters!==D.thicknessMeters||u.density!==D.density||u.scale!==D.scale||u.windDirectionDeg!==D.windDirectionDeg)return!1}return!0}function O$(o){if(!Number.isFinite(o))return Ks;if(o<=20)return ve(Ci(Ks+o*W0,zo.step),zo.min,zo.max);return ve(Ci(o,zo.step),zo.min,zo.max)}var Ee={height:0,surface:1,shadow:2,noise:3,history:4,image:5,bakeSource:6,bakeEroded:7,bakeOriginal:8,blueNoise:9,earthDem:10,starMap:11,valleyFloor:12,tree:13},Sn=96,ad=48,oa=2048;var x5=4,Q5=40,J5=0.6,g5=0,M5=15,X5=0.15,q5=0.9,N5=0.8,v5=0.6,Y5=0.7;function P8(o){let{sunElevationDeg:i,isMoonlight:c,cloudCover:u,ripples:D,storminess:h}=o,A=c?0:Re(x5,Q5,i),B=c?1:1-Re(g5,M5,i),L=ve(Re(X5,q5,D)*N5+h,0,1);return{burn:A*(1-J5*u),wind:L,steam:B*(1-v5*L),pooling:B*(1-Y5*u)*(1-L)}}function L8(o){return[o.burn,o.wind,o.steam,o.pooling]}var gb={min:0,max:3},Mb={min:0.03,max:0.5},U$=[{title:"Terrain",sliders:[{key:"relief",label:"Relief",min:0.4,max:1.8,step:0.01},{key:"erosion",label:"Erosion",min:0,max:2.5,step:0.01},{key:"water",label:"Water level",min:-1,max:1.5,step:0.01},{key:"ripples",label:"Ripples",min:0,max:1,step:0.01}]},{title:"Nature",sliders:[{key:"greenery",label:"Greenery",min:0,max:2,step:0.01},{key:"forest",label:"Forest",min:0,max:2,step:0.01},{key:"flowers",label:"Flowers",min:0,max:2,step:0.01},{key:"snow",label:"Snow",min:0,max:2,step:0.01}]},{title:"Sky",sliders:[{key:"bearing",label:"Sun bearing",min:-180,max:180,step:1,unit:"°"},{key:"elevation",label:"Sun height",min:-8,max:75,step:0.5,unit:"°"},{key:"clouds",label:"Clouds",min:0,max:1,step:0.01},{key:"cloudStorminess",label:"Storminess",min:0,max:1,step:0.01},{key:"cloudHeight",label:"Cloud height",...zo,unit:" m"},{key:"haze",label:"Haze",min:0,max:8,step:0.01},{key:"fog",label:"Fog",...gb,step:0.01},{key:"fogHeight",label:"Fog top",...Mb,step:0.01,unit:" km"}]},{title:"Film",sliders:[{key:"exposure",label:"Exposure",min:-2.5,max:2.5,step:0.05,unit:" EV"},{key:"contrast",label:"Contrast",min:-0.5,max:1,step:0.01},{key:"saturation",label:"Saturation",min:0,max:1.8,step:0.01},{key:"warmth",label:"Warmth",min:-1.5,max:1.5,step:0.01},{key:"bloom",label:"Bloom",min:0,max:3,step:0.01},{key:"grain",label:"Grain",min:0,max:1.5,step:0.01},{key:"vignette",label:"Vignette",min:0,max:1.2,step:0.01}]}],ld=(o,i)=>[o[0]*i,o[1]*i,o[2]*i],G5={zenith:ld(xt.bluehour.zenith,0.3),horizon:ld(xt.bluehour.horizon,0.28),below:ld(xt.bluehour.below,0.35),direct:ld(xt.bluehour.direct,0.02),sky:ld(xt.bluehour.sky,0.3),bounce:ld(xt.bluehour.bounce,0.35),mist:0.8,halo:0.25,cirrus:0.3,stars:0.8,exposure:1.3},od=[{elevation:-10,key:G5},{elevation:-4,key:xt.bluehour},{elevation:2,key:xt.sunset},{elevation:7,key:xt.golden},{elevation:24,key:xt.morning},{elevation:55,key:xt.noon}];var Xb=0.0001;function I8(o){let i=od[0],c=od[od.length-1],u=Math.min(c.elevation,Math.max(i.elevation,o)),D=od.findIndex((R)=>R.elevation>=u);if(D<=0)D=1;let h=od[D-1],A=od[D],B=(u-h.elevation)/(A.elevation-h.elevation),L=B*B*(3-2*B),y=(R)=>[0,1,2].map((I)=>Math.exp(Math.log(Math.max(h.key[R][I],Xb))*(1-L)+Math.log(Math.max(A.key[R][I],Xb))*L)),S=(R,I)=>R+(I-R)*L;return{zenith:y("zenith"),horizon:y("horizon"),below:y("below"),direct:y("direct"),sky:y("sky"),bounce:y("bounce"),mist:S(h.key.mist,A.key.mist),halo:S(h.key.halo,A.key.halo),cirrus:S(h.key.cirrus,A.key.cirrus),stars:S(h.key.stars,A.key.stars),exposure:S(h.key.exposure,A.key.exposure)}}function w5(o,i){if(Math.abs(i-o.elevation)<0.000001||o.stars>=1)return{...o,elevation:i};let c=I8(o.elevation),u=I8(i),D=(A)=>[0,1,2].map((B)=>o[A][B]*(u[A][B]/Math.max(c[A][B],Xb))),h=(A,B,L)=>A*(L/Math.max(B,0.001));return{...o,elevation:i,zenith:D("zenith"),horizon:D("horizon"),below:D("below"),direct:D("direct"),sky:D("sky"),bounce:D("bounce"),mist:h(o.mist,c.mist,u.mist),halo:h(o.halo,c.halo,u.halo),cirrus:h(o.cirrus,c.cirrus,u.cirrus),stars:Math.max(o.stars,u.stars-c.stars),exposure:o.exposure+u.exposure-c.exposure}}var m8={relief:1,erosion:1,water:0,ripples:0.3},C8={greenery:1,forest:1,flowers:1,snow:1,crowns:"solid"},O5={cloudMode:"auto",cloudHeight:Ks,haze:1,fogHeight:0.15},U5={exposure:0,contrast:0.12,saturation:1.05,warmth:0,bloom:1,grain:0.3,vignette:0.35},z5=new Set(["exposure","contrast","saturation","warmth","bloom","grain","vignette"]),F8=7,T8=99999;function K5(o){let i=xt[o];return{lighting:o,bearing:i.bearing,elevation:i.elevation,clouds:i.clouds,cloudStorminess:o==="storm"?0.85:0.12,cloudLayers:Qb(),fog:i.fog,...O5,...U5}}function Fi(o="alpine",i="golden"){return{landscape:o,seed:F8,...m8,...C8,...K5(i)}}function R8(o,i){return{...o,landscape:i,seed:F8,...m8,...C8}}function y8(o,i){let c=xt[i];return{...o,lighting:i,bearing:c.bearing,elevation:c.elevation}}function qb(o,i){if(o===i)return!0;for(let c of Object.keys(o)){if(c==="cloudLayers"){if(!Jb(o.cloudLayers,i.cloudLayers))return!1;continue}if(o[c]!==i[c])return!1}return!0}function Nb(o,i){if(o===i)return!1;let c=!1;for(let u of Object.keys(i)){if(u==="cloudLayers"){if(!Jb(o.cloudLayers,i.cloudLayers))return!1;continue}if(o[u]===i[u])continue;if(!z5.has(u))return!1;c=!0}return c}function vb(){return 1+Math.floor(Math.random()*T8)}function S8(o){return Math.min(T8,Math.max(0,Math.round(o)))}function j5(o,i){let c=o*Math.PI/180,u=i*Math.PI/180;return[Math.sin(c)*Math.cos(u),Math.sin(u),Math.cos(c)*Math.cos(u)]}var _5=1.1,x8=0.12,Q8=x8*1000,E8=97,Yb={latDeg:46.55,lonDeg:7.98,elevationKm:1.6,waterMask:0,isOcean:!1,localReliefKm:1.4,minNearbyElevationKm:0.6,patchMinElevationKm:0.9,isCoastalOcean:!1,oceanProximity:0.2,lakeElevationKm:null,hasRiver:!1},V5=0.08,Z5=0.25,k5=1.4,W5=0.08,ey=0.18,ty=1.5,ay=2.4;function ly(o){let{earth:i,aridity:c,effectiveFjord:u,effectiveCanyon:D,isArchipelago:h,hasPresetBasin:A,valleyLakeFloorKm:B}=o;if(i.isCoastalOcean||u>=0.35)return 0;if(i.lakeElevationKm!==null)return i.lakeElevationKm;if(c>=0.45||D>=0.25)return i.patchMinElevationKm-Z5-D*k5;if(h)return i.patchMinElevationKm+W5;if(A)return B;return i.patchMinElevationKm-V5}function so(o,i=Yb){let c=Fa[o.landscape],u=xt[o.lighting],D=w5(u,o.elevation),h=Y$(i),A=c.shape.reliefKm,B=Math.max(h.fjordPotential,o.landscape==="fjord"?1-h.aridity:0),L=h.canyonPotential,y=o.landscape==="archipelago"&&h.aridity<0.45&&i.lakeElevationKm===null,S=i.isCoastalOcean||B>=0.35,I=i.lakeElevationKm===null&&B<0.35&&h.aridity<0.45&&L<0.25&&h.duneStrength<0.2?y?1:c.shape.basinDepth*Re(0.22,0.52,i.localReliefKm):0,H=I>0.15&&(o.landscape==="alpine"||o.landscape==="highlands"||o.landscape==="dolomites"),N=i.patchMinElevationKm+ey,M=ly({earth:i,aridity:h.aridity,effectiveFjord:B,effectiveCanyon:L,isArchipelago:y,hasPresetBasin:H,valleyLakeFloorKm:N}),g=o.water*x8,Y=M+g,ee=g,w=j5(o.bearing,o.elevation),V=Ii(i.latDeg,i.lonDeg),ie=v$(V,ad),re=Number(i.latDeg.toFixed(6)),le=Number(i.lonDeg.toFixed(6)),Z=Math.max(c.shape.terrace,h.strataStrength*0.72),ne={baseCells:c.shape.baseCells,octaves:c.shape.octaves,ridge:c.shape.ridge,warp:c.shape.warp,sharpness:c.shape.sharpness,terrace:Z,basinDepth:c.shape.basinDepth,basinFloor:c.shape.basinFloor,basinRadius:c.shape.basinRadius,ringHeight:c.shape.ringHeight,ringRadius:c.shape.ringRadius,reliefScale:o.relief,reliefKm:A,localReliefKm:i.localReliefKm,erosion:c.shape.erosion*o.erosion,seed:o.seed,earthEast:V.east,earthUp:V.up,earthNorth:V.north,worldTileCell:ie.cell,worldTileFrac:ie.frac,baseWaterLevelKm:M,isOcean:S?1:0,hasLake:i.lakeElevationKm!==null?1:0,aridity:h.aridity,duneStrength:h.duneStrength,strataStrength:h.strataStrength,fjordStrength:B,fjordPreset:o.landscape==="fjord"?1:0,canyonStrength:L,presetBasinStrength:I,hasValleyLake:H?1:0,isArchipelago:y?1:0},We={strength:c.fluvial*o.erosion*(1-h.duneStrength*0.85),baseLevel:M},Ye=JSON.stringify({terrain:ne,erosion:We,originLat:re,originLon:le}),He=c.snowFraction>=ty?ay:(c.snowFraction-0.5)*1.15,je=Math.max(0,o.snow-1),z=Math.max(-0.5,h.snowLineKm+He-(o.snow-1)*_5-je*h.aridity*2.5),be=Math.max(0.02,h.treeLineKm*(0.78+c.treeFraction*0.55)+Math.max(0,o.forest-1)*0.55),fe=h.aridity*(1-Math.max(0,o.greenery-1)*0.65),Ce=1-Re(0.7,0.96,h.aridity)*(1-je),$e=Math.min(o.snow,1)*Ce,ut=Math.max(0,o.forest-1),J=ut/(1+ut*0.85),de=o.forest<=1?c.forest*o.forest*h.forestScale:Math.min(1.45,c.forest*(h.forestScale+J*Math.max(0.45,h.forestScale*0.65))),se=Math.max(0,o.greenery-1),ce=o.greenery<=1?o.greenery*c.lushness*h.greeneryScale:c.lushness*(h.greeneryScale+se/(1+se*0.4)*Math.max(0.62,h.greeneryScale)),ot=0.18+h.aridity*0.82,Ze=[Ut(c.rock[0],h.rockTint[0],ot),Ut(c.rock[1],h.rockTint[1],ot),Ut(c.rock[2],h.rockTint[2],ot)],Ue=b8({earth:i,biome:h,lighting:o.lighting,sunElevationDeg:o.elevation,storminess:o.cloudStorminess,fog:o.fog}),At=o.cloudMode==="auto"?Ue:o.cloudLayers,Lt=O$(o.cloudHeight),Qt=f8({layers:At,globalClouds:o.clouds,cloudHeightMeters:Lt}),dl=P8({sunElevationDeg:o.elevation,isMoonlight:u.stars>=1,cloudCover:Qt.overallCover,ripples:o.ripples,storminess:ve(o.cloudStorminess+(o.lighting==="storm"?0.45:0),0,1)}),sl=o.haze*D.mist,Fl=[(o.seed*0.6180339887%1+1)%1,(o.seed*0.3819660113%1+1)%1,(o.seed*0.7548776662%1+1)%1];return{terrainKey:Ye,crowns:o.crowns,earth:i,shadowKey:`${Ye}|${w.join()}|${Y.toFixed(4)}`,terrain:ne,erosion:We,sunDir:w,sunColor:D.direct,waterLevel:Y,haloStrength:D.halo,stars:D.stars,isMoonlight:u.stars>=1,haze:sl,cloudSystem:Qt,derivedCloudLayers:Ue,cloudShift:[o.seed*37.1%E8,o.seed*11.7%E8],weatherAnchor:V.up,shading:{sunDir:w,sunColor:D.direct,zenith:D.zenith,horizon:D.horizon,below:D.below,skyLight:D.sky,bounce:D.bounce,halo:D.halo,stars:D.stars,waterLevel:Y,seaLevel:ee,isOcean:S?1:0,snowLine:z,treeLine:be,snow:$e,snowSetting:o.snow,greenery:ce,greenerySetting:o.greenery,forest:de,flowers:c.flowers*o.flowers*Math.max(h.greeneryScale,Math.max(0,o.flowers-1)*0.5),ripples:o.ripples,reliefScale:o.relief,haze:sl,fog:ve(o.fog,gb.min,gb.max),fogHeight:ve(o.fogHeight,Mb.min,Mb.max),fogWeather:L8(dl),rockTint:Ze,aridity:fe,duneStrength:h.duneStrength,wetland:h.wetland,glacier:h.glacier,desertSand:h.desertSand,waterAbsorb:c.waterAbsorb,waterScatter:c.waterScatter,cloudSeed:Fl,...B8(Qt)},grade:{exposure:D.exposure+o.exposure,contrast:o.contrast+u.grade.punch,shadowTint:u.grade.shadows,highlightTint:u.grade.highlights,saturation:o.saturation,warmth:o.warmth,bloom:o.bloom,grain:o.grain,vignette:o.vignette}}}var oy=["x","z","altitude","yaw","pitch","fov"],z$=4;function ny(o){return o!==null&&Object.hasOwn(Fa,o)}function ry(o){return o!==null&&Object.hasOwn(xt,o)}function iy(o){return o!==null&&Object.hasOwn(J$,o)}function J8(o,i,c){let u={...i};for(let[D,h]of Object.entries(i)){let A=o.get(c+D);if(typeof h!=="number"||A===null)continue;let B=Number(A);if(Number.isFinite(B))u[D]=B}return u}function K$(o,i){let c=o.get(i);if(c===null)return;let u=Number(c);return Number.isFinite(u)?u:void 0}function Cr(o){let i=new URLSearchParams(o.replace(/^#/,"")),c=i.get("landscape"),u=i.get("lighting"),D=ny(c)?c:void 0,h=ry(u)?u:void 0,A=Fi(D,h),B=i.get("crowns"),L=J8(i,A,""),y=K$(i,"cloudHeight"),S=y!==void 0?O$(y):A.cloudHeight,R=i.get("cloudMode"),I=H8(i.get("cloudLayers")),H=i.get("cloudType"),N=p8(R)?R:A.cloudMode,M=I??A.cloudLayers;if(!R&&!I&&D8(H))N="manual",M=h8(H);let g=K$(i,"c.lat"),Y=K$(i,"c.lon"),ee=Fa[L.landscape].previewCoords,w=g!==void 0&&Y!==void 0,V=!w&&o.length>1,ie=!i.has("cloudMode")&&y!==void 0&&y<=20,re=K$(i,"exposure"),le=ie&&re!==void 0?Number((re-xt[L.lighting].exposure).toFixed(2)):L.exposure,Z={...L,seed:S8(L.seed),crowns:iy(B)?B:A.crowns,cloudMode:N,cloudLayers:M,cloudHeight:S,exposure:le},ne=J8(i,k0(Z.landscape,Z.seed),"c.");return{settings:Z,camera:{...ne,pitch:Ol(ne.pitch),altitude:rl(ne.altitude),...w?{lat:g,lon:Y}:V?{lat:ee.lat,lon:ee.lon}:{}}}}function Ti({settings:o,camera:i}){let c=new URLSearchParams;for(let[u,D]of Object.entries(o)){if(u==="cloudLayers"){if(o.cloudMode==="manual"){let h=A8(o.cloudLayers);if(h)c.set("cloudLayers",h)}continue}c.set(u,typeof D==="number"?String(Number(D.toFixed(z$))):String(D))}for(let u of oy)c.set(`c.${u}`,String(Number(i[u].toFixed(z$))));if(i.lat!==void 0&&i.lon!==void 0)c.set("c.lat",String(Number(i.lat.toFixed(z$)))),c.set("c.lon",String(Number(i.lon.toFixed(z$))));return`#${c.toString()}`}function js(o,i,c,u){return{id:o,name:i,caption:c,view:Cr(u)}}var Fr=[js("alpine-golden","Swiss Alps, golden hour","Snow-capped Bernese Oberland peaks over a glacial lake at golden hour","#landscape=alpine&seed=10202&crowns=solid&relief=1.2&erosion=1&water=0&snow=1.18&greenery=1&forest=0.95&flowers=0.6&ripples=0.14&haze=0.78&fogHeight=0.14&cloudMode=auto&cloudStorminess=0.1&cloudHeight=2000&contrast=0.08&saturation=1.02&warmth=0.04&bloom=0.55&grain=0.14&vignette=0.25&lighting=golden&bearing=34&elevation=11&clouds=0.34&fog=0.08&exposure=-0.04&c.x=1.299&c.z=0.75&c.altitude=0.34&c.yaw=-2.3562&c.pitch=-0.015&c.fov=56&c.lat=46.58&c.lon=7.96"),js("fjord-golden","Geirangerfjord, golden hour","Wide Norwegian fjord water reflecting steep walls and layered golden clouds","#landscape=fjord&seed=51147&crowns=solid&relief=1.12&erosion=1&water=0&snow=1&greenery=1&forest=1&flowers=0.4&ripples=0.22&haze=0.82&fogHeight=0.14&cloudMode=auto&cloudStorminess=0.12&cloudHeight=2000&contrast=0.12&saturation=1.05&warmth=0&bloom=0.75&grain=0.18&vignette=0.28&lighting=golden&bearing=60&elevation=8&clouds=0.44&fog=0.04&exposure=0&c.x=2.4&c.z=-4.157&c.altitude=0.11&c.yaw=2.3562&c.pitch=-0.032&c.fov=56&c.lat=62.10&c.lon=7.09"),js("dolomites-sunset","Dolomites, sunset","Warm afterglow on pale Dolomite towers above a misty alpine tarn","#landscape=dolomites&seed=29681&crowns=solid&relief=1.25&erosion=1&water=0&snow=1&greenery=0.9&forest=0.85&flowers=0.4&ripples=0.12&haze=0.82&fogHeight=0.18&cloudMode=auto&cloudStorminess=0.12&cloudHeight=2200&contrast=0.08&saturation=0.9&warmth=-0.03&bloom=0.45&grain=0.14&vignette=0.28&lighting=sunset&bearing=-32&elevation=4&clouds=0.24&fog=0.22&exposure=0&c.x=0&c.z=-1.5&c.altitude=0.2&c.yaw=-0.7854&c.pitch=0.01&c.fov=50&c.lat=46.54&c.lon=12.14"),js("highlands-storm","Scottish Highlands, storm","Brooding storm clouds breaking over green moorland glens and a dark loch","#landscape=highlands&seed=66773&crowns=solid&relief=1.35&erosion=1.1&water=0&snow=0.7&greenery=1&forest=0.8&flowers=0.3&ripples=0.32&haze=0.82&fogHeight=0.2&cloudMode=auto&cloudStorminess=0.82&cloudHeight=2000&contrast=0.1&saturation=0.94&warmth=-0.04&bloom=0.4&grain=0.18&vignette=0.32&lighting=storm&bearing=40&elevation=14&clouds=0.74&fog=0.2&exposure=0&c.x=1.5&c.z=0&c.altitude=0.18&c.yaw=1.1781&c.pitch=0.015&c.fov=52&c.lat=56.68&c.lon=-5.0"),js("earth-orbit","Earth from orbit","Full planet globe over Europe and Africa with atmosphere and clouds","#landscape=alpine&seed=7&crowns=solid&relief=1&erosion=1&water=0&snow=1&greenery=1&forest=1&flowers=1&ripples=0.3&haze=1&fogHeight=0.15&cloudMode=auto&cloudStorminess=0.15&cloudHeight=2000&contrast=0.12&saturation=1.08&warmth=0&bloom=0.55&grain=0.12&vignette=0.25&lighting=morning&bearing=110&elevation=38&clouds=0.45&fog=0&exposure=-0.15&c.x=0&c.z=0&c.altitude=16500&c.yaw=0&c.pitch=-1.565&c.fov=40&c.lat=36&c.lon=16")];var dy=new Set(["Space","Enter","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"]);function j$(o,i){if(typeof Element>"u"||!(o instanceof Element))return!1;return o.closest(i)!==null}function _$(o,i){if(i==="Escape")return!1;let c=typeof document<"u"?document.activeElement:null;if(j$(o,'input, textarea, select, option, optgroup, [contenteditable=""], [contenteditable="true"], [role="listbox"], [role="combobox"], [role="menu"], [role="option"], [role="textbox"], [role="spinbutton"], [role="slider"]')||j$(c,'input, textarea, select, option, optgroup, [contenteditable=""], [contenteditable="true"], [role="listbox"], [role="combobox"], [role="menu"], [role="option"], [role="textbox"], [role="spinbutton"], [role="slider"]'))return!0;if(i&&dy.has(i)){if(j$(o,'button, a, summary, [role="button"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"]')||j$(c,'button, a, summary, [role="button"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"]'))return!0}return!1}var Zs=Te(kt(),1);var sy=[0.05,0.12];var cy=[0.4,1.1],uy=[0.011,0.02];var _s={cohesion:0.04,alignment:0.6,separation:0.9,height:0.25,wander:0.35};var Ta=(o,i)=>[o[0]+i[0],o[1]+i[1],o[2]+i[2]],Ri=(o,i)=>[o[0]-i[0],o[1]-i[1],o[2]-i[2]],za=(o,i)=>[o[0]*i,o[1]*i,o[2]*i],V$=(o,i)=>o[0]*i[0]+o[1]*i[1]+o[2]*i[2],Z$=(o)=>Math.sqrt(V$(o,o)),Vs=(o)=>za(o,1/Math.max(0.000000001,Z$(o))),Cl=(o,i)=>o+Math.random()*(i-o);function $y(o,i){let c=Math.max(-0.3,Math.min(0.3,Vs(o)[1]))*i,[u,,D]=za(Vs([o[0],0,o[2]]),Math.sqrt(i*i-c*c));return[u,c,D]}class Gb{birds=[];heading=Math.random()*Math.PI*2;outOfSight=0;get hasBirds(){return this.birds.length>0}step(o,i){if(this.isLost(o,i))this.spawn(i);this.heading+=(Math.random()-0.5)*_s.wander*o*4;let c=za(this.birds.reduce((h,A)=>Ta(h,A.position),[0,0,0]),1/this.birds.length),u=za(this.birds.reduce((h,A)=>Ta(h,A.velocity),[0,0,0]),1/this.birds.length),D=[Math.sin(this.heading)*0.012,0,Math.cos(this.heading)*0.012];for(let h of this.birds){let A=i.groundHeight(h.position[0],h.position[2]),B=Ta(h.position,za(h.velocity,8)),L=Math.max(A,i.groundHeight(B[0],B[2])),y=L+0.08-h.position[1],S=za(Ri(c,h.position),_s.cohesion);S=Ta(S,za(Ri(Ta(u,D),za(h.velocity,2)),_s.alignment)),S=Ta(S,[0,y*_s.height,0]);for(let I of this.birds){let H=Ri(h.position,I.position),N=Z$(H);if(I!==h&&N<0.012)S=Ta(S,za(Vs(H),(0.012-N)*_s.separation))}h.velocity=$y(Ta(h.velocity,za(S,o)),0.012*(h.flapping?1.05:0.95)),h.position=Ta(h.position,za(h.velocity,o));let R=h.position[1]-L;if(R<0.05)h.position=Ta(h.position,[0,0.05-R,0]);this.beat(h,o)}}draw(o,i){o.lineCap="round",o.lineJoin="round";for(let c of this.birds)this.drawBird(o,i,c)}beat(o,i){if(o.bout-=i,o.bout<=0)o.flapping=!o.flapping,o.bout=o.flapping?Cl(1.2,3.5):Cl(0.8,2.5);if(o.flapping)o.phase+=o.flapRate*Math.PI*2*i}isLost(o,i){if(this.birds.length===0)return!0;let c=i.basis.eye,u=this.birds.some((h)=>this.sizeFade(i,h)>0);return this.outOfSight=u?0:this.outOfSight+o,Math.min(...this.birds.map((h)=>Z$(Ri(h.position,c))))>0.25||this.outOfSight>2}spawn(o){let{eye:i,forward:c,right:u}=o.basis,D=Vs([c[0],0,c[2]]),[h,,A]=Ta(Ta(i,za(D,Cl(...sy))),za(u,Cl(-0.04,0.04))),B=Math.max(o.groundHeight(h,A)+0.08*Cl(0.7,1.4),i[1]+Cl(-0.02,0.06)),L=[h,B,A],y=Math.random()<0.5?1:-1;this.heading=Math.atan2(D[0],D[2])+y*Cl(...cy);let S=[Math.sin(this.heading)*0.012,0,Math.cos(this.heading)*0.012];this.birds=Array.from({length:9},()=>({position:Ta(L,[Cl(-1,1)*0.025,Cl(-0.3,0.3)*0.025,Cl(-1,1)*0.025]),velocity:S,phase:Math.random()*Math.PI*2,flapRate:Cl(3,4.5),flapping:Math.random()<0.6,bout:Cl(0.3,2.5),span:Cl(0.0011,0.0015)})),this.outOfSight=0}project(o,i){let{eye:c,forward:u,right:D,up:h,tanHalfFov:A}=o.basis,B=Ri(i,c),L=V$(B,u);if(L<=0.005)return null;let y=o.width/o.height,S=V$(B,D)/(L*A*y),R=V$(B,h)/(L*A);if(Math.abs(S)>1.2||Math.abs(R)>1.2)return null;return{x:(0.5+S/2)*o.width,y:(0.5-R/2)*o.height,depth:L}}sizeFade(o,i){let c=this.project(o,i.position);if(!c)return 0;let u=i.span/(2*c.depth*o.basis.tanHalfFov),[D,h]=uy;return Math.max(0,Math.min(1,(u-D)/(h-D)))}hidden(o,i){let c=o.basis.eye;for(let u=2;u<12;u++){let D=Ta(c,za(Ri(i,c),u/12));if(o.groundHeight(D[0],D[2])>D[1])return!0}return!1}drawBird(o,i,c){let u=this.project(i,c.position),D=this.sizeFade(i,c);if(!u||D<=0||this.hidden(i,c.position))return;let h=Z$(Ri(c.position,i.basis.eye)),A=D*Math.exp(-h*0.55*i.haze);if(A<0.03)return;let B=Vs([c.velocity[2],0,-c.velocity[0]]),L=c.span/2,y=c.flapping?Math.sin(c.phase)*L*0.7:L*0.18,S=c.flapping?Math.sin(c.phase-0.6)*L*0.35:L*0.1,R=(M,g,Y)=>this.project(i,Ta(c.position,Ta(za(B,M*g),[0,Y,0]))),I=[R(1,L,y),R(-1,L,y)],H=[R(1,L*0.5,S),R(-1,L*0.5,S)],N=i.height/(2*u.depth*i.basis.tanHalfFov);o.strokeStyle=`rgba(18, 20, 24, ${A.toFixed(3)})`,o.lineWidth=Math.max(0.8,c.span*N*0.09),o.beginPath();for(let M=0;M<2;M++){let g=I[M],Y=H[M];if(!g||!Y)continue;o.moveTo(u.x,u.y),o.quadraticCurveTo(Y.x,Y.y,g.x,g.y)}o.stroke()}}var Dy=2,py=0.1,g8=10;function M8(o,i,c){let u=Zs.useMemo(()=>new Gb,[]);return Zs.useEffect(()=>{let D=i.current,h=D?.getContext("2d");if(!o||!D||!h)return;let A=0,B=0,L=!1,y=0,S=0,R=0,I=()=>{let ee=Math.min(devicePixelRatio,Dy),w=Math.max(1,Math.round(D.clientWidth*ee)),V=Math.max(1,Math.round(D.clientHeight*ee));if(w!==A||V!==B)A=w,B=V,D.width=A,D.height=B,L=!1},H=()=>{if(!L)return;h.clearRect(0,0,A,B),L=!1},N=()=>{if(!u.hasBirds){H();return}if(o.camera.altitude>=g8){H();return}if(A===0||B===0)I();h.clearRect(0,0,A,B),u.draw(h,o.birdView(A,B)),L=!0},M=()=>{if(c||!u.hasBirds||S!==0)return;S=requestAnimationFrame(()=>{S=0,N()})};I();let g=new ResizeObserver(()=>{if(I(),!c)M()});if(g.observe(D),!c){N();let ee=o.subscribeView(M);return()=>{if(ee(),g.disconnect(),S!==0)cancelAnimationFrame(S)}}let Y=(ee)=>{y=requestAnimationFrame(Y);let w=R?Math.min(py,(ee-R)/1000):0;if(R=ee,o.camera.altitude>=g8){H();return}h.clearRect(0,0,A,B);let V=o.birdView(A,B);u.step(w,V),u.draw(h,V),L=!0};return y=requestAnimationFrame(Y),()=>{if(cancelAnimationFrame(y),g.disconnect(),S!==0)cancelAnimationFrame(S)}},[o,i,u,c]),Zs.useMemo(()=>(D,h)=>u.draw(D,h),[u])}var zb=Te(kt(),1);var X8="landscape-lab.saved-view";function q8(){try{let o=JSON.parse(localStorage.getItem(X8)??"null");if(typeof o!=="object"||o===null)return null;let{hash:i,thumbnail:c}=o;if(typeof i!=="string"||typeof c!=="string")return null;return{view:Cr(i),thumbnail:c}}catch{return null}}function N8({view:o,thumbnail:i}){try{return localStorage.setItem(X8,JSON.stringify({hash:Ti(o),thumbnail:i})),!0}catch{return!1}}var nd=Te(kt(),1);var v8=192,Y8=108,G8=4,hy=320,by=180,fy=6,wb="alpine",By="golden",w8="landscape-lab-thumbs-v3";function Ay(){try{let o=localStorage.getItem(w8);if(!o)return{landscapes:{},lightings:{},gallery:{}};let i=JSON.parse(o);return{landscapes:i.landscapes??{},lightings:i.lightings??{},gallery:i.gallery??{}}}catch{return{landscapes:{},lightings:{},gallery:{}}}}function Hy(o){try{localStorage.setItem(w8,JSON.stringify(o))}catch{}}function Py(o){let i=document.createElement("canvas");return i.width=o.width,i.height=o.height,i.getContext("2d")?.putImageData(o,0,0),i.toDataURL("image/jpeg",0.84)}function Ly(o){let i=Fi(wb,o),c=xt[o];if(c.stars>=1)return i;let u=Fa[wb].previewCoords;return{...i,...G$(u.lat,c)}}async function Ob(o,i,c,u){return Py(await o.renderThumbnail({settings:i,camera:c,...u}))}function Ub(o,{settings:i,camera:c},u){return Ob(o,i,c,{width:hy,height:by,samples:fy,signal:u})}function Iy(o){return o instanceof DOMException&&o.name==="AbortError"}function O8(o,i){let{mainRefined:c,category:u,activeLandscape:D,activeLighting:h}=i,[A,B]=nd.useState(Ay),L=nd.useRef({landscapes:new Set(Object.keys(A.landscapes)),lightings:new Set(Object.keys(A.lightings)),gallery:new Set(Object.keys(A.gallery))});return nd.useEffect(()=>{if(!o||!c)return;let y=new AbortController;function S(H){B((N)=>{let M=H(N);return Hy(M),M})}async function R(H){if(!o||L.current.landscapes.has(H))return;let N=Fi(H,By),M=zs(H,N.seed),g=await Ob(o,N,M,{width:v8,height:Y8,samples:G8,signal:y.signal});if(y.signal.aborted)return;L.current.landscapes.add(H),S((Y)=>({...Y,landscapes:{...Y.landscapes,[H]:g}}))}async function I(H){if(!o||L.current.lightings.has(H))return;let N=Ly(H),M=zs(wb,N.seed),g=await Ob(o,N,M,{width:v8,height:Y8,samples:G8,signal:y.signal});if(y.signal.aborted)return;L.current.lightings.add(H),S((Y)=>({...Y,lightings:{...Y.lightings,[H]:g}}))}return(async()=>{if(u==="gallery")for(let{id:H,view:N}of Fr){if(y.signal.aborted)return;if(L.current.gallery.has(H))continue;let M=await Ub(o,N,y.signal);if(y.signal.aborted)return;L.current.gallery.add(H),S((g)=>({...g,gallery:{...g.gallery,[H]:M}}))}else if(u==="landscape")for(let H of g$){if(y.signal.aborted)return;await R(H)}else if(u==="lighting")for(let H of M$){if(y.signal.aborted)return;await I(H)}if(y.signal.aborted)return;if(await R(D),y.signal.aborted)return;await I(h)})().catch((H)=>{if(!Iy(H))console.warn("Thumbnail rendering stopped:",H)}),()=>{y.abort()}},[o,c,u,D,h]),A}function U8(o,i){let[c,u]=zb.useState(q8),[D,h]=zb.useState(!1);async function A(){if(!o||D)return;h(!0);try{let B={view:i,thumbnail:await Ub(o,i)};if(!N8(B))console.warn("The browser refused to store the view; it stays until the page closes.");u(B)}finally{h(!1)}}return{saved:c,saving:D,saveCurrent:A}}var V8=Te(kt(),1);function Ey(){let o=devicePixelRatio||1,i=Math.round(screen.width*o),c=Math.round(screen.height*o);return{id:"screen",label:"This screen",width:i,height:c}}function z8(){return[Ey(),{id:"fhd",label:"Full HD",width:1920,height:1080},{id:"qhd",label:"QHD",width:2560,height:1440},{id:"uw",label:"Ultrawide",width:3440,height:1440},{id:"4k",label:"4K UHD",width:3840,height:2160},{id:"5k",label:"5K",width:5120,height:2880},{id:"phone",label:"Phone",width:1290,height:2796}]}var k$=[{id:"draft",label:"Draft",samples:8},{id:"high",label:"High",samples:24},{id:"ultra",label:"Ultra",samples:64}];function K8(o,i){let c=Math.min(1,i/Math.max(o.width,o.height));if(c===1)return o;return{...o,width:Math.floor(o.width*c),height:Math.floor(o.height*c)}}function W$(o){let i=Math.max(1,Math.floor(Math.sqrt(o.width*o.height/1e6))),c=0,u=0;for(let D=0;D<o.height;D+=i)for(let h=0;h<o.width;h+=i){let A=(D*o.width+h)*4;c+=0.2126*(o.data[A]??0)+0.7152*(o.data[A+1]??0)+0.0722*(o.data[A+2]??0),u++}return u===0?0:c/u}function j8(o,i){return i>=1&&o<i*0.2}async function ks(o,i=0.95){let c=new OffscreenCanvas(o.width,o.height),u=c.getContext("2d");if(!u)throw Error("Cannot create a 2D canvas for JPEG encoding.");return u.putImageData(o,0,0),c.convertToBlob({type:"image/jpeg",quality:i})}function Kb(o,i){let c=URL.createObjectURL(o),u=document.createElement("a");u.href=c,u.download=i,u.click(),setTimeout(()=>URL.revokeObjectURL(c),1e4)}var _8={width:1200,height:630,samples:12,quality:0.85};function Z8(o,{settings:i,camera:c,decorate:u}){let[D,h]=V8.useState(null);async function A(){if(!o||D?.status==="rendering")return;let B=new AbortController;h({status:"rendering",progress:0,cancel:()=>B.abort()});try{let L=await o.renderStill({settings:i,camera:c,..._8,signal:B.signal,decorate:u,onProgress:(I)=>h((H)=>H?.status==="rendering"?{...H,progress:I}:H)}),y=new FormData;y.set("state",Ti({settings:i,camera:c})),y.set("image",await ks(L,_8.quality),"preview.jpg");let S=await fetch("/api/share",{method:"POST",body:y,signal:B.signal}),R=await S.json().catch(()=>({}));if(!S.ok||!R.url)throw Error(R.error??`Sharing failed (${S.status}).`);navigator.clipboard?.writeText(R.url).catch(()=>{return}),h({status:"done",url:R.url})}catch(L){if(B.signal.aborted)h(null);else h({status:"error",message:L instanceof Error?L.message:String(L)})}}return{state:D,share:A,close:()=>h((B)=>B?.status==="rendering"?B:null)}}var il=Te(kt(),1);var k8="./earth-dem.bin-84yz5sxn.gz";var jb=0.08,Cy=1.6,Fy=1.6,Ty=1.1,tE=4,Ry=0.12,yy=1.5,eD=20000,Sy=10,Vb=35,xy=0.05,Qy=1.4,_b=25,Jy=650,gy=-89.6*(Math.PI/180),My=2,W8={yawRate:0,pitchRate:0};function eE(o){return Math.max(-1,Math.min(1,o))}function Xy(o,i){let c=Math.hypot(o,i);if(c<=1)return{forward:o,strafe:i};return{forward:o/c,strafe:i/c}}function qy(o,i){let c=Math.min(Math.max(0,o),eD);return(Ry+c*yy)*Math.max(0,i)}function Ny(o){let i=rl(o.currentAltitude+o.verticalDelta-o.surfaceDelta);return rl(i*Math.exp(o.climb*o.deltaSeconds*Qy))}function aE(o,i){if(i.width<=0||i.height<=0)return null;let c=(o.x-i.left)/i.width*2-1,u=1-(o.y-i.top)/i.height*2;return{x:eE(c),y:eE(u)}}function vy(o){if(!o)return W8;let i=Math.hypot(o.x,o.y);if(i<=jb)return W8;let D=((Math.min(1,i)-jb)/(1-jb))**Cy,h=o.x/i,A=o.y/i;return{yawRate:h*D*Fy,pitchRate:A*D*Ty}}function lE(o,i,c){let{deltaSeconds:u,surfaceLevel:D}=c;if(u<=0)return o;let{yawRate:h,pitchRate:A}=vy(i.steering),B=o.yaw+h*u,L=Ol(o.pitch+A*u),{forward:y,strafe:S}=Xy(i.forward,i.strafe),R=qy(o.altitude,i.speedScale)*u,I=Math.cos(L),H=Math.sin(L),N=Math.sin(B),M=Math.cos(B),g=(N*I*y+M*S)*R,Y=H*y*R,ee=(M*I*y-N*S)*R,w=o.x+g,V=o.z+ee,re=g!==0||ee!==0?D(w,V)-D(o.x,o.z):0,le=Ny({currentAltitude:o.altitude,verticalDelta:Y,surfaceDelta:re,climb:i.climb,deltaSeconds:u});if(i.climb>0&&A===0&&le>_b){let Z=Math.min(1,Math.log(le/_b)/Math.log(Jy/_b)),ne=gy*Z;if(L>ne){let W=1-Math.exp(-My*u);L=Ol(L+(ne-L)*W)}}return{...o,x:w,z:V,altitude:le,yaw:B,pitch:L}}function oE(o,i){let c=Math.hypot(o.x,o.z),u=o.altitude>=Vb?xy:Sy;if(c<u)return o;let D={latDeg:o.lat??i.latDeg,lonDeg:o.lon??i.lonDeg},h=o8(D,o),A=l8(D,h,o.yaw);return{...o,x:0,z:0,yaw:A,lat:h.latDeg,lon:h.lonDeg}}var tD={desktop:{exportTile:512,stillQuality:"high"},mobile:{exportTile:256,stillQuality:"draft"}},Yy=["rgba16f","rgba32f","rgba8"],Gy={f16:"rgba16f",f32:"rgba32f",u8:"rgba8"};var wy=/Android|iPhone|iPad|iPod|Mobile/i,Oy=["EXT_color_buffer_float","EXT_color_buffer_half_float","OES_texture_float_linear"],nE="This device cannot keep the full range of light while it renders. The picture still saves, but very bright areas and smooth skies can show faint banding.";function kb(){let o=new URLSearchParams(location.search),i=o.get("device");return{accumulation:Gy[o.get("accum")??""],deviceClass:i==="mobile"||i==="desktop"?i:void 0,simulateStillMemoryFailure:o.get("stillfail")==="1",exportReadout:o.get("debug")==="export"}}function rE(){return kb().exportReadout}function Wb(){let o=kb().deviceClass;if(o)return o;let i=matchMedia("(pointer: coarse)").matches&&matchMedia("(hover: none)").matches;return wy.test(navigator.userAgent)||i?"mobile":"desktop"}function iE(o,i){return{rgba16f:o.RGBA16F,rgba32f:o.RGBA32F,rgba8:o.RGBA8}[i]}var Uy={36053:"COMPLETE",36054:"INCOMPLETE_ATTACHMENT",36055:"INCOMPLETE_MISSING_ATTACHMENT",36061:"UNSUPPORTED",36182:"INCOMPLETE_MULTISAMPLE"};function dE(o){return`${Uy[o]??"UNKNOWN"} (0x${o.toString(16)})`}function Zb(o,i,c){let u=o.createTexture(),D=o.createFramebuffer(),h=1+Math.log2(16),A=null,B=null,L=(y)=>({format:i,passed:y===null,failure:y,framebufferStatus:A,storedRadiance:B});try{o.bindTexture(o.TEXTURE_2D,u);while(o.getError()!==o.NO_ERROR);if(o.texStorage2D(o.TEXTURE_2D,h,c,16,16),o.getError()!==o.NO_ERROR)return L("the texture could not be allocated");if(o.bindFramebuffer(o.FRAMEBUFFER,D),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,u,0),A=o.checkFramebufferStatus(o.FRAMEBUFFER),A!==o.FRAMEBUFFER_COMPLETE)return L("the framebuffer is incomplete");if(o.clearColor(3.5,0,0,1),o.clear(o.COLOR_BUFFER_BIT),o.generateMipmap(o.TEXTURE_2D),o.getError()!==o.NO_ERROR)return L("mipmaps cannot be generated");return B=zy(o),L((B??3.5)>=3.15?null:"the target clamps light to display white")}finally{o.bindFramebuffer(o.FRAMEBUFFER,null),o.deleteFramebuffer(D),o.deleteTexture(u)}}function zy(o){let i=new Float32Array(4);return o.readPixels(0,0,1,1,o.RGBA,o.FLOAT,i),o.getError()===o.NO_ERROR?i[0]??0:null}function Ky(o){if(!o.getExtension("OES_texture_float_linear"))throw Error("This device's graphics chip cannot smooth 32-bit float textures (missing OES_texture_float_linear), which the terrain needs. Try another browser or device, or turn on hardware acceleration.");let i=[Zb(o,"RG32F",o.RG32F),Zb(o,"RGBA32F",o.RGBA32F)],c=i.filter((u)=>!u.passed).map((u)=>u.format);if(c.length>0)throw Error(`This device's graphics chip cannot draw into ${c.join(" and ")} textures, which the terrain needs (checked by drawing into one). Try another browser or device, or turn on hardware acceleration.`);return i}function jy(o){let i=(u)=>o.some((D)=>D.format===u&&D.passed),c=new Set(["rgba8"]);if(i("RGBA16F"))c.add("rgba16f");if(i("RGBA32F"))c.add("rgba32f");return c}function _y(o){let i=o.getExtension("WEBGL_debug_renderer_info");return String(o.getParameter(i?i.UNMASKED_RENDERER_WEBGL:o.RENDERER))}function sE(o){let i=Object.fromEntries(Oy.map((A)=>[A,o.getExtension(A)!==null])),c=[...Ky(o),Zb(o,"RGBA16F",o.RGBA16F)],u=kb(),D=jy(c);return{accumulation:u.accumulation??Yy.find((A)=>D.has(A))??"rgba8",accumulationForced:u.accumulation!==void 0,probes:c,extensions:i,gpu:_y(o),surfaceFormat:D.has("rgba16f")?o.RGBA16F:o.RGBA32F,deviceClass:Wb(),simulateStillMemoryFailure:u.simulateStillMemoryFailure}}function Vy(o){let i=(u)=>typeof u==="number"?[u]:u,c=(u)=>typeof u==="number"?u:u[0]??0;return new Map([[o.FLOAT,(u,D)=>o.uniform1f(u,c(D))],[o.FLOAT_VEC2,(u,D)=>o.uniform2fv(u,i(D))],[o.FLOAT_VEC3,(u,D)=>o.uniform3fv(u,i(D))],[o.FLOAT_VEC4,(u,D)=>o.uniform4fv(u,i(D))],[o.UNSIGNED_INT,(u,D)=>o.uniform1ui(u,c(D))],[o.INT,(u,D)=>o.uniform1i(u,c(D))],[o.BOOL,(u,D)=>o.uniform1i(u,c(D))],[o.SAMPLER_2D,(u,D)=>o.uniform1i(u,c(D))],[o.SAMPLER_3D,(u,D)=>o.uniform1i(u,c(D))],[o.SAMPLER_CUBE,(u,D)=>o.uniform1i(u,c(D))]])}function cE(o,i,c,u){let D=o.createShader(i);if(!D)throw Error(`Cannot create the ${u} shader.`);return o.shaderSource(D,c),o.compileShader(D),D}function Zy(o,i,c,u){let D=c.find((h)=>!o.getShaderParameter(h,o.COMPILE_STATUS));if(D)return Error(`${u} shader: ${o.getShaderInfoLog(D)??"unknown error"}`);return Error(`${u} program: ${o.getProgramInfoLog(i)??"unknown error"}`)}function ky(o,i){let c=Vy(o),u=[],D=o.getProgramParameter(i,o.ACTIVE_UNIFORMS);for(let h=0;h<D;h++){let A=o.getActiveUniform(i,h),B=A&&o.getUniformLocation(i,A.name),L=A&&c.get(A.type);if(!A||!B||!L)continue;u.push({name:A.name.replace(/\[0\]$/,""),location:B,set:L})}return u}function Ka(o,i,c){let u=o.getExtension("KHR_parallel_shader_compile"),D=o.createProgram(),h=[cE(o,o.VERTEX_SHADER,`#version 300 es

void main(){
  gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);
}`,c),cE(o,o.FRAGMENT_SHADER,`#version 300 es
`+i,c)];for(let L of h)o.attachShader(D,L);o.linkProgram(D);let A=null,B=()=>{if(A)return A;if(!o.getProgramParameter(D,o.LINK_STATUS))throw Zy(o,D,h,c);for(let L of h)o.deleteShader(L);return A=ky(o,D),A};return{isReady(){if(!A&&u&&!o.getProgramParameter(D,u.COMPLETION_STATUS_KHR))return!1;return B(),!0},use(L){let y=B();o.useProgram(D);for(let{name:S,location:R,set:I}of y){let H=L[S];if(H===void 0)throw Error(`${c} program: missing uniform ${S}`);I(R,H)}}}}function Ra(o){o.drawArrays(o.TRIANGLES,0,3)}class xn extends Error{framebufferStatus;glError;constructor(o,i){super(`The GPU could not set up a render target (framebuffer status 0x${o.toString(16)}, GL error 0x${i.toString(16)}).`);this.framebufferStatus=o;this.glError=i;this.name="GpuAllocationError"}}function Wy(o){while(o.getError()!==o.NO_ERROR);}function eS(o,i){return 1+Math.floor(Math.log2(Math.max(o,i)))}function Ul(o,i){let c=o.createTexture(),u=i.repeat?o.REPEAT:o.CLAMP_TO_EDGE,D=i.mipmaps?eS(i.width,i.height):1;o.bindTexture(o.TEXTURE_2D,c),Wy(o),o.texStorage2D(o.TEXTURE_2D,D,i.internalFormat,i.width,i.height);let h=o.getError();if(h===o.OUT_OF_MEMORY)throw o.deleteTexture(c),new xn(0,h);return o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,i.mipmaps?o.LINEAR_MIPMAP_LINEAR:o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,u),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,u),c}function _o(o,i){let c=o.createFramebuffer();o.bindFramebuffer(o.FRAMEBUFFER,c),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,i,0);let u=o.checkFramebufferStatus(o.FRAMEBUFFER);if(o.bindFramebuffer(o.FRAMEBUFFER,null),u!==o.FRAMEBUFFER_COMPLETE)throw o.deleteFramebuffer(c),new xn(u,o.getError());return c}function ht(o,i,c,u){o.activeTexture(o.TEXTURE0+i),o.bindTexture(c,u)}function ef(o,i,c){let u=Ul(o,{internalFormat:i,width:c,height:c,repeat:!0});return{texture:u,framebuffer:_o(o,u)}}function aD(o,i){o.deleteTexture(i.texture),o.deleteFramebuffer(i.framebuffer)}var uE=256;function rd(o,i,c){o.bindFramebuffer(o.FRAMEBUFFER,i),o.viewport(0,0,c,c),o.enable(o.SCISSOR_TEST);for(let u=0;u<c;u+=uE)o.scissor(0,u,c,uE),Ra(o),o.flush();o.disable(o.SCISSOR_TEST),o.bindFramebuffer(o.FRAMEBUFFER,null)}var Ws={motion:0,preview:1,final:2};class tf{gl;capabilities;constructor(o,i){this.gl=o;this.capabilities=i}create(o,i){let c=this.gl,u=[];try{for(let A=0;A<2;A++)u.push(Ul(c,{internalFormat:iE(c,this.capabilities.accumulation),width:o,height:i,mipmaps:!0}));let[D,h]=u;return{width:o,height:i,textures:[D,h],framebuffers:[_o(c,D),_o(c,h)],samples:0}}catch(D){for(let h of u)c.deleteTexture(h);throw D}}createStill(o,i){let c=this.gl;if(this.capabilities.simulateStillMemoryFailure)throw new xn(0,c.OUT_OF_MEMORY);let u=this.create(o,i),D=u;try{let h=Ul(c,{internalFormat:c.RGBA8,width:o,height:i}),A={texture:h,framebuffer:this.framebufferOrDispose(h)};return D={...u,readback:A},this.commitMemory([...u.framebuffers,A.framebuffer]),D}catch(h){throw this.dispose(D),h}}dispose(o){for(let i of o.textures)this.gl.deleteTexture(i);for(let i of o.framebuffers)this.gl.deleteFramebuffer(i);if(o.readback)aD(this.gl,o.readback)}framebufferOrDispose(o){try{return _o(this.gl,o)}catch(i){throw this.gl.deleteTexture(o),i}}commitMemory(o){let i=this.gl;for(let c of o)i.bindFramebuffer(i.FRAMEBUFFER,c),i.clearColor(0,0,0,0),i.clear(i.COLOR_BUFFER_BIT);if(i.bindFramebuffer(i.FRAMEBUFFER,null),i.getError()===i.OUT_OF_MEMORY)throw new xn(0,i.OUT_OF_MEMORY)}}var tS=23.4392911,pE=tS*ol,$E=Math.sin(pE),aS=Math.cos(pE),lS=0.000001,af=Math.PI*2;function oS(o){return(o%af+af)%af}function DE(o){return Math.max(-1,Math.min(1,o))}function hE(o){let i=Math.max(-90,Math.min(90,o.latDeg))*ol,c=Math.sin(i),u=Math.cos(i),D=o.isMoonlight?-1:1,h=o.emitterDir[0]*D,A=o.emitterDir[1]*D,B=o.emitterDir[2]*D,L=DE(c*A+u*B),y=Math.asin(DE(L/$E)),S=Math.asin($E*Math.sin(y)),R=Math.atan2(aS*Math.sin(y),Math.cos(y)),I=u*A-c*B,H=-h,N=Math.hypot(I,H)>lS?Math.atan2(H,I):0,M=oS(R+N),g=Math.cos(M),Y=Math.sin(M);return{east:[-Y,0,g],up:[g*u,c,Y*u],north:[-g*c,u,-Y*c],localSiderealRad:M,solarDeclinationRad:S}}var bE=[0.045,0.02],nS=(()=>{let[o,i]=bE,c=Math.hypot(o,i);return[o/c,i/c]})(),rS=0.004,iS=0.14,dS=1.6,sS=1.1,cS=0.85;function fE({scene:o,time:i}){let[c,u]=o.cloudShift,[D,h]=bE;return{fogWind:nS,cloudShift:[c+D*i,u+h*i],cloudTime:i,cloudEvolve:rS*i,fogPhase:iS*i,windPhase:dS*i}}function BE(o,i,c){let u=s8(o,i.sunDir,c);if(!u)return{emitter:[0.5,0.5],shaft:[0,0,0]};let D=Math.min(u[0],u[1],1-u[0],1-u[1]),h=Math.min(1,Math.max(0,(D+0.03)*8)),A=1-i.cloudSystem.sunDiffusion*cS,B=h*i.haze*i.haloStrength*A*sS;return{emitter:u,shaft:i.sunColor.map((L)=>Math.sqrt(L)*B)}}var ec=128,AE="p18c3EKaGYREJocMy1n6Ad6fXgdu3BG6/QWz3xjHA3M7hRlWNHKaSiKDE9V5VQjoSQx2tzwH7YIRlLdpM45VffUD5G+zLfRzAqe/bjiy+2SY7UPPmuNVJdY5mQ2FyRiNCDzF8i0JRWoN1yj9AIVC9ppn5aWHDGDKF9yGaD2u84sH7ciTDLTrWZ34T63sHbVohRjotyupOtRVi81iToev757gabfmDNqvaL3nmB3hpG+z9ivfZJ29SdxW9QBH774nRJa8UN4LxFDrhx3zC3dC0gFwKKkIb5L0AHdUse8/V9S1YxtLtH/3m8R+Xbhy4hPHSoIDQMXhM41yuQ7vlskYcLpJeDH+aSrTBMZmNHeNS9E6rVGA+WSSHXQtnjfrJGYtTg7TKI5Dfiv3AE5sMbqGGTqBlxxNyxltsCF9pc1vDJ/WdBqHOmqQrik+zFis4Ictuo7dWvA1tEmjy+gpZad6JuaCoeBm1h9SMOoXnjaUWqch7c52IGqz/CigTtElW0XTlR+vWsGCP652H5TYCOUsmfUhyD8WzE7vuOMLf6fXkcu5d6hT+sJd0JA7pcf+RmDtwljXrux6M/+MPOVgKa6I6loy+8ul8BPRZOR5mUgdw1j2PhfEhBTNei9jEoLFBPyXTDTKApI8p71xjUfwwSXZcb02n1HwkUoEXOk6dKmC5DP3hNoDnhzkjUzuvUOpYLoOeWWT5aB2AKZBZcL0RxdYB+cylBhwBqoaUeF/GI0F2CmgCUJrD5XUWgXEmxP6UTsdw68JYSVNhEKhF7YF+GaWDqR7sUybY98d97ebS9w5a7wR73Ms/V0M0xrbrglrS/oGhWIRudYUo9mCxJEU+wSzaBNeO/BOymET1S1wGPx/zlXasgpZMbbfgxmRUyB2t/9thkfwtuE9l+x0si3TVbCVas17+443uiGh4WpK0Hu41WuBR53md7bbIf5uM9mDK8/rMmLlJ/08qVSNPOUbi7Ae2F2QqVG6f+tnlzhbgs2OoTvU8o0rej5mtzUb3ma/UZwpw6fPi3Uy+Jm2WqOKTjMco0Eq/ovRHV43/NSsM8+WOqkc1WErg8dlKb4IZ+92OPZJGrYr0130S3cxuB2UNgSP9RDfijfGA16WwVCQxUOpckuK1Q91yQSBwA9uyF/0Up18P8Id3hKbLkiy+yDnMhlYsiRFq1f5yCLsdlSmK0Hsdt5PcBAluqgIej3xAN7HlfJw432/O3DumMZqBX7oYw3eT8KRA6JPEd1K+5VAph29DIXkUpoDw4GpDfCC2WLuVqIwYMwXVPWpNON7DO9dF+gJtR/ARqqSZ+012KwpfwzQKuUF9myHQuXCdweIwG6r1uxoynXmApSnS4kG+bqE0hyPOPyd4UXtaVHRIoTALGMRuFADnhlSqQlMJLJHnhy6iyl89jRyzPOwd4oZXMiB41/SoTJl73RCG+ZgsToRpcAk57tDrHKaHW2LGkWyKKJ5y1f7m33xLlLSIZpb+0agvjpktYlUMc+sXBju01E6mAJIfQyZG8E5bxXj0JtEbQ+hZL0Gsy5hlcwbj7PiZ0qme+U4iMpj1/OCuuiL2nL3O1fwrGcStd9AZCE5163mMBJMjyRyscsYqN2WK9CLU/11RYdqGn7+LOe3TMn3mtZovzWWJWk9Al/ZFrVDdgeFHeNwkP8Uo9u5C3kpkmOiG+Fg+IrENvVegdy5WTJlHMXhNvZH2nkdh8UCfDP+QwuX9hnSWKgn6kKRMBZmOVoRLMGD0gE+151WgwyPxJ0ERnCZ+KrbOvQKR4cwWb5uRgHGli3kCtuW0gBbhzzfCVx1OQH5TOCF1ablu4px9qPiu8+nVwDUTXZAI2KY2PxFuy2Ar8YvHbJS06NIJYn+wHqtKo5gsBmRWfNB6VC12V6ndS61PowF+Xe7HrBxzeCXxe6jYhmccbxMHusuq/5M5n+9Hs5nAHu1WpTlt/5/E/Km42YbqMpar0s1wabYFn6iK8PpkX0ZrA0xd0sknzwMXylPOGvzM5sgwuGE9TRRrwLNbvUVSnfnlW4pEe2yCUSUD/RIzwCA5TLJc6EYbpwNiSDdyV3mcMtKmQ9e90elKwN6QYfYUOcrhvqRxnXUF2wmWfaNUzPARxrObSBSBc88kSV/NuxwPY4o82Z5IU/FaO+yUh6oWMlk9bfNFf9XzN6Rfe+VF8SCuO1dqwVvwBd1ieQ8WI2g0EAL+oa9ZZh15ifZXJ9v7VO7ngpSudcp8EW4802GCqEjtzNr28N/C4xW/q8juAo4q8cVazUFYEWFuduoOwrtm9+J+6I12HmgZrRX2b5Osw35e8IIoN+P+TKYQhSL0D/lJ5o6U5FmsYMxrRzFCbHaJkhlDTeO0Eah7lsnnhC01wdprlrHPd1OLs9TqIE1vBqXJT1q3Y80gF3FdzJrGLA6/FOQ4RqjUSfltNNzSuJs+ZNl7Vmm4baa6jeTDWfSd60UcCpUBruPQeIp9xhxB4fbXqAa51W5Pg9iuAXVdvRlB7Z12ocI6yzcBXRP+mk/WXON+ql/5FEf5y2Q2MNM8XQ0/ibgmhp1owD0txJqzAXxQtrJff4e1AzqqhGS4seY1Xtmzgh49jmJyj5iGTKfFVTFJnwGQdF/TRLDI/lNnS6+Q1zLseSAYvMUr4RJzaTwK5dByzBskSB17aiB5Vu/KqOC/EkbwWypQ5fF5J8ritCi5QQ50xjAmWmwewc+qH0hXcGHTH828bUlg2c/i/pKsIt1Wa4HTatlyFQ9/CVQDV8q5RmoRMBcrgHwmXr0u4vRgKNF3b2MKxr1eaZry3/mGNqF6h89lhfGLVbLCWyVNVnEGHjhqkXH3VDAHEctkxpP4TcSoF/vJNN6FFw9GL/pFC9Pv5ZYbzD9DMdU92YV6Zfcoxe0zQVrUunFm98ZoSlg4y8VlOeEOp0oiW+dv4Oq+Ee4lDHuhybTcFUgqAhR5zsC8BquVv6ewF8y2lQFPLNYlQNrofdyS9upc5LruB/mga38VAOG9BGkMYzUX6T6ebTMkW/UszyTVPi6be+GWHeyZvZ9Ia3chkugOdeMt9EzVABBbedbppPTQw1WMMpu2g2axPVqKr7gBfS7FtZjNs9vB4BW0WwOnULouzXfx2ghdrdflnM1DWxH5YYZu4ztIXP+MrJSC7wynB79QzJg2UgKazyavl8naYH/AW/rD9BACWIi7VIVhMkENKAg0K4BRtqRDNRH8Qa8Hux4GClHcK6EzPSMJzz5HC90q/Z+tEaEuU98PbJVGXNHqjLoSQLwIZLrxRXoSbL/fBeQYYRDlq/8TOItw+qH16kBmfJEoWTRrEjE4I3Uge9ahwHQqxN2oMnsINIy6q7MPlq2mjC9aIqq5kS/ey30a63igUySMf6hIjm2cJ8xaVWQrWK/8J4L/R1ltg/ber2H4sGRIV8D5Df9IdEBnsz6ltt6WYGWsnelQl0wqo0gy10wqskK+RvVM40Yy4QUSrYhOstlLnTEDTWCGWURQypmFuG4bE6E9r8vi12xc45NCZLbFeZEg1Ih8TJ+mgCt3J5EIV3GCtxabMZ/7l0Yw4DmyDziAk6A3VyPwTZQmK1HCWFNFEDM66aVFl2rbe1KgDZhIMwYxCveVswZt95oPneUB9dq5E+jcLkHYaRAa9ScXPh8UrLWHfpW45bupnn4ms6qPyzI5CWYVA/iQgX1G99rMrxzpxvJ4pu3E9ZU/zpkDNOM+zp2tx7jD02X3kP8JJoNcyrMmzS6JUPge+4tcM3sl6//a4YuTW/Ch9swjxzeDrrxQZ/+aBI4jPp9mwT2tuNMnDwdfTbcVvF44LQE8ypyCZHsD4OeO3u2KlHQIrhNBX5WjqEXYz3Sbbd9nVe6fqf6VSeK91oIOXBdwCRxjsNQfLoQneZDl3qrK70FiqxgRteqivxoFnXSoASoF75bGzd5KdKhD77cHfFFCaRaxWqsjHRfBIhHvuZrDk0p01cvFnH4vY/uryaLPMAlU5I4r+DGoSlG4l2vBNpqD4c74W+w79cM+3fC7qYc/ivYPc0kRw6X0z5psn3Q+pNC46QU8STeMW2yGWLONvZl1nIzzhV98VIbQK7rjk/3bVXZg/ui2LYBWDbtX3+wNM9797U46lIrpuO41XehI6/G63C9ooHMqyZYAMZjDdCfFIjqzndXFj9hz3G9F4nJRJz8xV6SGjVhJrNMMYsDe0mQYawWZo7cxHvrBMMrok0esAuAzjVqq5Zb7EmQ8gPBU5Idr1Xrn7owbsDcWQbBHjeIxipIB4tCafOClrNDBZ1oklMoEnmWB9E6G1QyDfZXQZgyjRJF5l45id50Q5bnTm76RmYPp/2JuhzzjDP4TukaeC+sAfS+056IcMrjWro258QI4IH2rzdcH6lRkdsS6Yoy72FPt+RCAsMc03gqo4IU3kX5hiNmAdOYEYExnGXktA/rlLdy5CXFTNoWdNH7LOoNwZ3izUj8hciY87CTZs2AANdg/iSVBfO5FKT9GHq9KtetMsMmR9dopUsFrGUmpF3A4E1yPoFLCPU6EKcgmdVqJ1KYMUwC5nK7Mm7zQnZbv23VnigSkHb3haE2vVfZP7R2ngi8O+COQvhfqfDRQnefXT1nHM5UmBOmMrwlU4q5XNQ7cl4xqiFcDGh6IN05F+WmT7N1w9xpfUjXVS3KO6hcAnaX6IOeEzLfecbcl3bTOoUUlNGoJeO0VtqRYvlNDISl+Lx2y56IEvyazguHyxinSAOH+shZ0SxPZ/AXjP1kIu0xac58U7RyKMVKIokKxSv+y6PoM6z6hG7uYOCpFEF5Ha35FYvAduayPdBLg8CXbiruGDmkUCyoG5RvsonsHJPzyUsMW8xz8JMhWzgY7Qex9Sll7hFblm8dv30wxnbrtkEPZBnuLFbXRhlgsS+e/ifnxTZoqD0NtdoKr3NIB7+Vx1jkpQ7uGJ7jCXm5YemQUxiDA057DV0+zwuOO3/L55nchknL7ABPm/UVj+wKW/NFxn6T0wqIvevLNPQJZEvSfD4ksW/1ObwARrX/gbxUjWlHnrwyfcb/M6ZH8RWuPBxc25PkRatsxq55julO32Y/j3hWtRqA65tvijzjltSoOHENiR5IkjS/WD3Wl/sVPtazc+C7ku/C3CW4S6H0BWsrUAxoKaE3Z9UoeMZhpTS4I6wHWeBHb/gYQ2CEvCffmw+/aOaN1BinV4XQawybQc0g4sYKUt6rRgaJzAyaaOCGnMwvfSHOggg/H/E2wR6ABrnZDp3SR9spXv8ewFcaL1/f9E/YtP5j1Hb2imgtUa5sJZpFL2IgPGydiupzHsNVtf+jyPKzXH+7jEGgTSrTceCIavwzph/IV595BOdIp3Uy91CoCDNTgCXtmDDirirwb6o1gPpzkRdt2mDtelTPKU77AGnDoVX7luRhoQFt06b0S2wy9xdwlr0VzEqlfPeziRd8KJo4ehmqKgWxF8ig3YDyC8L3odmwGFIBOK9i2zOOGXU5kAfYHf0P4xq9+QKWQhDPmb127Y8o36/TmRxbzYizHoHPoP22RcVlF0p9XtgFlFoZsic+8MAlsTwb5acKwXKsSfA3DbgrdtVMtpE9WiuJy6pfiuY0VHueM+kAaslKobzPagPA6kGWzVTmeEUBN8xSiW4PV4f9v9V89w+ae+FHsF4m6ESaU69iN3CJVLPyYC1MGF8CtDxoFzRwwP8FRN5j7j9fFN1vDNaj978ch0m66NNjoMxZnIJOmbsuhWGVNuAVknjbZ0S+EoD9G+q/nBXtHD/JAqv1C95lj9U+JusKWj/2pVCJX+BwNpQg9Y+0ZKMd6D7KLnFBpVgsy0slvwTv1X27askxetbuqRjdJH+m247oxYNP/MST6kyGLK9uFZYqxHmYLoyvPoRWM57H/CQ8igPrfhI09wHea/1Dyusgg8Bbsh+K8pooyDRmewvgcFG6d5xNbMaGLLYcUqeGb9eSHoTcGMgLtx38vGDPUBjrMdW0f5zkCpUd4YyqcfWiaYkWUKYSh/EEkVXHR2vLOha3eEAl154Tflm2CtZg7Z/STLUD60jIWPQm3APocA1jfKVQtSxI37dvxlsWfbEPWKdE1y35TawEXOCkT9yXRLEzh90q/NQgQ6JZ83nF/BPCMu+zYDV48TqhTXwHqip1xJZwTAZhIrFV8sNqBTzSElI0zZw67CjYQ7kpfgyc/45W5WYJ+qltMuREJvakP5AcNXv6iWutIOAIc59gtZHSO7DfEPR0xpRkpSGPMtKWKNd19gRwnRDKbec8hm8HrijNY/QGlWIOg7buF9g/CZctYa1LdQfGmSGqY+WQ1D7qheBADPSIzPpH1441fkv6sWCF6bYe/GfCWHWiYdHfQLYuBb6bKcRTkAtbrcuNaRd2u95WxREwz1qcfLtJzhh9RSPvTooxzlsc/gnVRO6rS/NlPZK8UovhQIMvldAc+MNd734aotJIw6dULZRif6vQbkXiix2k2UH9VdOEKhBqnFcSomG4JawznnkQZsoYupsa3iyYc0KDB6qQDfsYmCPvYoTob0LzhjTcvu9xEOA4yehNAaxlnEfwFT75MJHnNv/BaKEYvG2cPq15NleGDnbCBqTpGjHQF7Zf7sEVUrNFLY8QTrw6dR7xNuZ13QTBJlTvuArL9liEFnG0AUbD9LEhvfgw0X7fV2wbt+4to+VdL3ZHvwHWXMbcMuRNsDhxUKQS1k6qFtF0rxtHgiSdU66HI5tw7CLbvW6N2GavFGyrVBKAylrZJO4G3Y3B6qDMXSaHRsmBqmf/KqQJaat735xzzqjehv9ctIRnFL1Go/s4kBqffz1sL77lkDTom3lbN9tyTY0bSJkCwOhAhtFHDYLI75Fn+KMWj0p4G82E58OMznU4wiaTXADlZaPRPf7CBWD3M9CMO3kIqSnBAFfKKInUlzL2AZJDfsVKZSgSbjH8r+BqFFfcQnqPUNVB+yRiAPNAHmgvBJvaC6TPiyJvXNN43l4nqdwEm0gayGsi2BOYgwPDpelv/T3Yj1wHcZX/qT8JtCVQOucms/BlmidbAUL7HpjxeuC6SZsr8geTaSt72Ee4FFT9mF7oUICf43nxQwfhtUlw47JcnxX4lbneSxmRNbr4mB7BBee7H4WYyjm8glfmjdXAUilG6lk78LUXmQZAwv5QuXjyZaZV965Mvf9G5WQ8C8opr3skqPO1VChq11rjgs9yvmKfBLw+93e4LmevUgdjOyD9hLVWeblO6p8dqGmBxxuzLsUX+zJHG7ukdl0ciaYsDfMyc89VO4Gm1XVRA3sz7KVdOptv3gpP7KcrxA2vQ3blk7t4GZ3VgEzF9KdvD5UcP8Up338ONopuLakZz320UYtjD0zINhrfxBSQL6EZrAyH9zZWf8oUp94Ly4LjvYusz24POs8i3xTKNY3yCOSiSOCGQJRutdiWZC76wzft0lXCitymIbIC9V8Nw/Gk00lsh9oa8Vc0sXiOF22U+V4jphdi9THHaAE06SVWhzLQfexZiAm2Q9Wf7AfTXZIn9pkY5rv2m9tujUN8rvBvRvxd3Ucc1Y/uJGtIk12iGkQr9BJYmMHsZ6dBha5uUcA8Xil0A2juzg1ZfAbpTRV/nmgUfjlkF0eF5HDHK5w+ZhyLuQsrsHbCEcv1IVvhzUszfc/xPYUHrIz9VaiRbLIV32C2LdWf/G2VHWHDUoLuuEtqNNF1Qi5+WQCk9l800AfCfTeZsXfADUSt1ITtOPZ015tOftsvSn0XkPpiAu0ZetaS9bzYnlUmp/QvwYbNrNlQKLD+mtav9l8wkknrhN61L+ZZ98lRQI2kZUaavUALrt6cAmi41lPfRCa+4RHUOfGcSAKpaRhOLsrofCmmFzl1BeKpWQyj1h3otyvAEJ5QiKghywXrL2Sh4FswEsAfU7cEacgep/gDreNRJ8482pwvrQxPgTcbuD2E1EWgJGo8AuaMyQdLKHULxKQRux9aE3dGnxR6meIB/CV95gR1+4hjGsFPjCmicBt/n24/gl3BeSXI7Yo65MGFWgGyRPvOl9q/iyD7g8NglT6FTtl46SfXYfNMbI5S/iB7luqxd8zijzCt5Txsj1zSNb+fdLaHWv9qziOkY/qNyV8ZdOVV+JRxuUFfeN+6jjvcUvNtp8iY/tBoxD4gaqlb1zqu0DGkJOt4MOnLEfk4yO8K0B33pAZMkm0cVbh5DKrzMtmRaCNbEVI7cbNHKu8KyP1rHZRbtT4Pk7TkGM62PcUES2aaCX9I/1mBC7fLKYhuDPQXSh/CEoo+6MIO1XEF4Jq0Cb4aqi/vFabzG1fPZ5cdgT/WLU4ChCOs8IvPM4O8E5BVatlNu5hbpT+CXpOvTF+1jlAq5a39Ntmf9irbQJl1UBXGiLL1ounOA9+Obq1WFKg4ywP7bt16JkCmcwyMadMl+D1hqxa/IqLyTxftRt6VVoHppjrXUrRzk1dBqS9N/jlmjUPeW37TKoc3qwH5La/jBoxi6Ls04V4HTbUQ6ktx9B3BD487Bf0Xb+K7CyqI5DTbc8qHYxDAfgdIbpBdEc7rqz7lLnkZZS2bWxi9MXncivCxSIaiGcFa1IYu5VDzpIK23CztbNuSQ813mmWyIqs2uc9geu+gATDuF4jzvXmKIdHwcskLmlG/apjqd0bAbFXD+BuUb6NIj9Zy+WOTLMyfPIDwbeLGfbLQIUfxznQaqgWgOhfSRJhdtNIcx/64ImKABW5My5BGrn3J+EzloEQpXncd0i9O65YC+mGxlxozWReLn8k8ewFkKeM4wwd772cDLJkQKGfISNexZx1ZEMWnUxKjJrU9/QfbSbYXh9YSnTd0sz/YDe69GDegH9urC2Hesi1XpyZPNJJYn2s7mv5GauxYs3fiH/QyeZ5PNYKkMMH6o9sKu/7ZDzuVI4UE0boM5pdh8rdtNqtKxxJDw+N2z0kQXCSt+L6lDoz6WMxD24j8R929kfqAmyrK4JDrRG3eNIZg5410px5iLt9bpirriQpTxSVgeS2rf8pFe1j/iUgBnM8Sithp9g/argBYuoDJIY75MKFRi9oS6K8Da+5Ik1ghhl42H2xUtnPMYfJtjk3CO6wLjRffgCBx2IVnrAL9vIXymNNKhljUbRynLZIUwG+xglc5HGAMUHo7oivOApO4+kjSGDDKfvbDmT3+fErUquSB/JjNTfVb4wbCNrcnxmb3ekfwrBjBdTCD69IvFeFOwQtpygCxakJdiNnDG9wTzjyz5pl/pfAu4xGvPRqm+oAm4nREzF+68J449yVQjjhn2UQJazEV6T23SH/YY6JUNBfrCdO55aXxuAhqsn/zWSJ4BqVrUOI/jQRxHroMx2QeM2kQPLEBjhyXZ++eFnPplB01uGIsm0HnuU4dj2KsmDV8qkbpey6+nPEnPplTfbFn9XUOzELCAYhFm1XbxS1mFdBYov0lmTIGUrMNm8vsHacutOKQsMl5JZLjvwz3JujPqWiffUZuMonRSPoaTzaq48g7v/KZtxWuUtHlkFc2nPORwaZU7GzbP7ktg0zdjjpTv+OHBNyBXAmWZ8dB73QN9FveJ5hY9RrNDHq6ZPQzjAagLFPuG17fabj9JpJ5SuC2QYUBv1PodtuNYuVzP7RXfBVyVCDuYqL+A1s1c7BHepEhQ/YortgXWSF3ktjDjG8QlV+JESddefEmpkJqrOd5A0fdHdCCK8JX/Koax2MHz6cPbaLMTv+yzyf4owfaUbbMHIa8EdWFP3BRqOAIJMDpS9XBimqtlSjPE3xgBfOeDo71r2s1kRGtQMEX0SqHB+DKnvnAfj4QSsJvnO4ZissBX9a9i2IElP3DquYxXAzqK9lQ+C915so32GaECfcaK9K5hl10NZcLpH0QbeQ+tPJ4KvpZPCN3MxSJS3c3vIMkOo9oQP5uNK3kkvc0i8p0m1wcez4X2zP4TqM96KzSNb1yVDAcx+t+1Wcj/INJpvZqlUhkNwfYmM6KL9xEq9FiOLX/UQ836M1PejxpAZ+7fJxHtByk1K5JjguZuTPJirxvVDv6EuO492TWOMlPlX8mV5xH17CN7L2mauCs1RqXZPuk1wOwmlLGBWEiuBBeSP08tt2j+pO6egeHbb0rjElpIN6j1GKaRh+3TJxvM7pYF8Aq57iGqE8o9lmuFYQnUpTpK56F3rN2JboSje5S0j8h/2DOhGpAAcNl/FUc7V1K2p8Nr5IpokMYTekdnfEC0qsVyIQadAfPGFPzPAJg8kjHEVd46S7QFXugzkvYfemgGIkAcChiDEZax+sb1loKxOmEQAV78A3QXPUL48sA7ZDaQX8M0x7xabp3BupowPYG2WoWdEEeolaY8TTWrhyI426vBTTpFZnzgSGnQNJ6qhcxgOpn2XrKao6ucL2GLGc6+27fOLroSWSagSSXyYEssHPfJbtEY4rnQfIxcZgcsyvWWeXDSrLN5psmr0KT+nCcFq34vk2qOZN6pzuIU6t5JmWu/VigckLkGqI+yZgzdbNApcbvumb5C0NsoF4rdcAPVJDCeadN3Vo2uOKKaAbgkf9Fxx44UgT0K9EHQFrdwKFMjw1glCao9jLav21OoegKkDyhhfcYrChchLUK+ztnxnerNpTzgSBxNtpgfhezOs9RLmSPJc1wGNgkaMQa3kWjD8mMMOC8AJRd24hPGV7djh2CTwmSNMx9wuMIvftKnusv2UP0KceJGNRyDy+fvSdutABelbrkgrNWmnr/sRF3HeMswu5PzG8RtEYL7hfaQWTM8FEHynLZlr4Z26JY0YtMEuweaAo+qP6NAqHyU90kiu550xPlW7v/ULXrmjJswfM5dRlKYSd9zjW2KPvQoAxT+c0o5FrZGKspizyAFtA3ZoOjFF5yCbBmnEvzxkXvWDrQpHzxD6VCG+w62SeQSe+KXK5zogGEOeN7kVyoeSe5gxgvsl+bM1EA+WtNLnmxA/WYQITSsOFXFmnEPbsOdqhgBKVGmzWIAp4wfghb+oYGkFvU7JXH+atI7gp7YrBC6Lk1Zqd2tYpNaOxY3Khrj7QF+CW81p3lP/0fqXxgG5PahRlJ1zJVbdSRaMQXqmLMNLgK1z0h95rTVij7xDvQmFD8p27S6SC85oA/y4/uG+Q0qGDculEsdpTTSexyLJnKP+HCKPq0c+5IauiRRMqqKE/dqiq0CzhVFI5ppt0VhSlpfZ0C8j8TLveaAcoeUPIo21XEcEiHMVW7gjTkAtKxdgq692shwIb8JrkJhVB14wOfavlOiMZmSRS7nwVzHfNgA8Y+kxB+Qo5isSqkDrlih1HKJnIFm/ISvTCqGpHjV/wakE6DZQ3WHqfSGbnaFnfnuxt+R2eEpHfhyixMxDjvlMgb1lHCld2/ckGzd5LBDEd3mjnjrwL1eA/ZXL+MOftQMKJZl+WtFKA8W+ei9y++ROspfBqm3zKy6X9j2U62iTLfeh7aTqr/DdQa8El+0Duh3haB+jfPiUZl74FbyAeFMWi2FefGQFmNxDxdcytVnz9qkv4Q0PAFvUId/3SXWrUHTPwyimwkTqMO4ij1N2XTsOwThRxilMkoq48XckwlpGvgyj0IeTRP4XXNIUDRFJiEVsmVv14OeJEjQcct56ISbLGdWvBqMcR0UJRv3loj/QdotZZLp18gx6MF3CazQdm/oO54M5Wr9S94Dvus4YP2D9cyV7yYLtiNbbehA+QjcNKhY7LfEuyCYc+JWqkUoIQwXqfM/S/ZSmnuP8vzl+a9Eo8jgfDPYsOLAq6TfWKwbSDZDz/kL/zNVvGsEZR7P8nrSCrEB7iLJOOlMMIJrptyw0PtK8QS3n74NnNPn/Bhdx5IAFzXH20GuOebSZIBOLVdxqXiIHReTBrxWTeEyUb1gioPf0KpyDX/H0XEceVS+wPdQW9QnXsVvp5WI64IYH9E9F6zSKUQ9Cln+U4N7TXE/aFkrnGKS6AGcNxQaP8jVpAL+XyWQ9VXBLpF9IYt11GSH3xX5m6yTw+3jNA6fhet95LJh7JQ44REZNQowWrRjSV2BIVCsOc0xJcP4LNkE6s62sDtJl6UCXSwnAXVPiHCepQjvwmx8DiIBt6BbDvZHsSbAtgrb5RDudk4xpvcVQdCfizxArYjwjuHHpzQAa+C1bZmNOQXdp/4hF4ZZuo+DfKs1AKJPCea6GMi9Q6XzTNY2yY8/hOYzySrFIhZ8hhI7ptP984SgKpj1kB2KpbqWI9sTphy2Eu85VfcL4G0lmhErvOG2yZex+dmNLv+nbZY4jNoi7vtIICgWxmDK2+pieK6UZfXWulr1a/2Qbwz4m47IJzIXazrN2kn3cuUs3fMhTRmvaL+xXRCyKVcukzqbwt+t2Cidzi6Vflz5T6gfLDYOcFmK5T0ACiCpflNzCG6CPsdrwD0IIM4FpBs+VgM6tQxDmE8dphOHaHTF0oohw94qPtBFVLF3w11q+++FtApXRLOIEB+FZUpWg9zi1+gFfZS2g+KI0rDELOcOwZUIaJcFudIIl0K3Y4xA3nfKYrCpUnqBtQp8GYDnjG1CsUsYQlxHKG6VG+/7lEcvAWIcN80ncw/iLdk1KjxRrglosocUXLGoOu3APuweFKR5GfP8k0kyoDdrGU2/03VO2RIlOuxd/mKx6b3SuN/wt4k70vLja53Rf28gNuO8lB6/cXgRfeydZXWgK4cZ/jRQJ5oEDv0HpVtxE2N2YHLTZHdVv6TzeyJ3QxB2jGLtHHbYfFBpGSAVeMoSJkKeV/HCeE9a4Wn/o1KGNGFQyrhDLN7A6MxlLgJYS2QBHu2J5EIoft6AzyeLWIJbS62BJ0xTpUJtS1oBeksomgCVy1wFKkriWsPjyvEDTbzR5O5UYWyGP2t0V2C4DedEbAfPOoVaSKFQhWmSzNd/H+eYOEMPJMtrhLCJu0Pvnb5zDDmHp90UZHxL70RKd1cMGrJlF3NN/hFx1vfbemjSvLUn1jJfeS3L1babMRN4a7ZVIrKYvysz2uE2z/Bl1rWOfCr0EDA6Vu7OK3VSepZoGzJLuwRKuhWfESSLLsVU/p65l2pdb7xrtNvviZ+yK0nzxl6R6H+zk9+2Y5K0aZjkxNds0SM9zPUrAHYRWV+tJH2qRDpdCSeY7ogfRM9iR7Faz8g6BNCZx6IyKUg8hOOPx557kEgdhM+9B5V7X8gthOPeB6X4oMgmQDyex5kgbAg5AFapXbFlTG55AFz2apqvihFyQiTLVo6ApXiYvUGb5ZQt/THJmwUvSFc9QR6PR/YOaB821gOvoIhXXiez+0FQHUhT7g+74IS24/2rdRU/bMShbBumfjATt8SQoBZuXH/wZYS1qC/jVzCpZIS0Upy58lIvV0IaEnMdFDBo/sHzEB6vIvVQmAI1m0hovhLM48E2Ilt+0zdhKb5UzGwjB/oO9oJNoxXr4TpnTdws5r+t1DtwwomyaJmR+W69hM1VZjXv9+fhQTAVaU2bEsomwF6OJfuUdophgGbcLLql9MppQFgOK1tUd4p5gJ0OK1l8aEpYQz8OLXzqNwp6BFBijLelk/9NhPnoPaHScheiRHN6VakNbUinA/NHnjDEUTYV8CDY6Vx4wLZQWQNxOYpVxeKcypkj/tyL+8Sky5QjcetJWgSWDX6atgf5rIG6sBmzeJhJcwGOrlc0jn1JV8GOe5Ng+fTJfkGOnqcTdf/Jb8EOoaw1ZN6JY0SOoadadBVu24SqyRnt3wfPK0S6DfAcKEfgPYS01vtZ7Y+XqHtbZktqxTvI7NFv5gv9qyBRtBr3MACpuE+rE2FsM5zqOEfb/yDPet5siaaQ452T8+DO5EgRaW7fmWgd+YgplSLxnexasggnVR4i7lk7rAgul2LRXzH9VEgZ+fJRW7EW7Mg8Jom9VzGhtiZUcByz1t+qiXxQmXFSnSQQqwof+vUGoPLBP93Sc2XEPthG3nJUB+UCKM0SfN7VBzXBeMiQF4EgbZHCNGcvI0J1Fy3Df4rnF8OtPSJCvlI1vAORcR8CtdGnuAOj0GzCsVGmdIOhkFxCtOf4moPl0GsA1beo/8I4T11A6yAPesIRiv5BOUsnf4GVJPeC60r4rsAhtxNB5AyT7U9YdaMMlx8KInlpglu2Pq8fuiQJLDQlnDAY5z/uNo58mCiLVIZ9kty7THQZMEZ79hMb8lcLZMZM7KVaOq4Lf0ZM1b40GvzLdwZM1XJ95nnLVYZM7nZ7YO+LZIZM4BQyJLmSdUZonXhrYFilE4Zw3HVtDGD75kZY/81wG6ju/ho4aAcsgrnvdukzUsx8JA7YihRE8RpOw/sNYxJEXcpVJQVxup14GQ0x6IVfqRFhq80fKYVOeOxbMWAWfcVOVyWbYXBrnwVOYhdo3PypmgVOYHCp/qMWXEVOWD0dLdi06kVXzHCZY8zvV4VzDS314Q2SYwVXNJNbz3IllkU8iNCeg8oh/FGb51OZzoGcb5atxKmdtSqWfyFt10l96zG5YvRrXAzig23ptqII75V4AP1bVXHJO2Gnw3cTKLTJI7eqQ3QS+ZkJJfdvw3nS4q+JN+yYQ10Sq/RJKHGiw3NSemMJPS5fA37s1DxI5xK8w1r7qbhI/l4uwao2HomqdiLYszelMRWeL8s+RmGtfeT4SKA6MpE8CGXCM1KoMh+GzpkCUgf3Fi/SCh5AUNp+pA7xieUDd+bX8JQeCj+Aj91y0597SijAj/up09wrijOAT95nk7syijpAT9++E7cqiibAT9snE3epCh5Aspt24p1rCdZAr5ko0GRKPhVD+1JdDixClKpOOYB2Y9ByeImXUMUok8slgGJN997LuhzANVT66K8gvOaEfyX5VXxmdEvEXKeTOq0RHQwEfE8votn5LovEbc8W8aSdc4vEfs8fZdh/dcvEZA8f5xj4LUwEW48W/h4xtsvEYk9WtaVQqkvEeU6ks99lTLUEeXCNp2Gs8oEnukqcf0Ya6EkYa4Lm3PNr3raxXH/YcBus0WpF5VAqWuSJN0xYbN6OmnLhR+4XKjnu1/UfR+L+c+qg9perh+TUqX7b9qC+B+2UoLCkVu46h+qUoa+9lvauR+PUpe86YPXtR+RUrH5x3Duuh+E/mHDULz6Rx/wUbVyS4Bg4x9oMfdaw4HVRo3LTLr0flXqOQLtLWANPKgdTOoR1lXzZN8s9RF6UcoCRM4irAw11nQJQIUi8Qs1yVoAQGoimww10O8JhV8imww1Z94J8WYi1ww1xHQJ0GYiqAw1/3QJ0V8ipAw1Z+cJfWAirAw131YJ05UiaQyodNsKi/QhrQPFRNuWfBs+mRK5LvCAOhPOIr+DpVOL9bh/4c6LoShpjsUgtYnDRK/9cZzviN9Rw51G/5PcWK1Gl2uq3Zq77ErI84FHcMJBsNJLwq5HiJ9Bq+hLoWtHju1BsXpLzGxHweNBfvVLlM9HocNBmuZKkWmctXdAr3/ZjDXCYqIuZtKQ7HSnDFG24mbzU6VjBp3lcadIEGTeG8pFmiRYBzP3fr4EOHxMCF7YlzoauixmFI5y5mMbtizIFIDD/EkbeCyPE3VYt6Ib3CztE4zkcfQb1Cx5E8uA+NgbnSzcE5nliq0bmyywE8By/YUb7yzUE3jN+Egb6Cz2E1m36k4aykS3FD5UJ4v+zSqKCb4m5XraViqOX/+WuEF2qgpp6sd2tF5B45r+zqPvfyoOx1V76Eux+C4GrYVQePZn4y4FiOZT1GKy4S4G+lOQZJ94Wi4GmVO/YbiUWi4GslPIYYX7Wi4G8VOF7WzaWi4GrFNpuIdasi4GwYfLZ6FG4y4GgP+S4H34oMuzYhlyP6vUcZM8wRyqyArXMuYnjvox1oc3nkrYE6UiT2MTbTu74mqG26cFyDehWsg50+wDmzenXLo5pMUH/jedg9E5drwBzDf/qM45fOkA/Dffv4k5efMCwDenw3w51WMDojeS5bw54XoC+jeO6WQ5qU8AfM2Qb5yxOGoAUytrCO80v5ruXiBJ/AuNSWz2QbJ4Wc8GT71e8hK8IYzsc8+GtCnUkBZPoPJAI5Jr2xZ46plnI75Lhhbad+1nI5dLbRbDYJbfI+9MtRaFYuKuI4tMcxadZOSsI5ZLdRbYZZ+6I8ZMzhZ/YZXLI6hLyBbXo33xI+SzNxbC8FfRI8Grh9iXR37eVAHagZ+1XdHrMYGXURmDpOpwmyKuRnz8ZTG9CeA27apZ+7IzCmG3/FCFuSeLDkSkcubMsCeUDkS4d87qrSfoDkSkhG2U2ifCDkRpodau8CfHDkRs4LbtkSf5DkTvkHf6sSfzDkSK5mWedSdTDs5tllb8ZidIDnyZ8kLmG17QEKkrkrs5EeIscq8AvyLyxTtmKscUed5b0wCoU5VsRZ11AYgkcc2a1nYvEOw91FT8u9wwEF499FTRh/UwEIU9VHu1aNYwEPM9VHmX97wwEFw9flT/ks0wEF09rVWJcakwEGQ9VKbTa7QwEO89r/+TQ7owENWhi9qr4jBcEHW9MrFp8Up1+WXJTogYmlXcZKcL4bNJivE+ny2PxT/kJvnIF07B10bngh9M46TFYZ1vsR97WZL5gaBsvh+oWd2iY8rznB/8WMevY8+l5R9X0njnw5bbqx92WaeH0m7oxh/aWeS/gunFeR/uWNmPvlyDxh9f2oawdT3GXx9tuIzSpU/5hCCPxBOoIX2k8M1D+Xs21pAj+gLYXrgN6WkdgrcRXayD8mcxohFZxJAGQoki4QA1mM0IQLci4QA16W8IQL8ijwI1wYgIQJEigAQ1towIQIgiaQM1vekIQPMingA1mbYIQJ8ilgA1n4MIQHMi1wM153sI9k4i8AOA6UYI/D0klgPdP9NhNNZF5g80YrYmjRNMclmbd6kvhMtMsfJW0p13NNogtJD2bLE58mi090p8wPRGaeyjyUp4tIpGzoCU+UrVdNxGcJ/q2kq8/G9G7GWr/Eql74dGmNiwecBKgtZGePtqz0rdYf9GvM6p+ptItGmpmEDFZpS5VTWolcV+ZezKcFqgC6/tiZtZv3GTBtKk67bLEEDRG1P+cSWTB3IqQ+sElEJcCMgq3ZsafizRE6xXidYbhCxjE9NW/58buixmE7JXpuwatCxmE41Yx5oaziy+E9NWyW8aYixWE/2xX+sajyyuE4m4ddcaaCxVE+GL8k8b3SykE9uHzPMaUiyxFII1vvVReyZtA68n9NlTdUBlK4X1v2Dnkwqr4DfVpPyIyrBuxu19S4cOVMvmWZNs3S4LqLxO2YzvmS4LZddN7Z7ggy4LZclNfsLxqS4L4nahWnyVbS4LoPqFzeeQai4LlspQ4HLzWC4LmVCP24LFYy4LzHGygutEcS4LY3fT5ZJE4aonjBnfwkH+zYE9pxy6/QrUonEnibYyxkNif7hKE2QiU+MTozbVrflzP6UDwzed8WE5bvwEqjdssOA5eq0DdzfB/pY5iPQAmzdy1Ic5TvYA4Tfzr905s0kEpTfbwqg5ZrkDmjfNouY577AE9Demfb0591QAX777qo65OaQAYshXCGbYO5VXqB9mTQuM4S59lFU63KkESWrsoBL1IW3D3aI6gSlqvRZjMJG9I4T/UBa+f+ecI3xYxxaCwJLpI2DQURZu0a7cI1/RURbtY72rI45JxBaDW3fsI758UhZz54b4I4BLvRaBZLp5I0hxuBbnXJ+MI9KSNxZa0Uj4I4fxL539xHax8giE3JjptVdry0as6BmCV/HVfCKIzlaZ5D6OCfK5l/9W5p3aCvBL0nKxjifUDkXOtOJF+ShVDkXHmPWpjShWDkV0uIzkrieWDs1p2KlllyfSDlGYZvjIkidWDkXTqedo+yfZDlrKnNVYkyfPDkXqrHjjnSfqDnvDQnC5G39GEFsr0HE4EcQt95gB8CJsxT2ZKrAUuk4wqwCFJ7BzXtNFAoskQ31Yr2gvEOs7blStkl8wEJ101aXzcIYwEEPet+x/o/kwEEOAyFb0Qn8xEP875auMzOEwEEProta/mHAwEI87pk2W94AwEO47c/+Du2swEEzCgWyzVJPeENaPNuanib1J7bBeiHIYPb5aircL/cpfikD713LowF/7S8kwF3ix0G6qxR+K6KHHXJzC+h/fd/KPW7s4Zh6y41i+fGQ4mR7FWNidaP44eR6g4LdTe75Nah4+dLWJq2U4fh5g8sJT3LZ2xR8/sORprcRNpB9azZX2Ytk6ox7mMapfSq5l0CD5bBOaIc5F36vXfKI14VAjcQfpnmcNkz8deNYRleSl9FEx6RH6ONYFQ3si4ACEOMUHQs0i6QCNzT4Intki+AjSbD4Ghb4ipgO40VwIj+whoAj3xKQC8Vgi2Qj7sT0GoHsiXgDrY9UHU4sifQPaOOYGQbIijwj9ZMkEduok8wt7UZw6xVV48wSRUmcmyhNlqIS93DRTxyazW/CjLblWf0AgkL5fh090mmK49Y1KqmpQiqVlsYFMo+FTfvtsSZOvhE/xtOBwRuhd3Yk/6XIvy2jdizCBXtxHy3G8jEttzoviRMv2nDONcqPGRPTQY460bqCC3XK8U9JDgZ07u4KYxjO2BtaD4jShvCr/DeRJ9ZPWEEuVG62E9XXUCIpCbfYEwWTgCKAqu+IazixVE8kuuuQa9izYFP12Jb8WrCzHFFvLJYwWmizIFJMva6kWnEmuFD67VNIWkS2ZFO8vneQWWC6uE4FM4bwb/SyXE6Yu7lAa+yxNFO4vlrEW9lTSFENc4ozuXySwD2c/gcadiLZ0LUGlZPd4zwNJMZVPzazdJI3TqXRI0fUOqz6FptyXdfgOks5Wc5k8YbU2kepaivE84nc3rGTqVKt09U/MI/zCfPFemXPwI7Jn+a4/fGC2I3i8/WyVK7EOWD6DYeF2VrwOfMytY8aHpF54I9lopitx/qcnbxmkQvuS0etNbhw6XQPB6tInuTlc6qTD4iF7E1ydOVIT8jZ+ZZFWcf0MajjUXkV4Oq8K7cGLCM5qQtQDdLSVB/zXQn8E0T6gCbWFWzYA0yrhBqRK53oIV+DIAOxC1aIFT+zSZ9ml7MoMsjjVk0XeOpAK6D3XAvPBN4YL5ZK/BNdFyn3Ca1IcqArbrO/OoXtSjnEL2pkjbxJlsP41vu585CqatxbGMOWzI0rosRaftuslx4NLHt1T9achm75PHme/Up4htfeKHuN810LflWqlgVHEOY7HL9aLHqNOgpZhN4nDPhZ+MYxtI5tN+RZv854lV3a1Hm64SJJZ68ZNM2OFU530MwHdhDjIjVswfkol+xk+6K2CRr6N8ECJUdZtCbRjzIha26NMAdGWwIpaKILZA5hi4Kpsny2AEeR7Mtuh7C2IEchZMmfBUi5kEagg9T63Hv14El+fRL5z/i3DEfIf2nSdtVP7A0q223uNKL9dALHW8JxRiy7eEawgc7PZG+y7D45aqCm38HYk+rkI5ZFmtcpOKv0U1VcpuQKiJpRKHqU+Bf8kcPGBYDFzBvnHNU9v/UMuDvhBuWTGSWD/DoJA0mPycpPgDpfvsY7qcslWDs+SYavrId1rDjiRW9tupblXCuokzpbA4jBfBs2rNoTHbkQvDtD+pmN++EGZB32iOW4o1XfpTpcJX6ZFmG3BOdgJmmujXXg2n9xy9cZ657z2gt5zTZU8uR6n7tg+k2vjqx68jtV6yo8B2IgosJLJU7YKq0Mo0kmtbz8CxSpFs4jmcEUK0k+3f/KnyOgKsidAgPo0Y4ZAaR56o/JDZ+pR4h76jWTCfD8GySq+aeJZ9UnNrvxDuRHNcULjzxLfVRunWoIi8gHA5K4JhkMdWzsRZjJXF7un0g+KykQWVrIioxCG0VgVpVEjXew7o/AVOWkk93SP57sVfP8j1H5amfsVM6Ak8p0piDgSVCVlSIObU+QVlMSt3xDzqlUWkcMhnRCUPqgW5pgiXuKPUJ4VM8ElkxBehBxkniT4vDGKeSvIi/Yv4XnSPYsgS8di45PVr4fOoNiN6i9j4VD6eJnIfuhJYPQ9d+I38MCgeBxWcbrngKTZNhxVg6I2v2Cl8h3QaIDeXrh/2mXH+ZnQid+5HPa+dtNJJndQyI006rs4gP9z22PPd1e1SPK7dBzx1nutiNRz5jCg0ew6fleRF2Sv8kB2DLNKEqpU7W2U8ia0DXEk/E4DKWlGCICrJWcF3itlCMy3Jp4FtohwDzS03cgHl0vPAl2WwNQEZ+lRC4wyTrgFqU3FCDpTsgVHb7A0A3k+Zy8HomXsAZ4hYdUFbt9XCKZIJrIE3SqDD54ysEUKW/pCAFKpx0cHjbPeBKjszE8An+ddkMNoMYC5DNc7fVKh6USaeMiy+aLL8jvEjq49vYr6N45rxuxfH81M+2ONQ/gxZCG0QuptL/mwIpfhxXHohjvwH3P+lBzueqoa51H8o9jIiOo6yoK7/T61fUqeI7HTMsOC+JA7xG3PV9+Ia7yUH2y57yB791hwKUzBbT4mk75sJM42/prpyyVjqBW++DJjvxTlOlaDHXNUmxjkWvJPHahU4RdNkkGr6Zd+CiqsfMHgkPSCD6FNjT/XfkQcrQ/WZZDORKXdbDSQ3i1oxJEmVg+cXrAYUitoieQaxfmGQWmP7BhRauadG/w9Askl5TfH3Jw6Y5YXv9qk/R+E4V37GNxNpH0dtAVGlvtMjGvRAI7ZKmyPEN02uw3VcC9/EZzScQ2xev8q2wppLr3S504coBBuTCvduBrNcAm8YfQ4V58ptBKBJ1e4zxVZuoINRHLutEck+I7fq9QLVKkvXBK/4A1eti+oCkaHq2aY9Ux4pBFUggvftzGBPw1fl9MMtYBEibIK41KDYOB6M7TiIEOte0u2ofXBZJnviD/8o7jZaTLvhsc0oWJ/ykenGluSce5ZO9Opx1529Viq6yegdcx/+UfhXuzEC4ZKo/o/mvHQqBree85sQQ96OJv1b9qV63QroUPYcPTCXtcrvXsarl/ujC7+rHNO0J/vbsgxU6Y1atMp9nI+0fc4pBnGCXVbmegZ8l4HRiSpTypowVcBSCSOv0kdXNYAwCGV93biNq8CzbmA+gqVITyKEjWQSdYQmB+8AnSqNZj3MNtzAcciXDKGYzaUAryd81++IUaMBzyoToj8w30RkSV+7xBP6jPFDT/VZ8tDIeoEWRyMtPR1HOjCBZ1WwpQmEr5s11Wd8s4uu204yofifcwF3q8bk8riX/kGrJfrQnOs5ThZDMaD/kYsjh1iNnvqvp7ixF/7tDNR3GaM0RtPeWKtHpNj53i14wbE/lDYLVkdzITrs9FfvB3LA2UgrTjiTrk7lc9gkN2DqiOYFH/DkGux4itJAtqVQo1f6zQPZqlYjyrpg0AciE8G1ZEnrGY8/pB0OumANHGfO3vfZyiM9FIUibycTR1qoORQs+Cj0FUBRWcifQSIa/GpQCmc570G00LquzOmRxSVTK8dba2I6KVIBGszGYP4cuKXPOhVmshpAKV0IbEFSG74UbnwW6ct90F71aeHWLv5Jnix2YHJ7XrPSQKqacKj/X+nVvUOwx5bFKbSYAv1sBPEUxbQuQ6fLtFt7CrestQPesUGckoXtf1/2a3mP8IckQnB/Vw8hvKbFXpTDNqJ+GvQfJ0/8As7ceGTq1LdnkUtV7PSjAn3HYXR/0fhfPSeLckJdzrXClLMDpxgFcs2awrOThhEnx1ADp36uSXvNg5jOxvkRXnajLnsTCKZv1Mo2YjupTVZf9xhr0QEf2E7jFcx+JMn8YlpJaQ0FFOa1FrodU6BD7VsLU3Gj//LXhu8NiTtEMdcf8HVLxT/xHgL6akUfSRuumBDrylYE8E2Wxu1Y+SPIJzodIu6N/915yCwf6Tlkf9i1rfhNG+HVsx037DXvWyYLaVBcjDJiPBBfZtnRCZxlPhFvx39lcyq9hbH66hgQLDJNpjUXMqM+HIpqzrMJdmi4xjQqmU3H6CAQ5zZYUmQ2yafGVC0gWEgPbuIZcP7S90xoe1z3ZlujajN54g9pU3LYbMxGddWJbhMmfE/WSzAAHwrUg==";var Tr=128;function HE(o){let i=Uint8Array.from(atob(AE),(u)=>u.charCodeAt(0)),c=Ul(o,{internalFormat:o.R8,width:ec,height:ec,repeat:!0});return o.texSubImage2D(o.TEXTURE_2D,0,0,0,ec,ec,o.RED,o.UNSIGNED_BYTE,i),c}function PE(o,i){let c=o.createTexture();o.bindTexture(o.TEXTURE_3D,c);let u=1+Math.log2(Tr);o.texStorage3D(o.TEXTURE_3D,u,o.RGBA8,Tr,Tr,Tr);for(let h of[o.TEXTURE_WRAP_S,o.TEXTURE_WRAP_T,o.TEXTURE_WRAP_R])o.texParameteri(o.TEXTURE_3D,h,o.REPEAT);o.texParameteri(o.TEXTURE_3D,o.TEXTURE_MIN_FILTER,o.LINEAR_MIPMAP_LINEAR),o.texParameteri(o.TEXTURE_3D,o.TEXTURE_MAG_FILTER,o.LINEAR);let D=o.createFramebuffer();o.bindFramebuffer(o.FRAMEBUFFER,D),o.viewport(0,0,Tr,Tr);for(let h=0;h<Tr;h++)o.framebufferTextureLayer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,c,0,h),i.use({layer:h,volumeSize:Tr}),Ra(o);return o.bindFramebuffer(o.FRAMEBUFFER,null),o.deleteFramebuffer(D),o.bindTexture(o.TEXTURE_3D,c),o.generateMipmap(o.TEXTURE_3D),c}var LE="./stars-8k-fd92ef18.bin";var IE="STARMAP1",EE=40,mE=["px","nx","py","ny","pz","nz"],of=mE.length,$S="/assets/stars-16k",DS=8192,tc=4096,lf=4,pS=`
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
`;function hS(o){if(o.byteLength<EE)throw Error("Star map bundle is truncated.");for(let h=0;h<IE.length;h++)if(o[h]!==IE.charCodeAt(h))throw Error("Invalid star map bundle header.");let i=new DataView(o.buffer,o.byteOffset,o.byteLength),c=i.getUint32(12,!0);if(c<=0||(c&c-1)!==0)throw Error(`Invalid star map face size: ${c}.`);let u=[],D=EE;for(let h=0;h<of;h++){let A=i.getUint32(16+h*4,!0);if(D+A>o.byteLength)throw Error(`Star map face ${h} exceeds bundle length.`);u.push(o.subarray(D,D+A)),D+=A}return{faceSize:c,faces:u}}function CE(o){return 1+Math.floor(Math.log2(o))}function bS(o){let i=o.createTexture();o.bindTexture(o.TEXTURE_CUBE_MAP,i);let c=new Uint8Array([0,0,0,255]);for(let u=0;u<of;u++)o.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+u,0,o.RGBA8,1,1,0,o.RGBA,o.UNSIGNED_BYTE,c);return o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_MAG_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_WRAP_R,o.CLAMP_TO_EDGE),i}function fS(o){let i=o.createTexture(),c=o.createFramebuffer();try{while(o.getError()!==o.NO_ERROR);if(o.bindTexture(o.TEXTURE_CUBE_MAP,i),o.texStorage2D(o.TEXTURE_CUBE_MAP,CE(lf),o.R11F_G11F_B10F,lf,lf),o.getError()!==o.NO_ERROR)return!1;if(o.bindFramebuffer(o.FRAMEBUFFER,c),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X,i,0),o.checkFramebufferStatus(o.FRAMEBUFFER)!==o.FRAMEBUFFER_COMPLETE)return!1;return o.generateMipmap(o.TEXTURE_CUBE_MAP),o.getError()===o.NO_ERROR}finally{o.bindFramebuffer(o.FRAMEBUFFER,null),o.deleteFramebuffer(c),o.deleteTexture(i)}}function BS(o,i,c){let u=o.createTexture();while(o.getError()!==o.NO_ERROR);if(o.bindTexture(o.TEXTURE_CUBE_MAP,u),o.texStorage2D(o.TEXTURE_CUBE_MAP,CE(i),c,i,i),o.getError()!==o.NO_ERROR)return o.deleteTexture(u),null;return o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_MIN_FILTER,o.LINEAR_MIPMAP_LINEAR),o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_MAG_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_WRAP_R,o.CLAMP_TO_EDGE),u}function AS(o,i,c,u){o.bindTexture(o.TEXTURE_CUBE_MAP,i),o.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+c,0,0,0,o.RGBA,o.UNSIGNED_BYTE,u)}function HS(o,i,c,u){let D=o.createTexture();try{ht(o,Ee.bakeSource,o.TEXTURE_2D,D),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.NEAREST),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.NEAREST),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),o.texImage2D(o.TEXTURE_2D,0,o.RGBA8,o.RGBA,o.UNSIGNED_BYTE,u),o.bindFramebuffer(o.FRAMEBUFFER,c.framebuffer),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+c.faceIndex,c.cube,0),o.viewport(0,0,c.size,c.size),o.disable(o.SCISSOR_TEST),i.use({sourceTex:Ee.bakeSource,faceSize:c.size}),Ra(o),o.bindFramebuffer(o.FRAMEBUFFER,null)}finally{o.deleteTexture(D)}}async function PS(o){let i=new Uint8Array(o.byteLength);i.set(o);let c=new Blob([i],{type:"image/jpeg"});return createImageBitmap(c,{colorSpaceConversion:"none"})}class nf{gl;options;placeholder;linearFloat;decodeProgram=null;runtimeTexture=null;runtimeFaceSize=0;runtimeRequest=null;detailTexture=null;detailFaceSize=0;detailRequest=null;detailUnavailable=!1;disposed=!1;constructor(o,i){this.gl=o;this.options=i;this.placeholder=bS(o),this.linearFloat=fS(o)}get state(){if(this.detailTexture)return{texture:this.detailTexture,faceSize:this.detailFaceSize,encoded:this.linearFloat?0:1};if(this.runtimeTexture)return{texture:this.runtimeTexture,faceSize:this.runtimeFaceSize,encoded:this.linearFloat?0:1};return{texture:this.placeholder,faceSize:0,encoded:0}}get canUseDetail(){return!this.detailUnavailable&&this.options.deviceClass==="desktop"&&this.options.maxTextureSize>=DS}requestRuntime(){if(this.runtimeRequest||this.disposed)return;this.runtimeRequest=this.loadRuntime().catch(()=>{return})}async ensureRuntimeForExport(){if(this.requestRuntime(),this.runtimeRequest)await this.runtimeRequest}async ensureDetail(){if(this.detailTexture)return!0;if(!this.canUseDetail||this.disposed)return!1;if(!this.detailRequest)this.detailRequest=this.loadDetail().finally(()=>{this.detailRequest=null});return this.detailRequest}releaseDetail(){if(!this.detailTexture)return;this.gl.deleteTexture(this.detailTexture),this.detailTexture=null,this.detailFaceSize=0}dispose(){if(this.disposed=!0,this.releaseDetail(),this.runtimeTexture)this.gl.deleteTexture(this.runtimeTexture);this.runtimeTexture=null,this.gl.deleteTexture(this.placeholder)}getDecodeProgram(){if(!this.decodeProgram)this.decodeProgram=Ka(this.gl,pS,"Star face decode");return this.decodeProgram}async loadRuntime(){let o=await fetch(LE);if(!o.ok||this.disposed)return;let i=hS(new Uint8Array(await o.arrayBuffer()));if(this.disposed||i.faceSize>this.options.maxTextureSize)return;let c=await this.uploadCubeFaces(i.faceSize,async(u)=>PS(i.faces[u]));if(!c)return;if(this.disposed){this.gl.deleteTexture(c);return}this.runtimeTexture=c,this.runtimeFaceSize=i.faceSize,this.options.onReady()}async loadDetail(){if(this.disposed||tc>this.options.maxTextureSize)return!1;let o=async(c)=>{let u=await fetch(`${$S}/${mE[c]}.jpg`);if(!u.ok){if(u.status===404)this.detailUnavailable=!0;return null}let D=await createImageBitmap(await u.blob(),{colorSpaceConversion:"none"});if(D.width!==tc||D.height!==tc)return D.close(),null;return D},i=await this.uploadCubeFaces(tc,o);if(!i)return!1;if(this.disposed)return this.gl.deleteTexture(i),!1;return this.detailTexture=i,this.detailFaceSize=tc,this.options.onReady(),!0}async uploadCubeFaces(o,i){let c=this.gl,u=this.linearFloat?c.R11F_G11F_B10F:c.RGBA8,D=BS(c,o,u);if(!D)return null;let h=this.linearFloat?c.createFramebuffer():null,A=this.linearFloat?this.getDecodeProgram():null;try{for(let B=0;B<of;B++){let L=await i(B);if(!L||this.disposed||c.isContextLost())return L?.close(),c.deleteTexture(D),null;try{if(A&&h)HS(c,A,{cube:D,framebuffer:h,faceIndex:B,size:o},L);else AS(c,D,B,L)}finally{L.close()}}return c.bindTexture(c.TEXTURE_CUBE_MAP,D),c.generateMipmap(c.TEXTURE_CUBE_MAP),D}catch{return c.deleteTexture(D),null}finally{if(h)c.deleteFramebuffer(h)}}}var ya=`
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
`,lD=`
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
`,oD=`
uniform float accumQuantized;
const float ACCUM_RANGE=64.;
vec3 packAccum(vec3 light,vec3 dither){return floor(pow(clamp(light/ACCUM_RANGE,0.,1.),vec3(.25))*255.+dither)/255.;}
vec3 unpackAccum(vec3 stored){vec3 square=stored*stored;return square*square*ACCUM_RANGE;}
vec3 accumulated(vec3 stored){return accumQuantized>0.?unpackAccum(stored):stored;}
`;var FE=`
${ya}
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
`,TE=`
const ivec2 NEIGHBOUR[8]=ivec2[8](ivec2(1,0),ivec2(-1,0),ivec2(0,1),ivec2(0,-1),
  ivec2(1,1),ivec2(-1,-1),ivec2(1,-1),ivec2(-1,1));
const float SPACING[8]=float[8](1.,1.,1.,1.,1.4142136,1.4142136,1.4142136,1.4142136);
// Multiple-flow-direction exponent: water splits over every lower neighbour by slope^p.
const float FLOW_EXPONENT=1.1;
uniform sampler2D state;
vec4 cell(ivec2 c){return texelFetch(state,wrapCell(c,textureSize(state,0).x),0);}
`,RE=`
${ya}
${TE}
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
`,yE=`
${ya}
${TE}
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
`,SE=`
${ya}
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
`,xE=`
${ya}
${lD}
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
`,QE=`
${ya}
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
`,JE=`
${ya}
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
`,gE=`
${ya}
uniform sampler2D heightTex;
out vec4 frag;

void main(){
  ivec2 base=ivec2(gl_FragCoord.xy)*2;
  frag=vec4(texelFetch(heightTex,base,0).r,texelFetch(heightTex,base+ivec2(1,0),0).r,
            texelFetch(heightTex,base+ivec2(0,1),0).r,texelFetch(heightTex,base+ivec2(1,1),0).r);
}
`,ME=`
${ya}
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
`;var nD=6,Ha={spruceA:0,spruceB:1,larch:2,broadleafA:3,broadleafB:4,snag:5},rD=0.26,iD=-0.04,XE=1.06,dD=1.1,sD=0.28,cD=0.48,LS={width:64,height:96,depth:64},IS={width:48,height:72,depth:48};function qE(o){let i=o==="mobile"?IS:LS,c=i.width*6;return{tileWidth:i.width,tileHeight:i.height,tileDepth:i.depth,width:c,height:i.height,depth:i.depth,bytes:c*i.height*i.depth*4}}var NE=`
${ya}
uniform float layer;
uniform vec3 tileSize;
uniform int tileCount;
out vec4 frag;

const float SDF_RANGE = ${rD};
const float Y_MIN = ${iD};
const float Y_MAX = ${XE};
const float Y_SPAN = ${dD};
const float CONIFER_BOX_R = ${sD};
const float BROADLEAF_BOX_R = ${cD};
const float CONIFER_TRUNK_TOP = .85;

float encodeSdf(float d){
  return sat(.5+d/(2.*SDF_RANGE));
}

float smin(float a,float b,float k){
  float h=sat(.5+.5*(b-a)/k);
  return mix(b,a,h)-k*h*(1.-h);
}

/** Tapered capsule SDF from a (radius r0) to b (radius r1). */
float sdTaperedCapsule(vec3 p,vec3 a,vec3 b,float r0,float r1){
  vec3 pa=p-a,ba=b-a;
  float h=sat(dot(pa,ba)/max(dot(ba,ba),1e-6));
  return length(pa-ba*h)-mix(r0,r1,h);
}

/** Smooth 3D value noise for organic bough/cluster sculpting during startup bake. */
float bakeValueNoise(vec3 p,uint salt){
  vec3 i=floor(p);
  vec3 f=p-i;
  vec3 u=f*f*(3.-2.*f);
  ivec3 c=ivec3(i)+ivec3(4096);
  float n000=hashCell(c+ivec3(0,0,0),salt).x;
  float n100=hashCell(c+ivec3(1,0,0),salt).x;
  float n010=hashCell(c+ivec3(0,1,0),salt).x;
  float n110=hashCell(c+ivec3(1,1,0),salt).x;
  float n001=hashCell(c+ivec3(0,0,1),salt).x;
  float n101=hashCell(c+ivec3(1,0,1),salt).x;
  float n011=hashCell(c+ivec3(0,1,1),salt).x;
  float n111=hashCell(c+ivec3(1,1,1),salt).x;
  return mix(
    mix(mix(n000,n100,u.x),mix(n010,n110,u.x),u.y),
    mix(mix(n001,n101,u.x),mix(n011,n111,u.x),u.y),
    u.z
  );
}

float bakeFbm(vec3 p,uint salt){
  return bakeValueNoise(p,salt)*.56
    +bakeValueNoise(p*2.07+vec3(7.3,3.1,11.7),salt+17u)*.29
    +bakeValueNoise(p*4.19+vec3(13.1,19.7,5.3),salt+31u)*.15;
}

/** Root-flared canonical trunk radius (normalized to height = 1.0); clamps y at 0. */
float canonicalTrunkRadius(float y,float baseRadius){
  float yc=max(y,0.);
  float flare=1.+.82*exp(-(yc*21.+2.5)*1.1);
  return baseRadius*flare;
}

/** Subtle organic trunk spine offset in XZ. */
vec2 trunkSpine(float y,float seedPhase,float amp){
  float yc=max(y,0.);
  return vec2(sin(yc*3.2+seedPhase),cos(yc*2.6+seedPhase*1.7))*amp*yc;
}

struct ConiferSpec{
  float crownBase;
  float maxWidth;
  float spacing;
  float droop;
  float tipLift;
  float boughThickness;
  float airy;
  float seed;
  uint salt;
};

ConiferSpec coniferSpec(int tile){
  if(tile==${Ha.spruceB}){
    return ConiferSpec(.12,.192,.060,.45,.018,.025,.24,2.41,113u);
  }
  if(tile==${Ha.larch}){
    return ConiferSpec(.17,.220,.068,-.14,.012,.020,.48,4.17,157u);
  }
  return ConiferSpec(.065,.215,.054,.40,.020,.028,.16,.73,79u);
}

/**
 * Evaluates one conifer whorl tier with 5-7 asymmetric primary boughs plus
 * chevron lateral sub-shoots fanning off each bough. Returns (foliageSdf, densityMask, radialFrac).
 */
vec3 evalConiferTier(vec3 q,float along,float tier,ConiferSpec spec){
  if(tier<0.)return vec3(1.,0.,1.);
  float attach=spec.crownBase+(tier+.5)*spec.spacing;
  float rise=sat((.96-attach)/max(.96-spec.crownBase,.05));
  if(rise<=0.)return vec3(1.,0.,1.);
  float radial=length(q.xz);
  vec3 tw=hashCell(ivec3(int(tier)+32,int(spec.salt),7),spec.salt);
  float branches=5.+floor(tw.z*3.);
  float ang=atan(q.z,q.x);
  float sector=(ang/TAU+.5)*branches+tw.x;
  float branchIdx=floor(sector+.5);
  float wrappedIdx=mod(branchIdx+branches*4.,branches);
  float phase=(sector-branchIdx)*TAU;
  vec3 bw=hashCell(ivec3(int(tier)+32,int(wrappedIdx),13),spec.salt+29u);
  // Individual limb length with occasional broken/shortened boughs for natural asymmetry.
  float limbLen=mix(.60,1.10,bw.x)*(bw.x<.12?.52:1.);
  float tierReach=spec.maxWidth*pow(rise,.90)*(.84+.24*tw.y)*limbLen+.016*sat(rise*4.);
  // Angular lobe around each primary bough, plus chevron lateral sub-shoots fanning at ~40 degrees.
  float primaryLobe=pow(.5+.5*cos(phase),1.45);
  float perpDist=radial*abs(sin(phase/branches));
  float frondFreq=mix(135.,175.,spec.airy);
  float frondWave=.5+.5*sin((radial-perpDist*.88)*frondFreq+bw.y*TAU);
  float outer=sat(radial/max(tierReach,.01));
  float lateralSpread=mix(.30,1.,primaryLobe)+(.24*frondWave-.05)*smoothstep(.15,.72,outer)*(1.-.45*primaryLobe);
  float boughReach=tierReach*sat(lateralSpread);
  // Subtle per-bough vertical offset + upturned growing tips on outer spruce sprays.
  float tierCenter=tier+.5+(bw.z-.5)*.20;
  float tipCurl=spec.tipLift*outer*outer;
  float dy=(along-tierCenter)*spec.spacing-tipCurl;
  // Boughs thicken near inner shoots and feather gracefully toward airy outer needle tips.
  float fill=mix(spec.boughThickness,spec.boughThickness*mix(.38,.26,spec.airy),outer);
  fill*=.80+.36*frondWave;
  float plate=abs(dy)-fill;
  float radialGap=(radial-boughReach)*.78;
  float sdf=max(plate,radialGap);
  // Carve delicate gaps between lateral fronds in thin outer foliage.
  float tipThin=smoothstep(.48,.94,outer);
  float frondGap=(.46-frondWave)*mix(.011,.020,spec.airy)*tipThin;
  sdf=max(sdf,sdf+frondGap);
  float density=sat(mix(.94,.32,outer)*(.58+.52*frondWave)*(1.-.26*spec.airy));
  return vec3(sdf,density,outer);
}

/** Evaluates conifer foliage (x = sdf, y = densityMask) and wood (z = sdf) in canonical space. */
vec3 evalConifer(vec3 p,int tile){
  ConiferSpec spec=coniferSpec(tile);
  vec2 spine=trunkSpine(p.y,spec.seed,.009);
  vec3 q=vec3(p.x-spine.x,p.y,p.z-spine.y);
  float radial=length(q.xz);
  // Branches leave level near trunk and curve downward (spruce) or lift gently (larch).
  float bend=radial*(.45+.55*sat(radial/(spec.maxWidth*.85)));
  float droop=spec.droop*mix(1.,.32,smoothstep(.55,1.,q.y));
  float along=(q.y+droop*bend-spec.crownBase)/spec.spacing;
  along+=.16*sin(q.y*16.+spec.seed*5.)+.08*sin(q.y*37.+spec.seed*9.);
  float tier=floor(along);
  float neighbour=along-tier<.5?-1.:1.;
  vec3 best=evalConiferTier(q,along,tier,spec);
  vec3 alt=evalConiferTier(q,along,tier+neighbour,spec);
  if(alt.x<best.x)best=alt;

  // Slender feathered spire leader at the top 16% so conifers finish in a crisp organic needle tip.
  float leaderU=sat((q.y-.84)/.155);
  float leaderR=.016*(1.-leaderU)*(1.+.24*sin(atan(q.z,q.x)*5.+q.y*52.));
  float leader=max(radial-leaderR,max(q.y-.995,.82-q.y));
  best.x=smin(best.x,leader,.010);
  // Conical top envelope ensures crown never forms a flat cap and stays well inside Y_MAX.
  best.x=max(best.x,(q.y-.995+radial*2.4)*.42);

  // Sculpt organic spray clusters & sky holes into the baked foliage SDF.
  float n1=bakeFbm(q*22.+vec3(spec.seed*4.),spec.salt+61u);
  float n2=bakeValueNoise(q*44.+vec3(spec.seed*9.),spec.salt+97u);
  float tuftScale=mix(1.,.28,smoothstep(.78,.98,q.y));
  best.x+=(.49-n1)*.026*tuftScale+(.5-n2)*.011*tuftScale;
  float thinTip=smoothstep(.48,.90,best.z);
  float holeCut=(n2-mix(.62,.52,spec.airy))*.032*thinTip*smoothstep(-.032,-.004,best.x);
  best.x=max(best.x,holeCut);
  best.x*=.95;

  // Strict box-edge margin so clamping never smears negative SDF onto atlas boundaries.
  best.x=max(best.x,length(p.xz)-(CONIFER_BOX_R-.032));
  best.x=max(best.x,p.y-.995);

  float density=sat(best.y*(.68+.52*n1)*(1.-.45*smoothstep(.58,.88,n2)*thinTip));

  // Tapered conifer trunk to CONIFER_TRUNK_TOP with root flare (y clamped at 0) plus inner bough stubs.
  float rTrunk=canonicalTrunkRadius(q.y,.0155)*pow(sat(1.-max(q.y,0.)/CONIFER_TRUNK_TOP),.72);
  float wood=max(radial-rTrunk,max(q.y-CONIFER_TRUNK_TOP,Y_MIN-q.y));
  if(q.y>spec.crownBase&&q.y<CONIFER_TRUNK_TOP*.88&&radial<spec.maxWidth*.60){
    float tIdx=floor((q.y+droop*bend*.5-spec.crownBase)/spec.spacing);
    vec3 tw=hashCell(ivec3(int(tIdx)+32,int(spec.salt),7),spec.salt);
    float bCount=5.+floor(tw.z*3.);
    float sec=(atan(q.z,q.x)/TAU+.5)*bCount+tw.x;
    float dPhi=abs(sec-floor(sec+.5))*TAU/bCount;
    float bAttach=spec.crownBase+(tIdx+.5)*spec.spacing;
    float bY=bAttach-droop*radial*.45;
    float bReach=spec.maxWidth*pow(sat((.92-bAttach)/(.92-spec.crownBase)),.9)*.56;
    float bRad=mix(.0065,.0025,sat(radial/max(bReach,.01)));
    float bDist=max(length(vec2(q.y-bY,radial*sin(dPhi)))-bRad,radial-bReach);
    wood=min(wood,bDist);
  }
  return vec3(best.x,density,wood);
}

/**
 * Evaluates broadleaf foliage (x = sdf, y = densityMask) and wood (z = sdf) in canonical space.
 * Combines a unified asymmetric multi-lobed canopy envelope with limb-anchored bough masses
 * and strong multi-octave turbulence so crowns read as natural wild forest trees (never round balloons).
 */
vec3 evalBroadleaf(vec3 p,int tile){
  bool birch=(tile==${Ha.broadleafB});
  float seed=birch?5.31:1.67;
  uint salt=birch?227u:193u;
  vec2 spine=trunkSpine(p.y,seed,.016);
  vec3 q=vec3(p.x-spine.x,p.y,p.z-spine.y);
  float forkY=birch?.27:.22;
  float trunkTop=birch?.42:.34;

  // Gnarled trunk with root flare (y clamped at 0).
  float rTrunk=canonicalTrunkRadius(q.y,birch?.017:.022)*(1.-.38*sat(q.y/.75));
  float wood=max(length(q.xz)-rTrunk,max(q.y-trunkTop,Y_MIN-q.y));
  vec3 forkPt=vec3(0.,forkY,0.);
  vec3 crownApex=birch?vec3(.02,.80,.015):vec3(-.02,.74,.02);
  wood=smin(wood,sdTaperedCapsule(q,forkPt,crownApex,rTrunk*.56,.005),.012);

  // Coherent asymmetric base crown envelope (lower grounded skirt, domed top, irregular harmonic lobes).
  float crownBase=birch?.26:.22;
  float crownMid=birch?.62:.58;
  float crownHalfH=(.96-crownBase)*.5;
  float baseW=birch?.285:.325;
  float ang=atan(q.z,q.x);
  float harm=1.+.20*sin(3.*ang+seed*5.+q.y*4.5)+.14*sin(5.*ang+seed*9.-q.y*6.2)+.12*cos(ang-seed*2.1);
  vec2 crownShift=vec2(cos(seed*2.3),sin(seed*2.3))*.045;
  vec3 relCrown=q-vec3(crownShift.x,crownMid,crownShift.y);
  // Slightly fuller lower-mid belly tapering organically toward an uneven upper crown.
  float yFrac=sat((q.y-crownBase)/(.96-crownBase));
  float profileW=baseW*harm*mix(.88,1.06,sin(yFrac*PI*.88));
  float baseShell=(length(vec3(relCrown.x/profileW,relCrown.y/crownHalfH,relCrown.z/profileW))-1.)*min(profileW,crownHalfH);

  // 4 primary limbs + 8 secondary sub-branches reaching into limb-anchored irregular bough masses.
  float boughMass=baseShell;
  float spreadScale=birch?.84:1.0;

  for(int k=0;k<4;k++){
    float fk=float(k);
    vec3 rk=hashCell(ivec3(k+10,tile+1,3),salt);
    float limbAng=fk*(TAU*.25)+seed*.4+(rk.x-.5)*.45;
    float asym=1.+.14*cos(limbAng-.7);
    float pReach=mix(.16,.23,rk.y)*spreadScale*asym;
    float pTop=mix(.52,.64,rk.z)+(birch?.06:0.);
    vec3 pStart=vec3(0.,forkY+fk*.016,0.);
    vec3 pEnd=vec3(cos(limbAng)*pReach,pTop,sin(limbAng)*pReach);
    float limbR=rTrunk*mix(.54,.42,rk.x);
    wood=smin(wood,sdTaperedCapsule(q,pStart,pEnd,limbR,limbR*.34),.010);

    // Flattened organic bough foliage mass extending outward from each primary limb.
    vec3 cMain=pEnd+vec3(cos(limbAng)*.045,.045,sin(limbAng)*.045);
    vec3 rMain=vec3(mix(.14,.18,rk.y)*spreadScale,mix(.085,.115,rk.z),mix(.14,.18,rk.x)*spreadScale);
    float dMain=(length((q-cMain)/rMain)-1.)*rMain.y;
    boughMass=smin(boughMass,dMain,.045);

    for(int j=0;j<2;j++){
      float side=j==0?-1.:1.;
      vec3 rj=hashCell(ivec3(k*4+j+20,tile+5,11),salt+41u);
      vec3 sStart=mix(pStart,pEnd,mix(.45,.72,rj.x));
      float sAng=limbAng+side*mix(.40,.75,rj.y);
      float sReach=pReach+mix(.055,.115,rj.z)*spreadScale;
      float sTop=min(pTop+mix(.07,.19,rj.x)+(j==1?.04:-.04),.84);
      vec3 sEnd=vec3(cos(sAng)*sReach,sTop,sin(sAng)*sReach);
      wood=min(wood,sdTaperedCapsule(q,sStart,sEnd,limbR*.42,.0045));

      vec3 cSub=sEnd+vec3(cos(sAng)*.025,.028,sin(sAng)*.025);
      vec3 rSub=vec3(mix(.105,.140,rj.y)*spreadScale,mix(.068,.092,rj.z),mix(.105,.140,rj.x)*spreadScale);
      float dSub=(length((q-cSub)/rSub)-1.)*rSub.y;
      boughMass=smin(boughMass,dSub,.040);
    }
  }

  // Strong multi-octave 3D turbulence breaks every smooth curve into jagged leafy boughs & deep shadow clefts.
  float nMacro=bakeFbm(q*7.2+vec3(seed*2.1),salt+53u);
  float nMid=bakeFbm(q*16.5+vec3(seed*5.7),salt+89u);
  float nFine=bakeValueNoise(q*34.+vec3(seed*9.3),salt+127u);
  float foliage=boughMass+(.49-nMacro)*.115+(.50-nMid)*.052+(.50-nFine)*.020;

  // Smooth noise-warped underside vault around the trunk fork so limbs show naturally (no hard cut plane).
  float trunkVault=length(vec3(q.x/.16,(q.y-(forkY+.04))/.15,q.z/.16))-1.;
  float vaultCut=-(trunkVault+(.5-nMid)*.28)*.12;
  foliage=max(foliage,vaultCut);

  // Airy sky pockets near the outer rim and underside so light filters through the canopy.
  float underZone=1.-smoothstep(crownBase+.06,crownMid,q.y);
  float holeCut=(nMid-mix(.64,.50,underZone))*.11*smoothstep(-.09,-.01,foliage);
  foliage=max(foliage,holeCut);
  foliage*=.94;

  // Smooth radial soft-envelope keeps all foliage safely inside BROADLEAF_BOX_R without sharp clipping edges.
  float rOut=length(p.xz)-(BROADLEAF_BOX_R-.045);
  foliage=max(foliage,rOut);
  foliage=max(foliage,p.y-.985);
  foliage=max(foliage,(forkY-.02)-q.y);

  float density=sat((.40+.68*nMid+.22*(nFine-.5))*(1.-.42*underZone)*smoothstep(.04,-.06,foliage));
  return vec3(foliage,density,wood);
}

/** Evaluates weathered dead snag (tile 5): bent tapered trunk + jagged broken stubs, no foliage. */
vec3 evalSnag(vec3 p){
  vec2 spine=trunkSpine(p.y,3.14,.020);
  vec3 q=vec3(p.x-spine.x,p.y,p.z-spine.y);
  float topH=.82;
  float rTrunk=canonicalTrunkRadius(q.y,.0145)*(1.-.62*sat(max(q.y,0.)/topH));
  float topCut=topH+.025*sin(atan(q.z,q.x)*3.+1.2);
  float wood=max(length(q.xz)-rTrunk,max(q.y-topCut,Y_MIN-q.y));

  for(int k=0;k<12;k++){
    vec3 rk=hashCell(ivec3(k+50,5,19),311u);
    float y0=mix(.16,.74,float(k)/11.+(rk.x-.5)*.06);
    float ang=rk.y*TAU+float(k)*2.399;
    float reach=mix(.035,.125,rk.z)*(1.-.55*sat(y0/topH));
    float slope=mix(-.035,.018,rk.x);
    vec3 a=vec3(0.,y0,0.);
    vec3 b=vec3(cos(ang)*reach,y0+slope,sin(ang)*reach);
    float r0=mix(.006,.009,rk.z)*(1.-.4*y0);
    wood=min(wood,sdTaperedCapsule(q,a,b,r0,r0*.32));
  }
  return vec3(SDF_RANGE,0.,wood);
}

vec3 evalArchetype(vec3 p,int tile){
  if(tile==${Ha.snag})return evalSnag(p);
  if(tile==${Ha.broadleafA}||tile==${Ha.broadleafB})return evalBroadleaf(p,tile);
  return evalConifer(p,tile);
}

void main(){
  int tile=clamp(int(floor(gl_FragCoord.x/tileSize.x)),0,tileCount-1);
  vec3 uvw=vec3(
    fract(gl_FragCoord.x/tileSize.x),
    gl_FragCoord.y/tileSize.y,
    (layer+.5)/tileSize.z
  );
  bool isBroad=(tile==${Ha.broadleafA}||tile==${Ha.broadleafB});
  float boxR=isBroad?BROADLEAF_BOX_R:CONIFER_BOX_R;
  vec3 p=vec3((uvw.x*2.-1.)*boxR,Y_MIN+uvw.y*Y_SPAN,(uvw.z*2.-1.)*boxR);

  vec3 res=evalArchetype(p,tile);
  float foliageSdf=res.x;
  float densityMask=res.y;
  float woodSdf=res.z;

  // Multi-direction pre-baked internal crown AO (0 = exposed sunlit tip/top, 1 = deep shadowed interior/underside).
  float crownAo=0.;
  if(tile!=${Ha.snag}&&min(foliageSdf,woodSdf)<.10){
    vec3 dirs[5]=vec3[5](
      vec3(0.,1.,0.),
      normalize(vec3(.65,.65,.35)),
      normalize(vec3(-.65,.65,.35)),
      normalize(vec3(.35,.65,-.65)),
      normalize(vec3(-.35,.65,-.65))
    );
    float occ=0.;
    for(int d=0;d<5;d++){
      float s1=evalArchetype(p+dirs[d]*.045,tile).x;
      float s2=evalArchetype(p+dirs[d]*.115,tile).x;
      occ+=smoothstep(.03,-.045,s1)*.58+smoothstep(.04,-.075,s2)*.42;
    }
    occ/=5.;
    float radialCore=1.-sat(length(p.xz)/(boxR*.78));
    float underShadow=isBroad?(1.-smoothstep(.30,.72,p.y))*.35:0.;
    crownAo=sat(occ*.78+radialCore*.24*(1.-smoothstep(.68,.95,p.y))+underShadow);
  }

  frag=vec4(encodeSdf(foliageSdf),encodeSdf(woodSdf),crownAo,densityMask);
}
`;var vE=`
${ya}
${oD}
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
`;var YE=`
uniform sampler2D heightTex, surfaceTex, shadowTex, valleyFloorTex, history, blueNoiseTex, earthDemTex;
uniform sampler3D noiseTex, treeTex;
uniform samplerCube starMapTex;
uniform vec3 treeTileSize;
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
`;var GE=`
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
const float BROADLEAF_REACH=.58, CONIFER_REACH=.36;
// Share of spruce that stand dead and silver, as after bark beetle.
const float SNAG_SHARE=.03;
// Baked 3D tree archetype atlas layout (shared with treeAtlas.ts and bakeTree.ts).
const float TREE_ATLAS_TILES_F=${nD}.;
const float TREE_SDF_RANGE_F=${rD};
const float TREE_Y_MIN_F=${iD};
const float TREE_Y_SPAN_F=${dD};
const float CONIFER_BOX_R_F=${sD};
const float BROADLEAF_BOX_R_F=${cD};
const float TREE_TILE_SPRUCE_A=${Ha.spruceA}.;
const float TREE_TILE_SPRUCE_B=${Ha.spruceB}.;
const float TREE_TILE_LARCH=${Ha.larch}.;
const float TREE_TILE_BROAD_A=${Ha.broadleafA}.;
const float TREE_TILE_BROAD_B=${Ha.broadleafB}.;
const float TREE_TILE_SNAG=${Ha.snag}.;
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
const float MAT_NEEDLES=1., MAT_LEAVES=2., MAT_LARCH=3., MAT_BARK=4., MAT_DEADWOOD=5., MAT_SHRUB=6., MAT_BARK_BROAD=7.;
bool isWoodMaterial(float m){return m==MAT_BARK||m==MAT_BARK_BROAD||m==MAT_DEADWOOD;}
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
`;var wE=`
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
`;var OE=`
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
`;var ac=(o)=>o.toFixed(3),UE=`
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
const float CIRRUS_TAU=${ac(zt.cirrus.baseOpticalDepth)};
const float CIRROCUMULUS_TAU=${ac(zt.cirrocumulus.baseOpticalDepth)};
const float CIRROSTRATUS_TAU=${ac(zt.cirrostratus.baseOpticalDepth)};
const float ALTOCUMULUS_TAU=${ac(zt.altocumulus.baseOpticalDepth)};
const float ALTOSTRATUS_TAU=${ac(zt.altostratus.baseOpticalDepth)};
// Balanced scattering gain of thin ice layers (avoids glowing opaque peach slabs) and sun-disc extinction.
const float ICE_SCATTER=1.65, SUN_DISC_EXTINCTION=2.6;
// Irrational 3D orthogonal rotation to break axis alignment across stacked noise octaves.
const mat3 CLOUD_ROT3=mat3(
   .36, .48,-.80,
  -.80, .60, .00,
   .48, .64, .60
);
`;var zE=`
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
`;var KE=`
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
`;var jE=`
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
`;var _E=`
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
`;var VE=`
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
`;var ZE=`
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

/**
 * Evaluates any modelled tree (spruce A/B, larch, broadleaf A/B, snag) from the startup-baked 3D archetype atlas.
 * Applies per-tree random yaw, X-mirroring, mild width variation, seam-clamped tile lookup, and one mip-filtered
 * 4-channel world-space noise tap (lobes/clumps/sprays) to resolve unique silhouettes and crisp foliage detail.
 *
 * Returns (foliageSdfM, crownAo, woodSdfM, densityMask). Negative y signals an outer-box bound (not a surface).
 */
vec4 sampleTreeArchetype(Plant tree,float species,vec3 traits,bool isSnag,float bestDistM,inout vec4 sharedSpray,inout bool hasSpray,float fp){
  bool isBroad=(species==BROADLEAF);
  float boxR=isBroad?BROADLEAF_BOX_R_F:CONIFER_BOX_R_F;
  float wScale=mix(.86,1.08,tree.seed.y);
  vec3 qRaw=tree.local/tree.height;
  float scaleM=tree.height*min(wScale,1.);

  // Cheap rotation-free cylinder & vertical early-out skips cos/sin and 3D atlas fetch outside the tree's tight envelope.
  float horizOut=length(qRaw.xz)/wScale-boxR;
  float vertOut=max(TREE_Y_MIN_F-qRaw.y,qRaw.y-(TREE_Y_MIN_F+TREE_Y_SPAN_F));
  if(horizOut>0.||vertOut>0.){
    float outDist=length(max(vec2(horizOut,vertOut),0.));
    float margin=qRaw.y<TREE_Y_MIN_F?0.:.030;
    float boundM=(outDist+margin)*scaleM;
    return vec4(boundM,-1.,boundM,0.);
  }

  float tile=isSnag
    ?TREE_TILE_SNAG
    :isBroad
      ?(traits.z<.5?TREE_TILE_BROAD_A:TREE_TILE_BROAD_B)
      :(species==LARCH?TREE_TILE_LARCH:(traits.z<.52?TREE_TILE_SPRUCE_A:TREE_TILE_SPRUCE_B));

  // Per-tree yaw, X-mirror and mild aspect variation (strictly inside plantBounds).
  float yaw=tree.seed.x*TAU;
  float cy=cos(yaw),sy=sin(yaw);
  float mirror=tree.seed.z>.5?-1.:1.;
  vec3 q=vec3((cy*qRaw.x+sy*qRaw.z)*mirror/wScale,qRaw.y,(-sy*qRaw.x+cy*qRaw.z)/wScale);

  // Clamp normalized local UV by half a texel so linear filtering never bleeds across adjacent atlas tiles.
  vec3 halfTexel=.5/treeTileSize;
  vec3 localUvw=clamp(vec3(q.x/(2.*boxR)+.5,(q.y-TREE_Y_MIN_F)/TREE_Y_SPAN_F,q.z/(2.*boxR)+.5),halfTexel,1.-halfTexel);
  vec3 atlasUvw=vec3((tile+localUvw.x)/TREE_ATLAS_TILES_F,localUvw.y,localUvw.z);
  vec4 atlas=textureLod(treeTex,atlasUvw,0.);

  float foliageM=isSnag?1e3:(atlas.r-.5)*(2.*TREE_SDF_RANGE_F)*scaleM;
  float woodM=(atlas.g-.5)*(2.*TREE_SDF_RANGE_F)*scaleM;
  float crownAo=atlas.b;
  float densityMask=isSnag?0.:atlas.a;

  // Multi-scale world-space foliage breakup shared across all trees at this sample point (at most 1 volumeNoise tap per 3x3).
  // Fades cleanly with pixel footprint fp (full detail to ~110 m, smooth handoff to baked atlas silhouette by ~330 m).
  float microReach=isBroad?.90:.52;
  if(!isSnag&&foliageM<microReach&&foliageM>-microReach&&foliageM-microReach<bestDistM){
    float microFade=1.-smoothstep(.00012,.00038,fp);
    if(microFade>.01){
      if(!hasSpray){
        sharedSpray=volumeNoise(tree.world,.0072,fp);
        hasSpray=true;
      }
      vec4 spray=sharedSpray;
      float multi=isBroad?(spray.g*.50+spray.b*.32+spray.a*.18):(spray.b*.52+spray.a*.48);
      float amp=(isBroad?1.32:species==LARCH?.46:.42)*microFade;
      foliageM+=(.50-multi)*amp;
      // Ragged sky holes in thin outer canopy tips so neighboring trees never look cloned.
      float tipOpen=smoothstep(.66,.16,densityMask)*microFade;
      float holeLevel=isBroad?.66:species==LARCH?.55:.60;
      float holeCut=(spray.r-holeLevel)*(isBroad?1.25:.58)*tipOpen;
      if(holeCut>0.)foliageM=max(foliageM,foliageM+holeCut);
      foliageM*=mix(1.,.90,microFade);
      densityMask=sat(densityMask*mix(1.,.55+.85*spray.b,microFade));
      crownAo=sat(crownAo+(.5-spray.b)*.22*microFade);
    }
  }
  return vec4(foliageM,crownAo,woodM,densityMask);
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
`;var kE=`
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
 * Adds a crown (parts from sampleTreeArchetype: foliageSdfM, crownAo, woodSdfM, densityMask) to the sample.
 * Its rim fades over a pixel at least, so that a crown far away blurs instead of flickering, as a cloud edge does.
 */
void addCrown(inout PlantSample plants,vec4 parts,float material,float barkMat,float tone,float rim){
  float trunk=parts.z*.001;
  if(trunk<plants.solid.x)plants.solid=vec4(trunk,barkMat,parts.y*.65,tone);
  plants.crownGap=min(plants.crownGap,max(parts.x-rim,0.)*.001);
  float extinction=foliageExtinction(material);
  float density=extinction*smoothstep(rim,-rim,parts.x)*mix(.42,1.18,parts.w);
  if(density<=0.)return;
  plants.foliage.x+=density;
  // Pre-baked crown internal AO + local rim depth shade the interior cleanly without neon rims.
  float aoShade=pow(sat(1.-.72*parts.y),1.3);
  float exposure=exp(-max(-parts.x,0.)*extinction*FOLIAGE_SELF_SHADE)*aoShade*mix(.68,1.08,parts.w);
  if(density*2.>=plants.foliage.x)plants.foliage.yzw=vec3(material,exposure,tone);
}

void addTrees(vec3 p,Plot plot,inout PlantSample plants){
#endif
  vec2 i=floor(p.xz/TREE_CELL);
  float fp=footprintAt(p);
  vec4 sharedSpray=vec4(.5);
  bool hasSpray=false;
#ifdef FOLIAGE_VOLUME
  float rim=max(FOLIAGE_RIM,fp*1000.);
#endif
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 cell=i+vec2(x,y);
    vec3 r=treeHash(cell);
    // plot.woods is the loosened forest cover ceiling and groveFactor <= 1, so r.z >= plot.woods guarantees presence == 0.
    if(r.z>=plot.woods)continue;
    vec2 trunk=trunkPosition(cell,r);
#ifndef FOLIAGE_VOLUME
    float limitKm=best.x;
    if(distance(p.xz,trunk)-crownReach(r,plot.ground)>=limitKm)continue;
#else
    float limitKm=min(plants.solid.x,plants.crownGap);
    if(distance(p.xz,trunk)-crownReach(r,plot.ground)-rim*.001>=limitKm)continue;
#endif
    vec3 traits=treeTraits(cell);
    vec3 foot=vec3(trunk.x,rootHeight(trunk),trunk.y);
    // Cheap vertical cull against this tree's upper height bound skips forestDensity/groveFactor for shorter trees below the ray.
    float maxTreeH=TREE_HEIGHT*(.50+.92*r.x);
    if(p.y-foot.y-maxTreeH*1.06>=limitKm)continue;
    if(clearedForCamera(trunk,traits)||!drawnAsModel(foot,traits))continue;
    // Deep inside full forest stands (away from shore & treeline), plot.cover is already saturated at ~1,
    // avoiding 4-tap forestDensity re-evaluation for every cell in the 3x3 neighborhood.
    bool fullStand=plot.cover>=.98&&foot.y>waterLevel+SHORE_WOODS_KM&&foot.y<treeLine-.15;
    float coverAtTrunk=fullStand?1.:forestDensity(trunk,foot.y,plot.normal.y);
    float presence=(coverAtTrunk*GROVE_DENSITY.x-r.z>=.17)?1.:sat((coverAtTrunk*groveFactor(trunk)-r.z)*6.);
    if(presence<=0.)continue;
    float hKm=treeHeight(r.x,presence,foot.y);
    if(p.y-foot.y-hKm*1.06>=limitKm)continue;
    vec3 seed=hashCell(ivec3(ivec2(cell)+ivec2(1<<20),7),211u);
    Plant tree=Plant((p-foot)*1000.,hKm*1000.,seed,p);
    tree.local.xz-=trunkSway(tree);
    float species=treeSpecies(r.y,foot.y);
    bool isSnag=deadSnag(species,traits);
#ifndef FOLIAGE_VOLUME
    float bestDistM=best.x*1000.;
#else
    float bestDistM=1e3;
#endif
    vec4 parts=sampleTreeArchetype(tree,species,traits,isSnag,bestDistM,sharedSpray,hasSpray,fp);
    if(parts.y<0.){
      float boundKm=parts.x*.001;
#ifndef FOLIAGE_VOLUME
      if(boundKm<best.x)best=vec4(boundKm,0.,0.,0.);
#else
      plants.crownGap=min(plants.crownGap,max(parts.x-rim,0.)*.001);
      if(boundKm<plants.solid.x)plants.solid=vec4(boundKm,0.,0.,0.);
#endif
      continue;
    }
    float barkMat=isSnag?MAT_DEADWOOD:(species==BROADLEAF?MAT_BARK_BROAD:MAT_BARK);
    float foliageMat=species==BROADLEAF?MAT_LEAVES:(species==LARCH?MAT_LARCH:MAT_NEEDLES);
#ifndef FOLIAGE_VOLUME
    vec4 hit=parts.x<parts.z
      ?vec4(parts.x,foliageMat,parts.y,seed.y)
      :vec4(parts.z,barkMat,parts.y*.65,seed.y);
    hit.x*=.001;
    if(hit.x<best.x)best=hit;
#else
    if(isSnag){
      float deadDist=parts.z*.001;
      if(deadDist<plants.solid.x)plants.solid=vec4(deadDist,MAT_DEADWOOD,0.,seed.y);
      continue;
    }
    addCrown(plants,parts,foliageMat,barkMat,seed.y,rim);
#endif
  }
#ifndef FOLIAGE_VOLUME
  return best;
#endif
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
  if(plot.woods>0.){
    addTrees(p,plot,plants);
    if(plants.foliage.x>0.){
      // Clumps of needles and leaves with sky between them; further out they blur to their mean.
      vec4 clumps=volumeNoise(p,FOLIAGE_CLUMP_KM,fromEye*pixelAngle);
      plants.foliage.x*=.55+.9*smoothstep(.3,.7,clumps.g);
      plants.foliage.z*=.5+clumps.b;
    }
  }
  if(above<SHRUB_REACH&&fromEye<SHRUB_RANGE+SHRUB_CELL*2.&&(plot.woods>0.||lowlandSuitability(plot.ground,plot.normal.y)<.98))plants.solid=nearestShrub(p,plot,plants.solid);
  return plants;
#endif
}
`;var WE=`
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
        if(clearedForCamera(trunk,traits))continue;
        vec3 foot=vec3(trunk.x,rootHeight(trunk),trunk.y);
        if(!drawnAsModel(foot,traits))continue;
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

SceneGaps sceneGaps(vec3 p,float t,float exactWithin,bool needSoil){
  float ground=needSoil?groundHeight(p.xz,t):baseHeight(p.xz);
#ifndef FOLIAGE_VOLUME
  SceneGaps gaps=SceneGaps(p.y-ground,vec4(1e3,0,0,0),1e3);
#else
  SceneGaps gaps=SceneGaps(p.y-ground,noPlantSample(1e3),1e3);
#endif
  if(detailFade(t)<=0.)return gaps;
  vec3 normal=bakedNormal(surfaceAt(p.xz));
  bool nearModels=amongPlantModels(t);
  float mWoods=nearModels?modelledWoods(p,ground,normal.y):0.;
  bool needCanopy=needSoil&&canopyFade(t)>0.;
  float cover=(!needCanopy&&(!nearModels||mWoods<=0.))?0.:forestDensity(p.xz,ground,normal.y);
  Plot plot=Plot(ground,normal,mWoods,cover);
  if(needSoil){
    float canopyCover=(exactWithin<1.&&gaps.soil>.044)?0.:plot.cover;
    gaps.soil-=detailHeight(p.xz,ground,plot.normal,canopyCover,t);
  }
  if(!nearModels)return gaps;
  // Hit and normal-tap probes always measure exact plants (ALWAYS_EXACT), so skip the unused plantBounds pass
  // while keeping strictly one call site each for plantBounds and vegetation.
  gaps.bound=exactWithin>=ALWAYS_EXACT?0.:plantBounds(p,plot);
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
`;var em=`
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
`;var tm=`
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
`;var am=`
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
      // Normal taps and shadow steps never inspect gaps.soil, so skip detailHeight there.
      bool shadowStep=probing&&isShadowStep(probe);
      float exactWithin=!probing?PLANT_BOUND_MARGIN:shadowStep?shadowExactWithin(plants):ALWAYS_EXACT;
      bool needSoil=!probing||probe==0;
      gaps=sceneGaps(pFlat,shadowStep?0.:s,exactWithin,needSoil);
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
    float plantStep=gaps.plant.x*(isPlantSurface(gaps.plant)?.78:.9);
    float near=gaps.bound>PLANT_BOUND_MARGIN?max(gaps.bound*.9,stride):max(plantStep,.00003+t*pixelAngle);
    t+=min(max(gaps.soil*soilRate,stride),near);
#else
    PlantSample near=gaps.plants;
    float pixel=.00003+t*pixelAngle;
    float crown=near.crownGap>0.?max(near.crownGap*.82,pixel):foliageStep(t,i);
    float solidStep=near.solid.x*(isPlantSurface(near.solid)?.78:.9);
    float reach=gaps.bound>PLANT_BOUND_MARGIN?max(gaps.bound*.9,stride):min(max(solidStep,pixel),crown);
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
  // Inside model-only range treeCanopy always returns 0, so skip 3 redundant forestDensity evaluations.
  bool hasCanopy=canopyFade(t)>0.&&t>=TREE_MODEL_RANGE.x-TREE_CELL*2.5;
  float d0=detailHeight(xz,ground,nBase,hasCanopy?forestDensity(xz,ground,nBase.y):0.,t);
  float dx=detailHeight(xz+vec2(e,0),ground,nBase,hasCanopy?forestDensity(xz+vec2(e,0),ground,nBase.y):0.,t);
  float dz=detailHeight(xz+vec2(0,e),ground,nBase,hasCanopy?forestDensity(xz+vec2(0,e),ground,nBase.y):0.,t);
  vec3 g=nBase/nBase.y;
  return normalize(vec3(g.x-(dx-d0)/e,1.,g.z-(dz-d0)/e));
}
`;var lm=`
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
`;var om=`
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
`;var nm=`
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
`;var rm=`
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
`;var im=`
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
`;var dm=`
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
  if(sunDir.y<=0.||distance(p,eye)<TREE_MODEL_RANGE.x-.055)return 1.;
  float lit=1.;
  for(int i=1;i<=CANOPY_SHADOW_STEPS;i++){
    vec3 q=p+sunDir*(float(i)*CANOPY_SHADOW_STEP);
    float ground=baseHeight(q.xz);
    float top=ground+treeCanopy(vec3(q.x,ground,q.z),density).x;
    lit=min(lit,sat((q.y-top)/CANOPY_SHADOW_SOFTNESS+.5));
  }
  return lit;
}

vec3 barkAlbedo(float material,vec4 bn,float fp,float heightAboveGround,float woods){
  float furrows=bn.g;
  float plates=bn.b;
  vec3 bark;
  if(material==MAT_DEADWOOD){
    bark=vec3(.21,.20,.185)*(.68+.54*furrows);
  }else if(material==MAT_BARK_BROAD){
    bark=mix(vec3(.058,.056,.051),vec3(.112,.106,.096),smoothstep(.26,.76,furrows*.7+plates*.3));
  }else{
    bark=mix(vec3(.058,.038,.026),vec3(.126,.078,.052),smoothstep(.24,.78,plates*.58+furrows*.42));
  }
  float microFade=1.-smoothstep(.0005,.0025,fp);
  if(microFade>.01&&material!=MAT_DEADWOOD){
    float humid=1.-smoothstep(.35,.78,aridity);
    float lowerTrunk=1.-smoothstep(.0003,.0022,max(heightAboveGround,0.));
    float mossPatch=smoothstep(.46,.72,bn.r*.65+plates*.35)*lowerTrunk*humid*(.35+.65*woods);
    bark=mix(bark,vec3(.032,.056,.019)*(.75+.5*bn.a),mossPatch*.72*microFade);
    float lichen=smoothstep(.74,.84,bn.a)*smoothstep(.0008,.003,max(heightAboveGround,0.))*humid;
    bark=mix(bark,vec3(.20,.21,.17),lichen*.42*microFade);
  }
  return bark;
}

#ifndef FOLIAGE_VOLUME
/** Albedo of a modelled plant by material and its own tone. */
#else
/** Albedo of a solid plant (wood or shrub) by material and its own tone. */
#endif
vec3 plantAlbedo(vec4 hit,vec3 p,vec4 microNoise,float fp,float heightAboveGround,float woods){
  float material=hit.y,tone=hit.w;
  if(isWoodMaterial(material))return barkAlbedo(material,microNoise,fp,heightAboveGround,woods);
  // Sprays of needles and leaves a hand or two across (reuses the single microNoise tap).
  float sprayNoise=microNoise.b;
  float spray=.75+.5*sprayNoise;
  if(material==MAT_SHRUB){
    // Hawthorn, willow-olive, grey juniper, russet heather; sunlit sprays blend naturally with meadow and forest edge.
    vec3 bush=tone<.35?vec3(.032,.048,.024):tone<.6?vec3(.048,.064,.028):tone<.82?vec3(.042,.054,.034):vec3(.062,.048,.034);
    return bush*spray*(.75+.5*sat(1.-hit.z));
  }
#ifndef FOLIAGE_VOLUME
  float species=material==MAT_LARCH?LARCH:material==MAT_LEAVES?BROADLEAF:SPRUCE;
  float tips=sat(smoothstep(.3,.75,sprayNoise)+.4*(1.-hit.z))*(1.-.7*hit.z);
  return crownColour(species,tone,tips)*spray*standTint(p.xz);
#else
  return barkAlbedo(material,microNoise,fp,heightAboveGround,woods);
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
  float fp=footprintAt(p);
  bool wood=isWoodMaterial(hit.y);
  float woods=forestDensity(p.xz,plot.ground,plot.normal.y);
  float heightAboveGround=p.y-plot.ground;
  // One shared 3D noise fetch powers both albedo detail and close-up micro-normal relief.
  vec4 microNoise=wood?solidNoise(p*vec3(1.,.14,1.),.0014,fp):solidNoise(p,.0012,fp);
  vec3 albedo=plantAlbedo(hit,p,microNoise,fp,heightAboveGround,woods);
  if(wood&&fp<.0025){
    float barkFade=1.-smoothstep(.0005,.0025,fp);
    vec3 furrowPerturb=vec3((microNoise.g-.5)*.45,0.,(microNoise.b-.5)*.45)*barkFade;
    n=normalize(n+furrowPerturb-n*dot(furrowPerturb,n));
  }else if(!wood&&fp<.0042){
    float leafFade=1.-smoothstep(.0004,.0042,fp);
    vec3 tuftPerturb=(microNoise.rgb-.5)*(.46*leafFade);
    n=normalize(n+tuftPerturb-n*dot(tuftPerturb,n));
  }
  float cover=cloudShadow(p);
  float sunVis=sunShadow(textureLod(shadowTex,p.xz/tileSize,0.).r)*cover*plants.shade;
  vec3 sky=overcastSky(cover);
  float lowness=1.-sat(heightAboveGround/TREE_HEIGHT);
  float occlusion=surfaceAt(p.xz).z*mix(1.,.3,hit.z)*mix(1.,.5,woods*lowness);
  float wrap=wood?0.:.2;
  float ndl=sat((dot(n,sunDir)+wrap)/(1.+wrap));
  vec3 light=sunColor*ndl*sunVis
    +sky*occlusion*(.62+.6*n.y)
    +bounce*occlusion*(.6-.4*n.y);
  vec3 color=albedo*light;
  if(!wood){
    // Subtle waxy cuticle specular and grazing Fresnel sheen on sunlit foliage (suppressed inside crown).
    vec3 hv=normalize(sunDir-rd);
    float isNeedles=(hit.y==MAT_NEEDLES||hit.y==MAT_LARCH)?1.:0.;
    float specExp=mix(22.,34.,isNeedles);
    float specGain=mix(.065,.048,isNeedles);
    float fresnel=pow(1.-max(dot(n,-rd),0.),4.);
    float cuticle=(pow(max(dot(n,hv),0.),specExp)*specGain+fresnel*.026*ndl)*(1.-hit.z);
    color+=sunColor*sunVis*cuticle;
#ifndef FOLIAGE_VOLUME
    float through=hit.y==MAT_NEEDLES?.15:hit.y==MAT_SHRUB?.25:.6;
    color+=albedo*sunColor*sunVis*pow(sat(dot(rd,sunDir)),3.)*through*(1.-.5*hit.z);
#else
    color+=albedo*sunColor*sunVis*pow(sat(dot(rd,sunDir)),3.)*.25*(1.-.5*hit.z);
#endif
  }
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
  // Subtle waxy cuticle grazing sheen on exposed sunlit volume tips, faded smoothly with distance.
  float cuticleSheen=pow(1.-abs(mu),2.)*.038*(1.-smoothstep(.001,.005,d*pixelAngle));
  vec3 light=sunColor*sunVis*(view.reflects*(1.25-.5*mu+cuticleSheen)+view.glows*pow(sat(mu),3.))
    +view.skyLit*occlusion*(sky*1.1+bounce*.4);
  AirLayer a=airBetween(ro,rd,d,air);
  return light*a.transmit+a.glow*(1.-view.transmittance);
}

#endif
`;var sm=`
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
`;var cm=`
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
  // Close up, the sward is a layer of blades over dark soil; under trees the same slice march renders
  // patchy shade-tolerant forest understory (fern fronds and bilberry tufts) over needle duff, with zero new march loops.
  float understorey=sat(woods*1.6);
  vec3 floorCol=forestFloor(xz,fp,fine,woods);
  float closeRange=near*(1.-smoothstep(GRASS_NEAR*.5,GRASS_NEAR,footprintDistance))*step(.05,grassCover);
  float filteredLight=smoothstep(.15,.42,understorey)*(1.-smoothstep(.74,1.04,woods));
  float fernPatch=closeRange>0.&&understorey>.15?smoothstep(.42,.70,detailNoise(xz,.016,.41,fp).g)*filteredLight:0.;
  float bilberryPatch=closeRange>0.&&understorey>.15?smoothstep(.46,.74,detailNoise(xz,.009,.63,fp).b)*smoothstep(.18,.48,understorey)*(1.-smoothstep(.88,1.12,woods)):0.;
  float understoryCover=sat(max(fernPatch*.95,bilberryPatch*.75));
  float turfBladeView=closeRange*landSurf.a*(1.-FLOOR_BLADE_LOSS*understorey);
  float understoryView=closeRange*understoryCover;
  float bladeView=max(turfBladeView,understoryView);
  float understoryShare=bladeView>0.?sat(understoryView/(bladeView+1e-4)):0.;
  float slant=max(dot(-rd,nBase),0.);
  float meanShade=mix(.92,.76,slant);
  grass=mix(grass,floorCol,understorey*.9);
  if(bladeView>0.){
    float frondHeight=mix(.00042,.00095,fernPatch);
    float layerHeight=mix(swardHeight(xz,ground,drainage,sward),frondHeight,understoryShare);
    float layerDensity=mix(sward.density,mix(.68,.94,understoryCover),understoryShare);
    vec3 blade=grassBlades(p,rd,nBase,layerHeight,layerDensity);
    float hit=step(.001,blade.x);
    vec3 straw=vec3(.17,.14,.075);
    // Each blade has its own shade, and each clump leans toward dry or lush; some blades are dead straw,
    // more toward the tips of dry clumps.
    vec3 struck=swardColour(sat(sward.green+(blade.y-.48)*1.5),alpine,blade.z)*(.55+.9*sward.lit);
    // Harmonize close-up blade tint with the field parcel (wheat, hay, young crop, pasture) so blades match at handoff.
    vec3 fieldTint=landSurf.rgb/max(swardAlbedo(sward,alpine,fine,broad),vec3(.02));
    struck*=clamp(fieldTint,vec3(.55),vec3(1.65));
    float dead=step(.86-.25*smoothstep(.5,.9,blade.y)*blade.x*(1.-sward.green*.5),blade.z);
    struck=mix(struck,straw*(.7+.6*blade.z),dead);
    if(blade.x>.55&&blade.z>1.-flowerDrift(xz,0.,broad,ground,drainage,woods)*.28)struck=petalField(xz,0.,fine);
    // Shade-tolerant fern fronds and bilberry leaves in filtered woodland light.
    vec3 fernCol=mix(vec3(.034,.068,.020),vec3(.062,.094,.026),blade.y)*(.72+.56*blade.z);
    vec3 bilberryCol=mix(vec3(.024,.046,.017),vec3(.042,.064,.022),blade.z);
    vec3 understoryLeaf=mix(bilberryCol,fernCol,smoothstep(.15,.65,fernPatch));
    struck=mix(struck,understoryLeaf,understoryShare);
    vec3 baseDirt=mix(SOIL,floorCol,understorey);
    vec3 bladeColor=mix(baseDirt,struck,hit);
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
    // Footprint-filtered directional crown relief + clumped species stands (spruce, larch, broadleaf).
    float crownTile=.022;
    float crownResolve=resolvedAt(fp,crownTile);
    vec4 crowns=detailNoise(xz,crownTile,.5,fp);
    vec4 subCrowns=detailNoise(xz,.012,.31,fp);
    float crownHeight=crowns.b*.64+subCrowns.g*.36;
    float clump=mix(.56,smoothstep(.16,.84,crownHeight),crownResolve);

    // One directional offset tap along sunDir.xz estimates sun-facing crown tops vs leeward self-shadowing.
    float sunRelief=0.;
    vec2 sunHoriz=sunDir.xz/max(length(sunDir.xz),.15);
    float tapKm=.0075;
    if(crownResolve>.02){
      float crownSun=detailNoise(xz+sunHoriz*tapKm,crownTile,.5,fp).b*.64+subCrowns.r*.36;
      sunRelief=clamp((crownHeight-crownSun)*3.4,-.65,.85)*crownResolve*smoothstep(.02,.22,sunDir.y);
      if(detailed){
        vec2 orthoHoriz=vec2(-sunHoriz.y,sunHoriz.x);
        float crownOrtho=detailNoise(xz+orthoHoriz*tapKm,crownTile,.5,fp).b;
        vec2 canopySlope=(sunHoriz*(crownSun-crownHeight)+orthoHoriz*(crownOrtho-crowns.b))*(1.45*crownResolve*distantWoods);
        n=normalize(vec3(n.x-canopySlope.x*n.y,n.y,n.z-canopySlope.y*n.y));
      }
    }

    // Coherent species patches: broadleaf in moist lower hollows, spruce on mid slopes, larch groups higher up.
    vec4 standPatch=planarNoise(xz,.16,.71,fp);
    float bShare=broadleafShare(ground);
    float moistPocket=sat(drainage*1.4-convex*.5+.25);
    float broadleafGroup=sat(bShare*smoothstep(.24,.72,standPatch.g*.72+moistPocket*.28));
    float highElev=smoothstep(treeLine-.50,treeLine-.06,ground);
    float larchGroup=smoothstep(.46,.78,standPatch.b+.24*highElev)*(1.-broadleafGroup*.82)*(.28+.72*highElev);
    vec3 coniferCol=foliageColour(SPRUCE,crowns.r);
    vec3 broadCol=foliageColour(BROADLEAF,crowns.g);
    vec3 larchCol=foliageColour(LARCH,standPatch.r);
    woodsColour=mix(coniferCol,broadCol,broadleafGroup);
    woodsColour=mix(woodsColour,larchCol,larchGroup*.72);
    // Feathered young-tree/scrub rim along forest edges so edges never read as a dark wall.
    float edgeRim=smoothstep(.04,.35,distantWoods)*(1.-smoothstep(.35,.78,distantWoods));
    woodsColour=mix(woodsColour,vec3(.062,.082,.034),edgeRim*.42);
    woodsColour*=(.72+.62*clump)*(1.+sunRelief*.34)*standTint(xz);
    woodsAo*=mix(.90,.74+.42*clump+sunRelief*.16,crownResolve);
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
`;var um=`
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
`;var $m=`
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
`;var Dm=`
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
`;var ES=[ya,oD,lD,YE,GE,wE,OE,UE,zE,KE,jE,_E,VE,ZE,kE,WE,em,tm,am,lm,om,nm,rm,im,dm,sm,cm,um,$m,Dm].join("");function pm(o){return(o==="volume"?`#define FOLIAGE_VOLUME
`:"")+ES}var yi=1024,rf=oa/yi,mS=300,hm=16;class df{gl;programs;earthDemTexture;noiseVolume;constructor(o,i,c,u){this.gl=o;this.programs=i;this.earthDemTexture=c;this.noiseVolume=u}bake(o,i,c){let u=this.gl,D=this.createScratch();try{ht(u,Ee.earthDem,u.TEXTURE_2D,this.earthDemTexture),ht(u,Ee.noise,u.TEXTURE_3D,this.noiseVolume),this.programs.terrain.use({...o,earthDemTex:Ee.earthDem,noiseTex:Ee.noise,texSize:[oa,oa],tileSize:Sn,noiseTileSize:ad}),rd(u,D.source.framebuffer,oa),this.seed(D),this.erode(D.state,i),ht(u,Ee.bakeSource,u.TEXTURE_2D,D.source.texture),ht(u,Ee.bakeEroded,u.TEXTURE_2D,D.state[0].texture),ht(u,Ee.bakeOriginal,u.TEXTURE_2D,D.original.texture),this.programs.erosionResolve.use({source:Ee.bakeSource,eroded:Ee.bakeEroded,original:Ee.bakeOriginal,areaScale:rf*rf}),rd(u,c,oa)}finally{this.disposeScratch(D)}}createScratch(){let o=this.gl,i=()=>ef(o,o.RGBA32F,yi);return{source:ef(o,o.RG32F,oa),original:i(),state:[i(),i()]}}disposeScratch(o){for(let i of[o.source,o.original,...o.state])aD(this.gl,i)}seed(o){let i=this.gl;ht(i,Ee.bakeSource,i.TEXTURE_2D,o.source.texture),i.viewport(0,0,yi,yi);for(let c of[o.original,o.state[0]])i.bindFramebuffer(i.FRAMEBUFFER,c.framebuffer),this.programs.erosionSeed.use({source:Ee.bakeSource,factor:rf}),Ra(i);i.bindFramebuffer(i.FRAMEBUFFER,null)}erode(o,i){let c=this.gl,u={...i,texelKm:Sn/yi,state:Ee.bakeSource};c.viewport(0,0,yi,yi);for(let D=0;D<mS;D++)if(c.bindFramebuffer(c.FRAMEBUFFER,o[1].framebuffer),ht(c,Ee.bakeSource,c.TEXTURE_2D,o[0].texture),this.programs.erosionFlow.use({state:Ee.bakeSource}),Ra(c),c.bindFramebuffer(c.FRAMEBUFFER,o[0].framebuffer),ht(c,Ee.bakeSource,c.TEXTURE_2D,o[1].texture),this.programs.erosionStep.use(u),Ra(c),D%hm===hm-1)c.flush();c.bindFramebuffer(c.FRAMEBUFFER,null)}}var uD=64;function Am(o,i){let c=CS(o,i),u=Bm(fm(c,4)),D=Bm(fm(c,1)),h=new Float32Array(8192);for(let A=0;A<u.length;A++){let B=u[A]??0;h[A*2]=B,h[A*2+1]=Math.max(B,D[A]??0)}return h}function CS(o,i){let u=i/64,D=new Float32Array(4096).fill(1/0);for(let h=0;h<i;h++){let A=Math.floor(h/u)*64;for(let B=0;B<i;B++){let L=(h*i+B)*4,y=Math.min(o[L]??0,o[L+1]??0,o[L+2]??0,o[L+3]??0),S=A+Math.floor(B/u);if(y<(D[S]??1/0))D[S]=y}}return D}var bm=(o)=>(o%64+64)%64,Hm=(o,i)=>bm(i)*64+bm(o);function fm(o,i){let u=new Float32Array(o.length);for(let D=0;D<64;D++)for(let h=0;h<64;h++){let A=1/0;for(let B=-i;B<=i;B++)for(let L=-i;L<=i;L++){if(L*L+B*B>i*i+i)continue;A=Math.min(A,o[Hm(h+L,D+B)]??1/0)}u[D*64+h]=A}return u}function Bm(o){let i=o;for(let c=0;c<2;c++)i=FS(i);return i}function FS(o){let c=new Float32Array(o.length);for(let u=0;u<64;u++)for(let D=0;D<64;D++){let h=0;for(let A=-1;A<=1;A++)for(let B=-1;B<=1;B++)h+=o[Hm(D+B,u+A)]??0;c[u*64+D]=h/9}return c}var Vo=oa/2,TS=0.002;class sf{gl;height;surface;shadow;valleyFloor;framebuffers;heightfield;heightProbe=new Float32Array(Vo*Vo*4);programs;terrainKey="";shadowKey="";peak=1;constructor(o,i){this.gl=o;this.programs=i.programs;let c=oa;this.height=Ul(o,{internalFormat:o.RG32F,width:c,height:c,repeat:!0,mipmaps:!0}),this.surface=Ul(o,{internalFormat:i.surfaceFormat,width:c,height:c,repeat:!0}),this.shadow=Ul(o,{internalFormat:o.R8,width:c,height:c,repeat:!0}),this.valleyFloor=Ul(o,{internalFormat:o.RG32F,width:uD,height:uD,repeat:!0});let u=Ul(o,{internalFormat:o.RGBA32F,width:Vo,height:Vo});this.framebuffers={height:_o(o,this.height),surface:_o(o,this.surface),shadow:_o(o,this.shadow),probe:_o(o,u)},this.heightfield=new df(o,i.programs,i.earthDemTexture,i.noiseVolume)}get peakHeight(){return this.peak}prepare(o){if(o.terrainKey!==this.terrainKey)this.bakeTerrain(o),this.terrainKey=o.terrainKey,this.shadowKey="";if(o.shadowKey!==this.shadowKey)this.bakeShadow(o),this.shadowKey=o.shadowKey}bindTextures(){let o=this.gl;ht(o,Ee.height,o.TEXTURE_2D,this.height),ht(o,Ee.surface,o.TEXTURE_2D,this.surface),ht(o,Ee.shadow,o.TEXTURE_2D,this.shadow),ht(o,Ee.valleyFloor,o.TEXTURE_2D,this.valleyFloor)}groundHeight(o,i){let c=oa/Sn,u=o*c-0.5,D=i*c-0.5,h=Math.floor(u),A=Math.floor(D),B=u-h,L=D-A,y=(I,H)=>this.neighbourhoodPeak(I,H),S=y(h,A)*(1-B)+y(h+1,A)*B,R=y(h,A+1)*(1-B)+y(h+1,A+1)*B;return S*(1-L)+R*L+TS}neighbourhoodPeak(o,i){let c=-1/0;for(let u=-1;u<=1;u++)for(let D=-1;D<=1;D++)c=Math.max(c,this.heightTexel(o+D,i+u));return c}heightTexel(o,i){let c=(o%oa+oa)%oa,u=(i%oa+oa)%oa,D=((u>>1)*Vo+(c>>1))*4;return this.heightProbe[D+(c&1)+(u&1)*2]??0}bakeTerrain(o){let i=this.gl,c=oa;this.heightfield.bake(o.terrain,o.erosion,this.framebuffers.height),ht(i,Ee.height,i.TEXTURE_2D,this.height),i.generateMipmap(i.TEXTURE_2D),this.programs.surface.use({heightTex:Ee.height,texelKm:Sn/c}),rd(i,this.framebuffers.surface,c),this.readHeightProbe(),this.uploadValleyFloor()}uploadValleyFloor(){let o=this.gl,i=uD;ht(o,Ee.valleyFloor,o.TEXTURE_2D,this.valleyFloor),o.texSubImage2D(o.TEXTURE_2D,0,0,0,i,i,o.RG,o.FLOAT,Am(this.heightProbe,Vo))}readHeightProbe(){let o=this.gl;o.bindFramebuffer(o.FRAMEBUFFER,this.framebuffers.probe),o.viewport(0,0,Vo,Vo),this.programs.probe.use({heightTex:Ee.height}),Ra(o),o.readPixels(0,0,Vo,Vo,o.RGBA,o.FLOAT,this.heightProbe),o.bindFramebuffer(o.FRAMEBUFFER,null);let i=-1/0;for(let c=0;c<this.heightProbe.length;c++){let u=this.heightProbe[c]??0;if(u>i)i=u}this.peak=i===-1/0?0:i}bakeShadow(o){let i=oa;ht(this.gl,Ee.height,this.gl.TEXTURE_2D,this.height),this.programs.shadow.use({heightTex:Ee.height,sunDir:o.sunDir,tileSize:Sn,maxHeight:this.peak,waterLevel:o.waterLevel,texSize:[i,i]}),rd(this.gl,this.framebuffers.shadow,i)}}function Pm(o,i,c){let u=qE(c),D=o.createTexture();o.bindTexture(o.TEXTURE_3D,D),o.texStorage3D(o.TEXTURE_3D,1,o.RGBA8,u.width,u.height,u.depth);for(let A of[o.TEXTURE_WRAP_S,o.TEXTURE_WRAP_T,o.TEXTURE_WRAP_R])o.texParameteri(o.TEXTURE_3D,A,o.CLAMP_TO_EDGE);o.texParameteri(o.TEXTURE_3D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_3D,o.TEXTURE_MAG_FILTER,o.LINEAR);let h=o.createFramebuffer();o.bindFramebuffer(o.FRAMEBUFFER,h),o.viewport(0,0,u.width,u.height);for(let A=0;A<u.depth;A++)o.framebufferTextureLayer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,D,0,A),i.use({layer:A,tileSize:[u.tileWidth,u.tileHeight,u.tileDepth],tileCount:nD}),Ra(o);return o.bindFramebuffer(o.FRAMEBUFFER,null),o.deleteFramebuffer(h),{texture:D,dimensions:u}}var $D=(o)=>o%2,cf=28,uf=14,Lm=8,Im=0.001,RS=0.00065,yS=3840;class lc{gl;earthDem;programs;tracePrograms=new Map;terrain;targets;noiseVolume;treeVolume;blueNoiseTable;earthDemTexture;starMap;readyCrowns=new Set;hasBakedTerrain=!1;previewNeedsDetail=!1;capabilities;constructor(o,i,c){this.gl=o;this.earthDem=i;this.capabilities=sE(o),o.disable(o.DITHER),this.programs={terrain:Ka(o,FE,"Terrain"),erosionFlow:Ka(o,RE,"Erosion flow"),erosionStep:Ka(o,yE,"Erosion step"),erosionSeed:Ka(o,SE,"Erosion seed"),erosionResolve:Ka(o,xE,"Erosion resolve"),surface:Ka(o,QE,"Surface"),shadow:Ka(o,JE,"Shadow"),probe:Ka(o,gE,"Probe"),noise:Ka(o,ME,"Noise"),tree:Ka(o,NE,"Tree volume"),finish:Ka(o,vE,"Finish")},this.earthDemTexture=n8(o,i),this.noiseVolume=PE(o,this.programs.noise),this.treeVolume=Pm(o,this.programs.tree,this.capabilities.deviceClass),this.terrain=new sf(o,{surfaceFormat:this.capabilities.surfaceFormat,programs:this.programs,earthDemTexture:this.earthDemTexture,noiseVolume:this.noiseVolume}),this.targets=new tf(o,this.capabilities),this.blueNoiseTable=HE(o),this.starMap=new nf(o,{deviceClass:this.capabilities.deviceClass,maxTextureSize:o.getParameter(o.MAX_TEXTURE_SIZE),onReady:()=>c?.()})}static create(o,i,c){let u=o.getContext("webgl2",{alpha:!1,depth:!1,antialias:!1,preserveDrawingBuffer:!0,powerPreference:"high-performance"});if(!u)throw Error("Landscape Lab needs WebGL 2. Turn on graphics acceleration and reload.");return new lc(u,i,c)}dispose(){this.starMap.dispose()}isReady(o){if(this.readyCrowns.has(o.crowns))return!0;if(![...Object.values(this.programs),this.trace(o.crowns)].every((c)=>c.isReady()))return!1;return this.readyCrowns.add(o.crowns),!0}trace(o){let i=this.tracePrograms.get(o);if(i)return i;let c=Ka(this.gl,pm(o),o==="volume"?"Trace (volume crowns)":"Trace");return this.tracePrograms.set(o,c),c}get accumQuantized(){return this.capabilities.accumulation==="rgba8"?1:0}get isContextLost(){return this.gl.isContextLost()}get maxImageSize(){let o=this.gl;return Math.min(o.getParameter(o.MAX_TEXTURE_SIZE),o.getParameter(o.MAX_RENDERBUFFER_SIZE))}prepare(o){ht(this.gl,Ee.earthDem,this.gl.TEXTURE_2D,this.earthDemTexture),this.terrain.prepare(o),this.hasBakedTerrain=!0}groundHeight(o,i){return this.terrain.groundHeight(o,i)}surfaceLevel(o,i,c){return Math.max(this.groundHeight(i,c),o.waterLevel)}surfaceLevelForFrame(o){let i=o.camera.lat??o.scene.earth.latDeg,c=o.camera.lon??o.scene.earth.lonDeg,u=Math.max(Tn(this.earthDem,i,c).elevationKm,o.scene.waterLevel);if(!this.hasBakedTerrain||o.camera.altitude>=cf)return u;let D=this.surfaceLevel(o.scene,o.camera.x,o.camera.z);if(o.camera.altitude<=uf)return D;let h=(o.camera.altitude-uf)/(cf-uf),A=h*h*(3-2*h);return D*(1-A)+u*A}basis(o){return i8(o.camera,this.surfaceLevelForFrame(o))}createTarget(o,i){return this.targets.create(o,i)}createStillTarget(o,i){return this.targets.createStill(o,i)}disposeTarget(o){this.targets.dispose(o)}async prepareStillStarMap(o,i,c){if(o.stars<=Im&&i<Lm)return;if(await this.starMap.ensureRuntimeForExport(),c>=yS&&this.starMap.canUseDetail)await this.starMap.ensureDetail()}releaseStillStarMap(){if(!this.previewNeedsDetail)this.starMap.releaseDetail()}accumulate(o,i,c,u){let D=this.gl;if(!this.hasBakedTerrain||i.camera.altitude<cf)this.prepare(i.scene);let h=$D(o.samples),A=$D(o.samples+1),B=o.samples,L=this.basis(i),y=i.camera.lat??i.scene.earth.latDeg,S=i.camera.lon??i.scene.earth.lonDeg,R=Ii(y,S),I=v$(R,ad).frac;if(i.scene.stars>Im||i.camera.altitude>=Lm){if(this.starMap.requestRuntime(),c!==2&&!u){let g=2*L.tanHalfFov/Math.max(1,o.height);if(this.previewNeedsDetail=g<RS&&this.starMap.canUseDetail,this.previewNeedsDetail)this.starMap.ensureDetail();else this.starMap.releaseDetail()}}let N=hE({latDeg:y,emitterDir:i.scene.sunDir,isMoonlight:i.scene.isMoonlight}),M=this.starMap.state;if(D.bindFramebuffer(D.FRAMEBUFFER,o.framebuffers[h]),D.viewport(0,0,o.width,o.height),this.setScissor(u),this.bindBakedTextures(),ht(D,Ee.history,D.TEXTURE_2D,o.textures[A]),this.trace(i.scene.crowns).use({...i.scene.shading,...fE(i),heightTex:Ee.height,surfaceTex:Ee.surface,shadowTex:Ee.shadow,valleyFloorTex:Ee.valleyFloor,noiseTex:Ee.noise,treeTex:Ee.tree,treeTileSize:[this.treeVolume.dimensions.tileWidth,this.treeVolume.dimensions.tileHeight,this.treeVolume.dimensions.tileDepth],blueNoiseTex:Ee.blueNoise,earthDemTex:Ee.earthDem,starMapTex:Ee.starMap,starMapFaceSize:M.faceSize,starMapEncoded:M.encoded,earthEast:R.east,earthUp:R.up,earthNorth:R.north,weatherAnchor:i.scene.weatherAnchor,cloudOriginFrac:I,celestialEast:N.east,celestialUp:N.up,celestialNorth:N.north,cameraAltitudeKm:i.camera.altitude,blueSequence:[B*0.8191725134%1,B*0.6710436067%1,B*0.5497004779%1],history:Ee.history,accumQuantized:this.accumQuantized,resolution:[o.width,o.height],subpixel:[(B*0.754877666+0.5)%1-0.5,(B*0.56984029+0.5)%1-0.5],sequence:B*0.61803398875%1,blend:B/(B+1),eye:L.eye,camForward:L.forward,camRight:L.right,camUp:L.up,tanHalfFov:L.tanHalfFov,tileSize:Sn,maxHeight:this.terrain.peakHeight,quality:c}),Ra(D),D.disable(D.SCISSOR_TEST),!u)this.completeSample(o)}completeSample(o){let i=this.gl;i.bindFramebuffer(i.FRAMEBUFFER,null),ht(i,Ee.image,i.TEXTURE_2D,o.textures[$D(o.samples)]),i.generateMipmap(i.TEXTURE_2D),o.samples+=1}resolve(o,i,c){let u=this.gl,D=o.textures[$D(o.samples+1)];u.bindFramebuffer(u.FRAMEBUFFER,c.framebuffer),u.viewport(0,0,c.width,c.height),ht(u,Ee.image,u.TEXTURE_2D,D),this.programs.finish.use({...i.scene.grade,...BE(this.basis(i),i.scene,o.width/o.height),image:Ee.image,accumQuantized:this.accumQuantized,resolution:[c.width,c.height],sourceHeight:o.height}),Ra(u)}readImage(o,i){let c=this.gl,{width:u,height:D,readback:h}=o;if(!h)throw Error("readImage needs a target made by createStillTarget.");this.resolve(o,i,{framebuffer:h.framebuffer,width:u,height:D});let A=new Uint8ClampedArray(u*D*4),B=u*4,L=Math.max(1,Math.floor(16777216/B));for(let y=0;y<D;y+=L){let S=Math.min(L,D-y),R=new Uint8Array(S*B);c.readPixels(0,y,u,S,c.RGBA,c.UNSIGNED_BYTE,R);for(let I=0;I<S;I++)A.set(R.subarray(I*B,(I+1)*B),(D-1-(y+I))*B)}return c.bindFramebuffer(c.FRAMEBUFFER,null),new ImageData(A,u,D)}readCanvas(){let o=this.gl,{width:i,height:c}=o.canvas,u=i*4,D=new Uint8Array(u*c);o.bindFramebuffer(o.FRAMEBUFFER,null),o.readPixels(0,0,i,c,o.RGBA,o.UNSIGNED_BYTE,D);let h=new Uint8ClampedArray(u*c);for(let A=0;A<c;A++)h.set(D.subarray(A*u,(A+1)*u),(c-1-A)*u);return new ImageData(h,i,c)}setScissor(o){let i=this.gl;if(!o)return;i.enable(i.SCISSOR_TEST),i.scissor(o.x,o.y,o.width,o.height)}bindBakedTextures(){let o=this.gl;this.terrain.bindTextures(),ht(o,Ee.noise,o.TEXTURE_3D,this.noiseVolume),ht(o,Ee.tree,o.TEXTURE_3D,this.treeVolume.texture),ht(o,Ee.blueNoise,o.TEXTURE_2D,this.blueNoiseTable),ht(o,Ee.earthDem,o.TEXTURE_2D,this.earthDemTexture),ht(o,Ee.starMap,o.TEXTURE_CUBE_MAP,this.starMap.state.texture)}}var DD=0.008,SS=[0,1.5,3,4.8,6.8,9],xS=12,Em=16,mm=[0.8,1.8,3.2,5.2,7.8,11.5];function QS(o,i,c,u,D){let h=Math.sin(c),A=Math.cos(c),B=A,L=-h,y=0,S=0,R=!1;for(let ee=0;ee<mm.length;ee++){let w=mm[ee],V=o+h*w,ie=i+A*w,le=D(V,ie)-u;if(ee<=1){if(le>0.08){R=!0;break}if(le<=DD)y+=1.8}else if(ee===2)if(le<=DD)y+=1.5;else S=Math.max(S,Math.min(le,1.9));else if(le<=DD)y+=0.7;else S=Math.max(S,Math.min(le,2.2))}if(R||y<2.2)return-1e6;let I=Math.max(0,D(o+h*2.8-B*2.4,i+A*2.8-L*2.4)-u),H=Math.max(0,D(o+h*2.8+B*2.4,i+A*2.8+L*2.4)-u),N=Math.min(I,1.4)+Math.min(H,1.4),M=Math.max(0,D(o-B*0.9,i-L*0.9)-u),g=Math.max(0,D(o+B*0.9,i+L*0.9)-u),Y=(M>0.15?2.5:0)+(g>0.15?2.5:0);return y*1.15+N*1.35+S*2.4-Y}function Cm(o,i,c){if(o.altitude>=12)return o;let u=Number(i.terrain.fjordStrength??0),D=Number(i.terrain.hasValleyLake??0)>0.5,h=Number(i.terrain.hasLake??0)>0.5;if(!(u>=0.35||D||h))return o;let B=i.waterLevel,L=null;for(let R of SS){let I=R===0?1:xS;for(let H=0;H<I;H++){let N=H*Math.PI*2/I,M=Math.sin(N)*R,g=Math.cos(N)*R;if(c(M,g)>B+DD)continue;for(let Y=0;Y<Em;Y++){let ee=Y*Math.PI*2/Em-Math.PI,w=QS(M,g,ee,B,c)-R*0.12;if(!L||w>L.score)L={x:M,z:g,yaw:ee,score:w}}}}if(!L||L.score<1.5)return o;let y=u>=0.35,S=i.earth.localReliefKm>=0.9&&!y;return{...o,x:Number(L.x.toFixed(3)),z:Number(L.z.toFixed(3)),altitude:rl(y?0.11:S?0.32:0.16),yaw:Number(L.yaw.toFixed(4)),pitch:Ol((y?-1.5:S?-1.5:0.5)*nl)}}var Fm=24,Tm=2400000,JS=420000,gS=900000,MS=16,XS=200,qS=2,Rm={width:640,height:360},ym=0.85,NS=640,vS=50,YS=40,GS=24,$f=28,wS=8,OS=0.001,US=0.25,zS=0.15,KS=[-8,75],jS=16,_S=400,VS=1.5,Sm=120,Mm=new Set(["KeyW","KeyA","KeyS","KeyD"]),ZS=new Set([...Mm,"KeyQ","KeyE","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"]);function kS(o){let i=o.deltaMode===1?jS:o.deltaMode===2?_S:1;return Math.max(-Sm,Math.min(Sm,o.deltaY*i))}var Df=()=>new Promise((o)=>requestAnimationFrame(o)),xm=(o=0)=>new Promise((i)=>setTimeout(i,o));class Xm extends Error{constructor(o){super("This device ran out of graphics memory while preparing the picture, even at a small size. "+"Close other tabs and apps, then try Draft quality at “This screen”. "+`(Technical detail: ${o.message})`);this.name="StillMemoryError"}}function WS(o,i,c){let u=[];for(let D=0;D<i;D+=c)for(let h=0;h<o;h+=c)u.push({x:h,y:D,width:Math.min(c,o-h),height:Math.min(c,i-D)});return u}function Qm(o,i){let u=new OffscreenCanvas(o.width,o.height).getContext("2d");if(!u)return o;return u.putImageData(o,0,0),i(u),u.getImageData(0,0,o.width,o.height)}function Jm(o,i){return _$(o,i)}function gm(o,i,c){if(c.lat!==void 0&&c.lon!==void 0)return Ei(o,c.lat,c.lon);return Us(o,i.seed)}class pf{canvas;listener;renderer;earthDem;settings;scene;cameraState;mode="look";target=null;targetKey="";lastInteraction=0;lastTick=0;drag=null;pointers=new Map;pinchDistance=null;contextLost=!1;pointerClient=null;canvasRect=null;keys=new Set;boost=!1;busy=!1;traceVersion=0;cameraVersion=0;gradeDirty=!1;liveTerrainStale=!1;cachedSurfaceElevationKm=0;cloudOffset=[0,0];weatherAnchor=null;earthCache=null;lastIdleSampleAt=0;yieldIdleFrame=!1;pendingCameraNotify=!1;pendingSunNotify=null;notifyFrame=0;viewListeners=new Set;stillQueue=Promise.resolve();thumbnailQueue=Promise.resolve();animation=0;clock=0;playing=!1;resizeObserver;constructor(o,i,c,u,D){this.canvas=o;this.listener=D;this.earthDem=i,this.renderer=lc.create(o,i,()=>this.onStarMapReady()),this.settings=c,this.cameraState=u,this.scene=so(c,this.resolveLocation(c,u)),this.weatherAnchor=this.scene.weatherAnchor,this.cachedSurfaceElevationKm=this.renderer.surfaceLevelForFrame({scene:this.scene,camera:u,time:0}),this.resizeObserver=new ResizeObserver(()=>this.resize()),this.resizeObserver.observe(o),this.resize(),this.attachInput(),this.scheduleTick()}resolveLocation(o,i){let c=i.lat!==void 0&&i.lon!==void 0?`c:${i.lat},${i.lon}`:`s:${o.seed}`;if(this.earthCache&&this.earthCache.key===c)return this.earthCache.location;let u=gm(this.earthDem,o,i);return this.earthCache={key:c,location:u},u}ensureLiveTerrain(){if(!this.liveTerrainStale||this.contextLost||this.cameraState.altitude>=$f||!this.rendererReady())return;this.renderer.prepare(this.scene),this.liveTerrainStale=!1}scheduleTick(){if(this.animation===0&&!this.contextLost)this.animation=requestAnimationFrame(this.tick)}notifyViewListeners(){for(let o of this.viewListeners)o()}subscribeView(o){return this.viewListeners.add(o),()=>this.viewListeners.delete(o)}scheduleUiNotify(){if(this.notifyFrame!==0)return;this.notifyFrame=requestAnimationFrame(()=>{this.notifyFrame=0,this.flushUiNotifications()})}flushUiNotifications(){if(this.notifyFrame!==0)cancelAnimationFrame(this.notifyFrame),this.notifyFrame=0;if(this.pendingSunNotify){let o=this.pendingSunNotify;this.pendingSunNotify=null,this.listener.onSunDrag(o)}if(this.pendingCameraNotify)this.pendingCameraNotify=!1,this.listener.onCameraChange(this.cameraState)}get earthLocation(){return this.resolveLocation(this.settings,this.cameraState)}get resolvedScene(){return this.scene}get camera(){return this.cameraState}get surfaceElevationKm(){if(this.liveTerrainStale)return this.cachedSurfaceElevationKm;return this.cachedSurfaceElevationKm=this.renderer.surfaceLevelForFrame({scene:this.scene,camera:this.cameraState,time:this.clock}),this.cachedSurfaceElevationKm}get aspect(){return this.canvas.width/Math.max(1,this.canvas.height)}get maxImageSize(){return this.renderer.maxImageSize}get deviceClass(){return this.renderer.capabilities.deviceClass}get capabilities(){return this.renderer.capabilities}get exportTileEdge(){return tD[this.deviceClass].exportTile}screenBrightness(){return W$(this.renderer.readCanvas())}checkStillSupport(){if(this.busy)return{available:!0,precisionNotice:this.precisionNotice};try{return this.renderer.disposeTarget(this.renderer.createStillTarget(Rm.width,Rm.height)),{available:!0,precisionNotice:this.precisionNotice}}catch(o){if(!(o instanceof xn))throw o;return{available:!1,reason:`This device cannot prepare a picture of any size right now: it ran out of graphics memory. Close other tabs and apps, then open this panel again. (Technical detail: ${o.message})`}}}get precisionNotice(){return this.renderer.capabilities.accumulation==="rgba8"?nE:null}captureView(o){let i=this.renderer.readCanvas();if(!o)return i;this.ensureLiveTerrain();let c={scene:this.scene,camera:this.cameraState,time:this.clock};return Qm(i,(u)=>o(u,this.viewOf(c,i.width,i.height)))}withCloudOffset(o){let[i,c]=this.cloudOffset,u=this.weatherAnchor??o.weatherAnchor;if(i===0&&c===0&&u===o.weatherAnchor)return o;let[D,h]=o.cloudShift;return{...o,cloudShift:[D+i,h+c],weatherAnchor:u}}resolveCurrentScene(o,i){return this.withCloudOffset(so(o,this.resolveLocation(o,i)))}setSettings(o){if(qb(this.settings,o))return;let i=Nb(this.settings,o);if(this.settings=o,this.scene=this.resolveCurrentScene(o,this.cameraState),i&&this.target&&this.target.samples>0){this.gradeDirty=!0,this.scheduleTick();return}this.traceVersion+=1,this.touch()}setView(o,i){let c={...i,pitch:Ol(i.pitch),altitude:rl(i.altitude)},u=!qb(this.settings,o),D=c.x!==this.cameraState.x||c.z!==this.cameraState.z||c.altitude!==this.cameraState.altitude||c.yaw!==this.cameraState.yaw||c.pitch!==this.cameraState.pitch||c.fov!==this.cameraState.fov||c.lat!==this.cameraState.lat||c.lon!==this.cameraState.lon;if(!u&&!D)return this.cameraState;let h=u&&!D&&Nb(this.settings,o);if(this.settings=o,this.cameraState=c,this.cloudOffset=[0,0],this.scene=so(o,this.resolveLocation(o,c)),this.weatherAnchor=this.scene.weatherAnchor,h&&this.target&&this.target.samples>0)return this.gradeDirty=!0,this.scheduleTick(),this.cameraState;if(u)this.traceVersion+=1;if(D)this.cameraVersion+=1;return this.touch(),this.notifyViewListeners(),this.cameraState}frameScenicView(o,i){let c={...i,pitch:Ol(i.pitch),altitude:rl(i.altitude)},u=so(o,this.resolveLocation(o,c)),D=c;if(c.altitude<$f&&!this.contextLost&&this.rendererReady())this.renderer.prepare(u),this.liveTerrainStale=!1,D=Cm(c,u,(h,A)=>this.renderer.groundHeight(h,A));return this.setView(o,D)}setMode(o){this.mode=o}setPlaying(o){if(this.playing===o)return;if(this.playing=o,o){this.scheduleTick();return}this.scheduleTick()}birdView(o,i){return this.ensureLiveTerrain(),this.viewOf({scene:this.scene,camera:this.cameraState,time:this.clock},o,i)}viewOf(o,i,c){return{basis:this.renderer.basis(o),width:i,height:c,haze:o.scene.haze,groundHeight:(u,D)=>this.renderer.groundHeight(u,D)}}setCamera(o){let i={...o,pitch:Ol(o.pitch),altitude:rl(o.altitude)},c=i.lat!==this.cameraState.lat||i.lon!==this.cameraState.lon;if(this.cameraState=i,this.cameraVersion+=1,c)this.cloudOffset=[0,0],this.scene=so(this.settings,this.resolveLocation(this.settings,i)),this.weatherAnchor=this.scene.weatherAnchor;this.touch(),this.notifyViewListeners()}applyFlightCamera(o){let i={...o,pitch:Ol(o.pitch),altitude:rl(o.altitude)},c=oE(i,this.scene.earth);if(!(c.lat!==this.cameraState.lat||c.lon!==this.cameraState.lon)){this.cameraState=c,this.cameraVersion+=1,this.touch(),this.notifyViewListeners();return}this.cloudOffset=[this.cloudOffset[0]+i.x,this.cloudOffset[1]+i.z];let D=this.resolveCurrentScene(this.settings,c),h=c;if(c.altitude<$f&&this.rendererReady()&&!this.contextLost){let A=this.renderer.surfaceLevel(this.scene,i.x,i.z);this.renderer.prepare(D),this.liveTerrainStale=!1;let B=this.renderer.surfaceLevel(D,c.x,c.z);h={...c,altitude:rl(A+i.altitude-B)}}this.scene=D,this.cameraState=h,this.cameraVersion+=1,this.touch(),this.notifyViewListeners()}renderStill(o){let i=this.stillQueue.then(()=>this.renderStillNow(o,!1));return this.stillQueue=i.catch(()=>{return}),i}renderThumbnail(o){let i=this.thumbnailQueue.then(()=>this.renderStillNow(o,!0));return this.thumbnailQueue=i.catch(()=>{return}),i}isMainViewPending(){if(this.contextLost||!this.rendererReady())return!0;if(this.isInteracting(performance.now()))return!0;if(this.playing)return!1;let o=this.currentIdleTargetKey();return!this.target||this.targetKey!==o||this.target.samples<Fm}currentIdleTargetKey(){let o=this.canvas.width*this.canvas.height,i=Math.min(1,Math.sqrt(Tm/Math.max(1,o))),c=Math.max(1,Math.round(this.canvas.width*i)),u=Math.max(1,Math.round(this.canvas.height*i));return`${this.traceVersion}|${this.cameraVersion}|${c}|${u}|0`}async waitForMainPriority(o){while(this.busy||this.isMainViewPending()){if(o?.aborted)throw new DOMException("Render cancelled","AbortError");await Df()}if(o?.aborted)throw new DOMException("Render cancelled","AbortError")}async renderStillNow(o,i){let c=o.camera.lat!==void 0&&o.camera.lon!==void 0&&this.earthCache?.key===`c:${o.camera.lat},${o.camera.lon}`?this.earthCache.location:gm(this.earthDem,o.settings,o.camera),u=so(o.settings,c);while(!this.renderer.isReady(u)){if(o.signal?.aborted)throw new DOMException("Render cancelled","AbortError");await Df()}if(i)await xm(GS),await this.waitForMainPriority(o.signal);if(o.signal?.aborted)throw new DOMException("Render cancelled","AbortError");this.busy=!0;try{if(!i)this.releasePreviewTarget();if(!i)await this.renderer.prepareStillStarMap(u,o.camera.altitude,Math.max(o.width,o.height));if(o.signal?.aborted)throw new DOMException("Render cancelled","AbortError");let D=this.allocateStillTarget(o.width,o.height,i);try{if(u.terrainKey!==this.scene.terrainKey||u.shadowKey!==this.scene.shadowKey)this.liveTerrainStale=!0;return await this.accumulateStill(D,u,o,i)}finally{this.renderer.disposeTarget(D)}}finally{if(!i)this.renderer.releaseStillStarMap();if(this.busy=!1,this.isMainViewPending()||this.gradeDirty)this.scheduleTick()}}async accumulateStill(o,i,c,u){let{width:D,height:h}=o,{samples:A}=c,B=u?Ws.preview:Ws.final,L={scene:i,camera:{...c.camera,fov:d8(c.camera.fov,this.aspect,D/h)},time:this.clock},y=WS(D,h,this.exportTileEdge),S=y.length*A,R=0,I=1;for(let N=0;N<A;N++){for(let M=0;M<y.length;){if(u&&this.isMainViewPending())this.busy=!1,this.scheduleTick(),await this.waitForMainPriority(c.signal),this.busy=!0;let g=performance.now(),Y=Math.min(y.length,M+I);for(;M<Y;M++)this.renderer.accumulate(o,L,B,y[M]);if(R+=I,c.onProgress?.(Math.min(1,R/S)),u)await xm(0);if(await Df(),c.signal?.aborted)throw new DOMException("Render cancelled","AbortError");I=performance.now()-g<vS?I+1:Math.max(1,I-1)}this.renderer.completeSample(o)}let H=this.renderer.readImage(o,L);return c.decorate?Qm(H,(N)=>c.decorate?.(N,this.viewOf(L,D,h))):H}releasePreviewTarget(){if(this.target)this.renderer.disposeTarget(this.target);this.target=null,this.targetKey=""}allocateStillTarget(o,i,c=!1){let u=o,D=i,h=!c;for(;;)try{return this.renderer.createStillTarget(u,D)}catch(A){if(!(A instanceof xn))throw A;if(!h){this.releasePreviewTarget(),h=!0;continue}let B={width:Math.floor(u*ym),height:Math.floor(D*ym)};if(Math.max(B.width,B.height)<NS)throw new Xm(A);({width:u,height:D}=B)}}dispose(){if(cancelAnimationFrame(this.animation),this.animation=0,this.notifyFrame!==0)cancelAnimationFrame(this.notifyFrame),this.notifyFrame=0;if(this.viewListeners.clear(),this.resizeObserver.disconnect(),this.detachInput(),this.target)this.renderer.disposeTarget(this.target);this.renderer.dispose()}onStarMapReady(){if(this.busy)return;if(!(this.scene.stars>OS||this.cameraState.altitude>=wS))return;if(this.target)this.target.samples=0;this.targetKey="",this.scheduleTick()}touch(){this.lastInteraction=performance.now(),this.yieldIdleFrame=!1,this.scheduleTick()}resize(){let o=Math.min(devicePixelRatio,qS),i=Math.max(1,Math.round(this.canvas.clientWidth*o)),c=Math.max(1,Math.round(this.canvas.clientHeight*o)),u=this.canvas.getBoundingClientRect();if(this.canvasRect={left:u.left,top:u.top,width:u.width,height:u.height},i===this.canvas.width&&c===this.canvas.height)return;this.canvas.width=i,this.canvas.height=c,this.targetKey="",this.scheduleTick(),this.notifyViewListeners()}isInteracting(o){return this.drag!==null||this.keys.size>0||o-this.lastInteraction<XS}tick=(o)=>{this.animation=0;let i=Math.min(0.1,(o-(this.lastTick||o))/1000);if(this.lastTick=o,this.contextLost)return;if(this.busy||!this.rendererReady()){this.scheduleTick();return}if(this.flyWithKeys(i),this.playing)this.clock+=i;let c=this.isInteracting(o),u=this.playing&&!c,D=c?JS:u?gS:Tm,h=this.canvas.width*this.canvas.height,A=Math.min(1,Math.sqrt(D/Math.max(1,h))),B=Math.max(1,Math.round(this.canvas.width*A)),L=Math.max(1,Math.round(this.canvas.height*A)),y=this.ensureTarget(B,L,c),S=c||u?1:Fm,R={scene:this.scene,camera:this.cameraState,time:this.clock};if(!u&&y.samples>=S){if(this.gradeDirty)this.renderer.resolve(y,R,{framebuffer:null,width:this.canvas.width,height:this.canvas.height}),this.gradeDirty=!1;if(c||this.playing||this.keys.size>0||this.drag!==null)this.scheduleTick();return}if(!c&&!u&&y.samples>0&&this.yieldIdleFrame){this.yieldIdleFrame=!1,this.scheduleTick();return}if(u&&y.samples>=MS+2)y.samples-=2;if(this.renderer.accumulate(y,R,c?Ws.motion:Ws.preview),this.liveTerrainStale=!1,this.cachedSurfaceElevationKm=this.renderer.surfaceLevelForFrame(R),this.renderer.resolve(y,R,{framebuffer:null,width:this.canvas.width,height:this.canvas.height}),this.gradeDirty=!1,this.listener.onConverge(u?S:y.samples,S),!c&&!u){if(this.lastIdleSampleAt>0&&o-this.lastIdleSampleAt>YS)this.yieldIdleFrame=!0;this.lastIdleSampleAt=o}else this.lastIdleSampleAt=0;if(u||c||this.playing||this.keys.size>0||this.drag!==null||y.samples<S)this.scheduleTick()};rendererReady(){try{return this.renderer.isReady(this.scene)}catch(o){return cancelAnimationFrame(this.animation),this.animation=0,this.listener.onError(o instanceof Error?o.message:String(o)),!1}}ensureTarget(o,i,c){let u=`${this.traceVersion}|${this.cameraVersion}|${o}|${i}|${c?1:0}`;if(!(this.target&&this.target.width===o&&this.target.height===i)){if(this.target)this.renderer.disposeTarget(this.target);this.target=this.renderer.createTarget(o,i)}else if(u!==this.targetKey&&this.target)this.target.samples=0;return this.targetKey=u,this.target}hasSteeringKey(){for(let o of Mm)if(this.keys.has(o))return!0;return!1}currentCursorOffset(){if(!this.pointerClient||!this.canvasRect)return null;return aE(this.pointerClient,this.canvasRect)}flyWithKeys(o){if(this.keys.size===0)return;this.ensureLiveTerrain();let i=(...D)=>D.some((h)=>this.keys.has(h)),c={forward:(i("KeyW","ArrowUp")?1:0)-(i("KeyS","ArrowDown")?1:0),strafe:(i("KeyD","ArrowRight")?1:0)-(i("KeyA","ArrowLeft")?1:0),climb:(i("KeyE")?1:0)-(i("KeyQ")?1:0),speedScale:this.boost?tE:1,steering:this.drag===null&&this.hasSteeringKey()?this.currentCursorOffset():null},u=lE(this.cameraState,c,{deltaSeconds:o,surfaceLevel:(D,h)=>this.renderer.surfaceLevel(this.scene,D,h)});this.applyFlightCamera(u),this.pendingCameraNotify=!0,this.scheduleUiNotify()}moveCameraForward(o){this.ensureLiveTerrain();let i=this.cameraState,c=Math.cos(i.pitch),u=Math.sin(i.yaw)*c*o,D=Math.sin(i.pitch)*o,h=Math.cos(i.yaw)*c*o,A=i.x+u,B=i.z+h,L=i.altitude<Vb?this.renderer.surfaceLevel(this.scene,A,B)-this.renderer.surfaceLevel(this.scene,i.x,i.z):0;this.applyFlightCamera({...i,x:A,z:B,altitude:rl(i.altitude+D-L)}),this.pendingCameraNotify=!0,this.scheduleUiNotify()}currentPinchDistance(){if(this.pointers.size<2)return null;let[o,i]=[...this.pointers.values()];if(!o||!i)return null;return Math.hypot(i.x-o.x,i.y-o.y)}onPointerDown=(o)=>{if(o.pointerType==="mouse"&&o.button!==0&&o.button!==2)return;if(this.canvas.setPointerCapture(o.pointerId),this.pointers.set(o.pointerId,{x:o.clientX,y:o.clientY}),this.pointers.size>=2){this.drag=null,this.pinchDistance=this.currentPinchDistance();return}this.drag={pointerId:o.pointerId,x:o.clientX,y:o.clientY,bearing:this.settings.bearing,elevation:this.settings.elevation,moved:!1}};onPointerMove=(o)=>{if(this.pointers.has(o.pointerId))this.pointers.set(o.pointerId,{x:o.clientX,y:o.clientY});if(this.pointers.size>=2){let h=this.currentPinchDistance();if(h!==null&&this.pinchDistance!==null){let B=(h-this.pinchDistance)*0.004*(0.25+Math.min(this.cameraState.altitude,eD)*1.8);if(Math.abs(B)>0.000001)this.moveCameraForward(B)}this.pinchDistance=h;return}if(!this.drag||this.drag.pointerId!==o.pointerId)return;if(o.pointerType==="mouse"&&o.buttons===0){this.drag=null,this.pointers.delete(o.pointerId);return}let i=o.clientX-this.drag.x,c=o.clientY-this.drag.y;if(i===0&&c===0)return;if(this.mode==="sun"||(o.buttons&2)!==0){this.drag={...this.drag,moved:!0};let[h,A]=KS,B=(this.drag.bearing+i*US+540)%360-180,L=Math.min(A,Math.max(h,this.drag.elevation-c*zS));this.setSettings({...this.settings,bearing:B,elevation:L}),this.pendingSunNotify={bearing:B,elevation:L},this.scheduleUiNotify();return}let D=this.cameraState.fov*nl/Math.max(1,this.canvasRect?.height||this.canvas.clientHeight);this.drag={...this.drag,x:o.clientX,y:o.clientY,moved:!0},this.setCamera({...this.cameraState,yaw:this.cameraState.yaw-i*D,pitch:this.cameraState.pitch+c*D}),this.pendingCameraNotify=!0,this.scheduleUiNotify()};onPointerUp=(o)=>{if(this.canvas.hasPointerCapture(o.pointerId))this.canvas.releasePointerCapture(o.pointerId);let i=this.drag?.moved??!1,c=this.pointers.size>=2;if(this.pointers.delete(o.pointerId),this.pinchDistance=this.currentPinchDistance(),this.pointers.size===1){let[u,D]=[...this.pointers.entries()][0];this.drag={pointerId:u,x:D.x,y:D.y,bearing:this.settings.bearing,elevation:this.settings.elevation,moved:!1}}else if(this.pointers.size===0)this.drag=null;if(this.flushUiNotifications(),i||c)this.touch()};onWheel=(o)=>{o.preventDefault();let i=kS(o);if(Math.abs(i)<VS)return;let c=Math.min(this.cameraState.altitude,eD),u=-i*0.0006*(0.25+c*1.5);this.moveCameraForward(u)};onContextLost=(o)=>{o.preventDefault(),this.contextLost=!0,this.target=null,this.targetKey="",this.listener.onError("Graphics context was reset by the device. Waiting to restore…")};onContextRestored=()=>{try{this.renderer=lc.create(this.canvas,this.earthDem,()=>this.onStarMapReady()),this.contextLost=!1,this.liveTerrainStale=!1,this.target=null,this.targetKey="",this.listener.onError(null),this.touch()}catch(o){this.listener.onError(o instanceof Error?o.message:String(o))}};onKeyDown=(o)=>{if(this.boost=o.shiftKey,o.metaKey||o.ctrlKey||o.altKey){this.clearHeldInput();return}if(Jm(o.target,o.code)){this.keys.clear();return}if(!ZS.has(o.code))return;o.preventDefault(),this.keys.add(o.code),this.scheduleTick()};onKeyUp=(o)=>{if(this.boost=o.shiftKey,o.key==="Meta"){this.clearHeldInput();return}if(this.keys.delete(o.code))this.flushUiNotifications(),this.touch()};onFocusIn=(o)=>{if(Jm(o.target))this.keys.clear()};onWindowPointerDown=(o)=>{if(o.target!==this.canvas&&this.keys.size>0)this.keys.clear()};onCursorMove=(o)=>{if(o.pointerType==="touch")return;this.pointerClient={x:o.clientX,y:o.clientY}};onCursorLeave=()=>{this.pointerClient=null};clearHeldInput(){let o=this.keys.size>0;if(this.keys.clear(),this.boost=!1,this.drag=null,this.pointers.clear(),this.pinchDistance=null,this.pointerClient=null,this.flushUiNotifications(),o)this.touch()}onBlur=()=>{this.clearHeldInput()};onVisibilityChange=()=>{if(document.hidden)this.clearHeldInput()};onContextMenu=(o)=>o.preventDefault();attachInput(){this.canvas.addEventListener("pointerdown",this.onPointerDown),this.canvas.addEventListener("pointermove",this.onPointerMove),this.canvas.addEventListener("pointerup",this.onPointerUp),this.canvas.addEventListener("pointercancel",this.onPointerUp),this.canvas.addEventListener("wheel",this.onWheel,{passive:!1}),this.canvas.addEventListener("contextmenu",this.onContextMenu),this.canvas.addEventListener("webglcontextlost",this.onContextLost),this.canvas.addEventListener("webglcontextrestored",this.onContextRestored),addEventListener("pointermove",this.onCursorMove),addEventListener("pointerdown",this.onWindowPointerDown,!0),document.documentElement.addEventListener("pointerleave",this.onCursorLeave),addEventListener("keydown",this.onKeyDown),addEventListener("keyup",this.onKeyUp),addEventListener("focusin",this.onFocusIn),addEventListener("blur",this.onBlur),document.addEventListener("visibilitychange",this.onVisibilityChange)}detachInput(){this.canvas.removeEventListener("pointerdown",this.onPointerDown),this.canvas.removeEventListener("pointermove",this.onPointerMove),this.canvas.removeEventListener("pointerup",this.onPointerUp),this.canvas.removeEventListener("pointercancel",this.onPointerUp),this.canvas.removeEventListener("wheel",this.onWheel),this.canvas.removeEventListener("contextmenu",this.onContextMenu),this.canvas.removeEventListener("webglcontextlost",this.onContextLost),this.canvas.removeEventListener("webglcontextrestored",this.onContextRestored),removeEventListener("pointermove",this.onCursorMove),removeEventListener("pointerdown",this.onWindowPointerDown,!0),document.documentElement.removeEventListener("pointerleave",this.onCursorLeave),removeEventListener("keydown",this.onKeyDown),removeEventListener("keyup",this.onKeyUp),removeEventListener("focusin",this.onFocusIn),removeEventListener("blur",this.onBlur),document.removeEventListener("visibilitychange",this.onVisibilityChange)}}function qm(o,i,c){let[u,D]=il.useState(null),[h,A]=il.useState(null),[B,L]=il.useState(null),[y,S]=il.useState(!1),R=il.useRef(null),I=il.useRef(new Set),H=il.useRef(c);H.current=c;let N=il.useRef(i),M=il.useMemo(()=>({getSnapshot:()=>R.current,subscribe:(g)=>(I.current.add(g),()=>I.current.delete(g))}),[]);return il.useEffect(()=>{let g=o.current;if(!g)return;let Y=!1,ee=null;return t8(k8).then((w)=>{if(Y)return;A(w),ee=new pf(g,w,N.current.settings,N.current.camera,{onSunDrag:(V)=>H.current.onSunDrag(V),onCameraChange:(V)=>H.current.onCameraChange(V),onConverge:(V,ie)=>{let re=R.current;if(re&&re.samples===V&&re.total===ie)return;R.current={samples:V,total:ie};for(let Z of I.current)Z();let le=V>=ie&&ie>1;S((Z)=>Z===le?Z:le)},onError:L}),D(ee)}).catch((w)=>{if(!Y)L(w instanceof Error?w.message:String(w))}),()=>{Y=!0,ee?.dispose()}},[o]),{controller:u,earthDem:h,error:B,refinementStore:M,mainRefined:y}}var co=Te(kt(),1);var vm="RGBA8 texture, readPixels RGBA / UNSIGNED_BYTE";function ex(){return import.meta.url.split("/").pop()?.split("?")[0]??"unknown"}var tx=15;function Sa(o,i){return`${o.padEnd(tx)}${i}`}function ax(o){let i=o.framebufferStatus===null?"no framebuffer":`fb ${dE(o.framebufferStatus)}`,c=o.storedRadiance===null?"read refused":`read ${o.storedRadiance.toFixed(2)}`;return`${o.passed?"pass":`FAIL (${o.failure})`}, ${i}, ${c}`}function Nm(o){return o===null?"-":`${o.toFixed(1)} / 255`}function lx(o){let i=o.screenBrightness&&o.pictureBrightness!==null?`${Math.round(100*o.pictureBrightness/o.screenBrightness)} % of screen`:"-";return[Sa("size asked",o.requested),Sa("size rendered",o.rendered??"-"),Sa("tile / spp",`${o.tileEdge} px / ${o.samples}`),Sa("readback",vm),Sa("screen bright.",Nm(o.screenBrightness)),Sa("image bright.",`${Nm(o.pictureBrightness)} (${i})`),Sa("render time",o.renderMs===null?"-":`${(o.renderMs/1000).toFixed(1)} s`),Sa("file size",o.fileBytes===null?"-":`${(o.fileBytes/1024).toFixed(0)} KB`),Sa("result",o.result)]}function Ym({capabilities:o,maxImageSize:i,tileEdge:c},u){return[Sa("build",ex()),Sa("gpu",o.gpu),Sa("device",o.deviceClass),Sa("accumulation",`${o.accumulation} (${o.accumulationForced?"forced by ?accum=":"chosen by probe"})`),Sa("max texture",`${i} px`),...Object.entries(o.extensions).map(([D,h])=>`${D}: ${h?"yes":"NO"}`),...o.probes.map((D)=>`${D.format}: ${ax(D)}`),"RGBA8: not probed, last resort","",...u?lx(u):[Sa("tile / spp",`${c} px / no save yet`),Sa("readback",vm)]].join(`
`)}function ox(){let o=tD[Wb()].stillQuality;return k$.find((i)=>i.id===o)??k$[0]}function Gm(o,i){return`landscape-${Fa[o.landscape].name.toLowerCase().replace(/\s+/g,"-")}-${o.lighting}-${o.seed}-${i.width}x${i.height}.jpg`}function nx(o,i){return`Saved at ${i.width} × ${i.height}, not ${o.width} × ${o.height}: this device does not have enough graphics memory for the larger size. Pick a smaller size to skip this step.`}class hf extends Error{constructor(){super("The picture came out black, so it was not saved. The screen shows the landscape correctly, but this device could not draw the large picture. Save the view on screen instead: it has a smaller size, but it looks the way you see it now.");this.name="BlankPictureError"}}function wm(o,{settings:i,camera:c,decorate:u}){let D=co.useMemo(z8,[]),[h,A]=co.useState(D[0]),[B,L]=co.useState(ox),[y,S]=co.useState(null),[R,I]=co.useState(null),[H,N]=co.useState(null),[M,g]=co.useState(null),[Y,ee]=co.useState(null),[w]=co.useState(rE);async function V(){if(!o||y)return;let Z=K8(h,o.maxImageSize),ne=new AbortController,W=`${Z.width} × ${Z.height} · ${B.label}`,We={requested:`${Z.width} × ${Z.height}`,rendered:null,tileEdge:o.exportTileEdge,samples:B.samples,screenBrightness:null,pictureBrightness:null,renderMs:null,fileBytes:null,result:"rendering"},Ye=(He)=>{We={...We,...He},ee(We)};I(null),N(null),S({label:W,progress:0,cancel:()=>ne.abort()});try{Ye({screenBrightness:o.screenBrightness()});let He=performance.now(),je=await o.renderStill({settings:i,camera:c,width:Z.width,height:Z.height,samples:B.samples,signal:ne.signal,decorate:u,onProgress:(fe)=>S((Ce)=>Ce&&{...Ce,progress:fe})}),z=W$(je);if(Ye({rendered:`${je.width} × ${je.height}`,renderMs:performance.now()-He,pictureBrightness:z}),j8(z,We.screenBrightness??0))throw new hf;let be=await ks(je);if(Kb(be,Gm(i,je)),Ye({fileBytes:be.size,result:"saved"}),je.width!==Z.width)N(nx(Z,je))}catch(He){if(ne.signal.aborted){Ye({result:"cancelled"});return}let je=He instanceof Error?He.message:String(He);Ye({result:He instanceof hf?"NOT SAVED: picture far darker than the screen":`FAILED: ${je}`}),I(je)}finally{S(null)}}function ie(){g(o?.checkStillSupport()??null)}async function re(){if(!o)return;try{let Z=o.captureView(u);Kb(await ks(Z),Gm(i,Z)),I(null)}catch(Z){I(Z instanceof Error?Z.message:String(Z))}}let le=w&&o?Ym({capabilities:o.capabilities,maxImageSize:o.maxImageSize,tileEdge:o.exportTileEdge},Y):null;return{resolutions:D,resolution:h,setResolution:A,qualityOptions:k$,quality:B,setQuality:L,job:y,error:R,notice:H,clearError:()=>I(null),save:V,support:M,checkSupport:ie,saveScreenView:re,readout:le}}var id=Te(kt(),1);var rx=400;function Om({settings:o,camera:i},c){let u=id.useRef(null),D=id.useRef(c);D.current=c,id.useEffect(()=>{let h=setTimeout(()=>{let A=Ti({settings:o,camera:i});if(A===u.current)return;(u.current===null?history.replaceState:history.pushState).call(history,null,"",A),u.current=A},rx);return()=>clearTimeout(h)},[o,i]),id.useEffect(()=>{let h=()=>{let A=Cr(location.hash);u.current=Ti(A),D.current(A)};return addEventListener("hashchange",h),()=>removeEventListener("hashchange",h)},[])}var xi=Te(kt(),1);var dd=Te(kt(),1);var k=Te(Ft(),1);function Pt({children:o,...i}){return k.jsx("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.7",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",...i,children:o})}var Um=()=>k.jsxs(Pt,{width:26,height:26,strokeWidth:1.6,children:[k.jsx("path",{d:"M2 19 9 8l4 6 3-4 6 9Z"}),k.jsx("circle",{cx:"17",cy:"5.5",r:"2"})]}),zm=()=>k.jsx(Pt,{children:k.jsx("path",{d:"M12 5v14M5 12h14"})}),Km=()=>k.jsxs(Pt,{children:[k.jsx("path",{d:"M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"}),k.jsx("circle",{cx:"12",cy:"12",r:"3"})]}),jm=()=>k.jsxs(Pt,{children:[k.jsx("circle",{cx:"12",cy:"12",r:"4"}),k.jsx("path",{d:"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"})]}),_m=()=>k.jsxs(Pt,{children:[k.jsx("path",{d:"M3 12a9 9 0 1 0 3-6.7L3 8"}),k.jsx("path",{d:"M3 3v5h5"})]}),Vm=()=>k.jsxs(Pt,{children:[k.jsx("path",{d:"M3 8.5A2.5 2.5 0 0 1 5.5 6H8l1.5-2h5L16 6h2.5A2.5 2.5 0 0 1 21 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5Z"}),k.jsx("circle",{cx:"12",cy:"13",r:"3.5"})]}),Zm=()=>k.jsx(Pt,{children:k.jsx("path",{d:"M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"})}),km=()=>k.jsxs(Pt,{children:[k.jsx("path",{d:"M3 3l18 18"}),k.jsx("path",{d:"M10.6 5.1A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"})]}),Wm=()=>k.jsxs(Pt,{children:[k.jsx("rect",{x:"3.5",y:"3.5",width:"17",height:"17",rx:"4"}),k.jsx("circle",{cx:"8.5",cy:"8.5",r:"1",fill:"currentColor"}),k.jsx("circle",{cx:"15.5",cy:"15.5",r:"1",fill:"currentColor"}),k.jsx("circle",{cx:"15.5",cy:"8.5",r:"1",fill:"currentColor"}),k.jsx("circle",{cx:"8.5",cy:"15.5",r:"1",fill:"currentColor"}),k.jsx("circle",{cx:"12",cy:"12",r:"1",fill:"currentColor"})]}),eC=()=>k.jsxs(Pt,{children:[k.jsx("path",{d:"M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"}),k.jsx("circle",{cx:"16",cy:"6",r:"2"}),k.jsx("circle",{cx:"10",cy:"12",r:"2"}),k.jsx("circle",{cx:"18",cy:"18",r:"2"})]}),tC=()=>k.jsxs(Pt,{children:[k.jsx("path",{d:"M12 4v11M7 10l5 5 5-5"}),k.jsx("path",{d:"M4 19h16"})]}),pD=()=>k.jsx(Pt,{width:14,height:14,children:k.jsx("path",{d:"m6 15 6-6 6 6"})}),hD=()=>k.jsx(Pt,{width:16,height:16,children:k.jsx("path",{d:"M6 6l12 12M18 6 6 18"})}),aC=()=>k.jsx(Pt,{children:k.jsx("path",{d:"M7 4.5v15l12.5-7.5Z",fill:"currentColor"})}),lC=()=>k.jsx(Pt,{children:k.jsx("path",{d:"M8 5v14M16 5v14",strokeWidth:2.6})}),oC=()=>k.jsxs(Pt,{children:[k.jsx("circle",{cx:"18",cy:"5.5",r:"2.5"}),k.jsx("circle",{cx:"6",cy:"12",r:"2.5"}),k.jsx("circle",{cx:"18",cy:"18.5",r:"2.5"}),k.jsx("path",{d:"m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1"})]}),nC=()=>k.jsxs(Pt,{width:14,height:14,strokeWidth:1.8,children:[k.jsx("circle",{cx:"12",cy:"12",r:"9.5"}),k.jsx("path",{d:"M12 16v-4.5"}),k.jsx("circle",{cx:"12",cy:"8",r:"0.6",fill:"currentColor",stroke:"none"})]});function rC({genus:o}){switch(o){case"cirrus":return k.jsxs(Pt,{width:16,height:16,strokeWidth:1.6,children:[k.jsx("path",{d:"M3 15c4-3 8-3 14-6 1.5-.8 3-1 4-1"}),k.jsx("path",{d:"M5 10c3-2 7-2 11-4"})]});case"cirrocumulus":return k.jsxs(Pt,{width:16,height:16,strokeWidth:1.6,children:[k.jsx("path",{d:"M3 10c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4.5 0 3 1.5 4.5 0"}),k.jsx("path",{d:"M4 15c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4.5 0"})]});case"cirrostratus":return k.jsxs(Pt,{width:16,height:16,strokeWidth:1.6,children:[k.jsx("circle",{cx:"12",cy:"10",r:"4.5",strokeDasharray:"2 2"}),k.jsx("path",{d:"M3 16h18"})]});case"altocumulus":return k.jsxs(Pt,{width:16,height:16,strokeWidth:1.6,children:[k.jsx("path",{d:"M4 13a2.5 2.5 0 0 1 2.2-2.5 3 3 0 0 1 5.6 0A2.5 2.5 0 0 1 14 13Z"}),k.jsx("path",{d:"M11 16a2 2 0 0 1 1.8-2 2.5 2.5 0 0 1 4.4 0A2 2 0 0 1 19 16Z"})]});case"altostratus":return k.jsx(Pt,{width:16,height:16,strokeWidth:1.6,children:k.jsx("path",{d:"M3 9h18M5 13h14M3 17h18"})});case"stratocumulus":return k.jsx(Pt,{width:16,height:16,strokeWidth:1.6,children:k.jsx("path",{d:"M3 15a2.8 2.8 0 0 1 2.5-2.8 3.6 3.6 0 0 1 6.5-1.2 3.2 3.2 0 0 1 5.8 1.2A2.5 2.5 0 0 1 21 15Z"})});case"stratus":return k.jsx(Pt,{width:16,height:16,strokeWidth:1.6,children:k.jsx("rect",{x:"3",y:"10",width:"18",height:"5",rx:"2.5"})});case"nimbostratus":return k.jsxs(Pt,{width:16,height:16,strokeWidth:1.6,children:[k.jsx("path",{d:"M4 13a3 3 0 0 1 2.7-3 4 4 0 0 1 7.6-.8A3 3 0 0 1 20 13Z"}),k.jsx("path",{d:"M8 16l-1 4M12 16l-1 4M16 16l-1 4"})]});case"cumulonimbus":return k.jsxs(Pt,{width:16,height:16,strokeWidth:1.6,children:[k.jsx("path",{d:"M5 7h15l-2 3h-3v6H8v-6H5Z"}),k.jsx("path",{d:"M11 16l-1.5 4M14 16l-1.5 4"})]});default:return k.jsx(Pt,{width:16,height:16,strokeWidth:1.6,children:k.jsx("path",{d:"M5 17h14a3.5 3.5 0 0 0 .5-6.9A5 5 0 0 0 9.6 8.5 4 4 0 0 0 5 17Z"})})}}var iC=Te(kt(),1),Rr=Te(Ft(),1);function dx(o){return o>=1?0:Math.min(2,Math.ceil(-Math.log10(o)))}var Qn=iC.memo(function({label:i,min:c,max:u,step:D,value:h,unit:A="",format:B,warning:L,active:y=!1,onDragStart:S,onChange:R}){let I=Math.max(0,Math.min(100,(h-c)/(u-c)*100)),H=B?B(h):`${h.toFixed(dx(D))}${A}`;return Rr.jsxs("label",{className:y?"slider slider-active":"slider",children:[Rr.jsxs("span",{className:"slider-head",children:[Rr.jsx("span",{children:i}),Rr.jsx("output",{children:H})]}),Rr.jsx("input",{type:"range",min:c,max:u,step:D,value:h,style:{"--fill":`${I}%`},onPointerDown:S,onChange:(N)=>R(Number(N.target.value))}),L&&Rr.jsx("span",{className:"slider-warning",role:"status",children:L})]})});var Ve=Te(Ft(),1),dC=!1;function sx(){if(dC||typeof document>"u")return;dC=!0;let o=document.createElement("div");if(!("popover"in o))return;if(o.popover="hint",o.popover==="hint")return;document.addEventListener("beforetoggle",(i)=>{let c=i,u=c.target;if(!u||c.newState!=="open")return;if(u.getAttribute("popover")==="hint"&&u.id){if(document.querySelector(`[popovertarget="${CSS.escape(u.id)}"]`))u.popover="auto"}},!0)}function bD(o){return`${Math.round(o).toLocaleString("en-US")} m`}function sC({label:o,text:i}){let c=dd.useId();return Ve.jsxs("span",{className:"info-tip-wrap",onClick:(u)=>u.stopPropagation(),onKeyDown:(u)=>u.stopPropagation(),children:[Ve.jsx("button",{type:"button",className:"info-tip-button","aria-label":o,popoverTarget:c,popoverTargetAction:"toggle",...{interestfor:c},children:Ve.jsx(nC,{})}),Ve.jsx("div",{id:c,role:"tooltip",className:"info-tip-popover",popover:"hint",children:i})]})}var cx="Auto derives all ten cloud layers from place, latitude, season, time of day, and storminess. Switching to Manual copies the current derived values with no jump.",cC=dd.memo(function({mode:i,layers:c,resolved:u,activeSliderId:D,onSliderDragStart:h,onModeChange:A,onLayerChange:B}){return dd.useEffect(()=>{sx()},[]),Ve.jsxs("div",{className:"cloud-editor",children:[Ve.jsxs("div",{className:"cloud-mode-row",children:[Ve.jsxs("span",{className:"choice-label",children:["Cloud layers",Ve.jsx(sC,{label:"About cloud layers",text:cx})]}),Ve.jsxs("div",{className:"segmented cloud-mode-switch",role:"radiogroup","aria-label":"Cloud layer mode",children:[Ve.jsx("button",{type:"button",role:"radio","aria-checked":i==="auto",className:i==="auto"?"active":"",onClick:()=>A("auto"),children:"Auto"}),Ve.jsx("button",{type:"button",role:"radio","aria-checked":i==="manual",className:i==="manual"?"active":"",onClick:()=>A("manual"),children:"Manual"})]})]}),Ve.jsx("div",{className:"cloud-bands","aria-label":"Cloud layer bands",children:$8.map((L)=>{let y=u8[L],S=mr[L];return Ve.jsxs("div",{className:"cloud-band",children:[Ve.jsxs("div",{className:"cloud-band-head",children:[Ve.jsx("span",{children:y.label}),Ve.jsx("span",{className:"cloud-band-range",children:y.rangeLabel})]}),S.map((R)=>{let I=zt[R],H=c[R],N=u.layers[R],M=Math.round(N.effectiveCoverage*100),g=N.enabled&&M>0?`${M}% · ${bD(N.baseMeters)}`:H.enabled?`0% · ${bD(N.baseMeters)}`:"Off";return Ve.jsxs("details",{className:`cloud-layer-item${H.enabled?" enabled":""}`,children:[Ve.jsxs("summary",{className:"cloud-layer-summary",children:[Ve.jsxs("span",{className:"cloud-layer-main",children:[Ve.jsx("span",{className:"cloud-layer-icon",children:Ve.jsx(rC,{genus:R})}),Ve.jsx("span",{className:"cloud-layer-name",children:I.name})]}),Ve.jsxs("span",{className:"cloud-layer-meta",children:[Ve.jsx("span",{className:"cloud-layer-stat",children:g}),Ve.jsx(sC,{label:`About ${I.name}`,text:I.shortInfo}),Ve.jsx("input",{type:"checkbox",className:"cloud-layer-toggle","aria-label":`Enable ${I.name}`,checked:H.enabled,onClick:(Y)=>Y.stopPropagation(),onChange:(Y)=>{let ee=Y.target.checked;B(R,{enabled:ee,...ee&&H.coverage<=0.02?{coverage:0.85}:{}})}})]})]}),Ve.jsxs("div",{className:"cloud-layer-body",children:[i==="auto"&&Ve.jsx("p",{className:"cloud-derived-note",children:"Derived by Auto. Adjusting any value copies this sky into Manual."}),Ve.jsx(Qn,{label:"Coverage share",min:0,max:1,step:0.01,value:H.coverage,format:(Y)=>`${Math.round(Y*100)}%`,active:D===`cloud-${R}-cov`,onDragStart:()=>h(`cloud-${R}-cov`),onChange:(Y)=>B(R,{enabled:Y>0,coverage:Y})}),Ve.jsx(Qn,{label:"Altitude (ASL)",min:I.baseRangeMeters[0],max:I.baseRangeMeters[1],step:50,value:H.baseMeters,format:bD,active:D===`cloud-${R}-base`,onDragStart:()=>h(`cloud-${R}-base`),onChange:(Y)=>B(R,{baseMeters:Y})}),Ve.jsx(Qn,{label:"Thickness",min:I.thicknessRangeMeters[0],max:I.thicknessRangeMeters[1],step:50,value:H.thicknessMeters,format:bD,active:D===`cloud-${R}-thick`,onDragStart:()=>h(`cloud-${R}-thick`),onChange:(Y)=>B(R,{thicknessMeters:Y})}),Ve.jsx(Qn,{label:"Density",min:ed.min,max:ed.max,step:ed.step,value:H.density,active:D===`cloud-${R}-dens`,onDragStart:()=>h(`cloud-${R}-dens`),onChange:(Y)=>B(R,{density:Y})}),Ve.jsx(Qn,{label:"Scale",min:td.min,max:td.max,step:td.step,value:H.scale,active:D===`cloud-${R}-scale`,onDragStart:()=>h(`cloud-${R}-scale`),onChange:(Y)=>B(R,{scale:Y})}),Ve.jsx(Qn,{label:"Wind direction",min:0,max:360,step:5,unit:"°",value:H.windDirectionDeg,active:D===`cloud-${R}-wind`,onDragStart:()=>h(`cloud-${R}-wind`),onChange:(Y)=>B(R,{windDirectionDeg:Y})})]})]},R)})]},L)})})]})});var na=Te(Ft(),1),fD=1000,uC=yb,$C=Math.log(uC/mi),bf=30,ux=900,$x=-89.6*Math.PI/180;function Dx(o){let i=Math.min(uC,Math.max(mi,o));return Math.log(i/mi)/$C}function px(o){return mi*Math.exp(Math.max(0,Math.min(1,o))*$C)}function ff(o){if(Math.abs(o)*fD<fD)return`${Math.round(o*fD)} m`;if(Math.abs(o)<100)return`${o.toFixed(2)} km`;return`${Math.round(o).toLocaleString("en-US")} km`}function hx(o,i){let c=i+o;if(o>=100)return`${ff(c)} ASL`;return`${ff(o)} AGL (${ff(c)} ASL)`}function bx(o,i){if(i<=bf||i<=o.altitude)return{...o,altitude:i};let c=Math.min(1,Math.log(i/bf)/Math.log(ux/bf)),u=$x*c;return{...o,altitude:i,pitch:Math.min(o.pitch,u)}}var fx=Object.entries(J$);function Bx(o){let i=Math.round(o*Q8);if(i===0)return"0 m (natural)";return`${i>0?"+":""}${i} m`}function Ax(o){return`${Math.round(o*fD)} m above water`}function Hx(o){return`${Math.round(o).toLocaleString("en-US")} m ASL`}var Px={water:Bx,fogHeight:Ax,cloudHeight:Hx};function Lx(o,i){if(o==="forest"&&i>=1.7)return"Very dense forest cover; slopes become heavily wooded.";if(o==="greenery"&&i>=1.7)return"Extreme greenery; overrides arid desert and rock tones.";if(o==="relief"&&i>=1.55)return"Exaggerated vertical relief.";if(o==="water"&&Math.abs(i)>=0.8)return"Large water shift; may flood valleys or expose lake beds.";if(o==="haze"&&i>=4)return"Heavy haze reduces distant visibility.";return null}var Ix=[...U$.map((o)=>({id:o.title.toLowerCase(),title:o.title})),{id:"camera",title:"Camera"}];function Ex({control:o}){if(o.kind==="slider")return na.jsx(Qn,{...o});return na.jsxs("div",{className:"choice",children:[na.jsx("span",{className:"choice-label",children:o.label}),na.jsx("div",{className:"segmented",role:"radiogroup","aria-label":o.label,children:o.options.map(([i,c])=>na.jsx("button",{type:"button",role:"radio","aria-checked":o.value===i,className:o.value===i?"active":"",title:o.hint(i),onClick:()=>o.onChange(i),children:c},i))})]})}var DC=xi.memo(function({settings:i,camera:c,surfaceElevationKm:u,derivedCloudLayers:D,resolvedCloudSystem:h,onSetting:A,onCrowns:B,onCloudMode:L,onCloudLayerChange:y,onCamera:S,onResetLook:R,onClose:I}){let[H,N]=xi.useState("sky"),[M,g]=xi.useState(null),Y=M!==null;xi.useEffect(()=>{if(!Y)return;let re=()=>g(null);return addEventListener("pointerup",re),addEventListener("pointercancel",re),()=>{removeEventListener("pointerup",re),removeEventListener("pointercancel",re)}},[Y]);function ee(re){if(re==="camera")return[{kind:"slider",id:"height",label:"Height (above ground)",min:0,max:1,step:0.001,value:Dx(c.altitude),active:M==="height",onDragStart:()=>g("height"),format:()=>hx(c.altitude,u),onChange:(W)=>S(bx(c,px(W)))},{kind:"slider",id:"fov",label:"Field of view",min:20,max:90,step:1,unit:"°",value:c.fov,active:M==="fov",onDragStart:()=>g("fov"),onChange:(W)=>S({...c,fov:W})},{kind:"slider",id:"tilt",label:"Tilt",min:-89.8,max:89.8,step:0.5,unit:"°",value:c.pitch*180/Math.PI,active:M==="tilt",onDragStart:()=>g("tilt"),onChange:(W)=>S({...c,pitch:W*Math.PI/180})}];let le=U$.find((W)=>W.title.toLowerCase()===re)??U$[0],ne=le.sliders.filter((W)=>!(W.key==="cloudStorminess"&&i.cloudMode==="manual")).map(({key:W,...We})=>({kind:"slider",id:W,...We,format:Px[W],warning:Lx(W,i[W]),value:i[W],active:M===W,onDragStart:()=>g(W),onChange:(Ye)=>A(W,Ye)}));if(le.title==="Nature")ne.push({kind:"choice",id:"crowns",label:"Tree crowns",options:fx,value:i.crowns,hint:(W)=>W==="volume"?"Foliage as a soft volume, like cloud. Slower.":"Crowns as solid surfaces.",onChange:(W)=>B(W)});return ne}let w=ee(H),V=i.cloudMode==="auto"?D:i.cloudLayers,ie=na.jsx("nav",{className:"adjust-tabs",role:"tablist","aria-label":"Adjust groups",children:Ix.map((re)=>na.jsx("button",{type:"button",role:"tab","aria-selected":re.id===H,className:re.id===H?"active":"",onClick:()=>N(re.id),children:re.title},re.id))});return na.jsxs("div",{className:`popover panel adjust-panel${Y?" dragging":""}`,children:[na.jsxs("header",{className:"panel-head",children:[na.jsx("h2",{children:"Adjust"}),na.jsxs("div",{className:"panel-actions",children:[na.jsx("button",{type:"button",className:"text-button",onClick:R,children:"Reset look"}),na.jsx("button",{type:"button",className:"icon-button small",onClick:I,"aria-label":"Close",children:na.jsx(hD,{})})]})]}),ie,na.jsxs("div",{className:"adjust-controls",children:[w.map((re)=>na.jsx(Ex,{control:re},re.id)),H==="sky"&&na.jsx(cC,{mode:i.cloudMode,layers:V,resolved:h,activeSliderId:M,onSliderDragStart:g,onModeChange:L,onLayerChange:y})]})]})});var Zo=Te(kt(),1);var BD=Te(Ft(),1),pC=Zo.memo(function({coords:i,onChange:c}){let[u,D]=Zo.useState(!1),[h,A]=Zo.useState(""),[B,L]=Zo.useState(!1),y=Zo.useRef(null);if(Zo.useEffect(()=>{if(!u)return;let M=y.current;if(!M)return;M.focus(),M.select()},[u]),!i)return null;function S(){if(!i)return;A(Cb(i)),L(!1),D(!0)}function R(){D(!1),L(!1)}function I(){let M=Fb(h);if(!M){L(!0);return}c(M),R()}function H(){let M=Fb(h);if(M)c(M);R()}if(u)return BD.jsx("form",{className:"coords-form",onSubmit:(M)=>{M.preventDefault(),I()},children:BD.jsx("input",{ref:y,type:"text",className:"coords-input","aria-label":"Coordinates (latitude, longitude)","aria-invalid":B,placeholder:"-24.739, 15.471",value:h,onChange:(M)=>{if(A(M.target.value),B)L(!1)},onBlur:H,onKeyDown:(M)=>{if(M.key==="Escape")M.preventDefault(),R()}})});let N=Cb(i);return BD.jsx("button",{type:"button",className:"coords-button",title:"Click to enter coordinates (e.g. -24.739, 15.471)","aria-label":`Coordinates ${N}, click to edit`,onClick:S,children:N})});var Yt=Te(Ft(),1);function hC(o){let{resolutions:i,resolution:c,qualities:u,quality:D,onResolution:h,onQuality:A,notice:B,support:L,onSave:y,onSaveScreenView:S,onClose:R,readout:I}=o,H=L?.available===!1?L.reason:null,N=L?.available?L.precisionNotice:null;return Yt.jsxs("div",{className:"popover panel export-panel",children:[Yt.jsxs("header",{className:"panel-head",children:[Yt.jsx("h2",{children:"Save wallpaper"}),Yt.jsx("button",{type:"button",className:"icon-button small",onClick:R,"aria-label":"Close",children:Yt.jsx(hD,{})})]}),Yt.jsx("div",{className:"resolution-list",role:"radiogroup","aria-label":"Resolution",children:i.map((M)=>Yt.jsxs("button",{type:"button",role:"radio","aria-checked":M.id===c.id,className:`resolution${M.id===c.id?" selected":""}`,onClick:()=>h(M),children:[Yt.jsx("span",{children:M.label}),Yt.jsxs("span",{className:"muted",children:[M.width," × ",M.height]})]},M.id))}),Yt.jsx("div",{className:"segmented quality",role:"radiogroup","aria-label":"Quality",children:u.map((M)=>Yt.jsxs("button",{type:"button",role:"radio","aria-checked":M.id===D.id,className:M.id===D.id?"active":"",onClick:()=>A(M),children:[M.label,Yt.jsxs("small",{children:[M.samples," spp"]})]},M.id))}),Yt.jsx("p",{className:"hint",children:"The frame on screen shows the crop. Higher quality takes longer and gives smoother edges and clouds."}),N&&Yt.jsx("p",{className:"hint",role:"status",children:N}),B&&Yt.jsx("p",{className:"hint",role:"status",children:B}),H&&Yt.jsx("p",{className:"hint",role:"alert",children:H}),Yt.jsxs("button",{type:"button",className:"primary-button",onClick:y,disabled:H!==null,children:[Yt.jsx(tC,{}),"Render and save JPG"]}),H&&Yt.jsx("button",{type:"button",className:"text-button",onClick:S,children:"Save the view on screen instead"}),I&&Yt.jsx("pre",{className:"debug-readout",children:I})]})}var fC=Te(kt(),1);var ra=Te(Ft(),1);function bC({src:o}){return o?ra.jsx("img",{className:"thumb",src:o,alt:""}):ra.jsx("span",{className:"thumb thumb-empty"})}function mx(o){let{label:i,options:c,value:u,thumbnails:D,open:h,note:A,onToggle:B,onSelect:L}=o,y=c.find((S)=>S.id===u);return ra.jsxs("div",{className:"picker",children:[ra.jsxs("button",{type:"button",className:`picker-button${h?" active":""}`,onClick:B,"aria-expanded":h,children:[ra.jsx(bC,{src:D[u]}),ra.jsxs("span",{className:"picker-text",children:[ra.jsx("span",{className:"picker-label",children:i}),ra.jsx("span",{className:"picker-value",children:y?.name})]}),ra.jsx("span",{className:`chevron${h?" flipped":""}`,children:ra.jsx(pD,{})})]}),h&&ra.jsxs("div",{className:"popover picker-popover",role:"listbox","aria-label":i,children:[A&&ra.jsx("p",{className:"picker-note",children:A}),c.map((S)=>ra.jsxs("button",{type:"button",role:"option","aria-selected":S.id===u,className:`preset${S.id===u?" selected":""}`,onClick:()=>L(S.id),children:[ra.jsx(bC,{src:D[S.id]}),ra.jsxs("span",{className:"preset-text",children:[ra.jsx("span",{className:"preset-name",children:S.name}),S.caption&&ra.jsx("span",{className:"preset-caption",children:S.caption})]})]},S.id))]})]})}var Bf=fC.memo(mx);var AD=Te(kt(),1),Kt=Te(Ft(),1);function BC({state:o,onClose:i}){let c=AD.useRef(null);AD.useEffect(()=>{if(o.status==="done")c.current?.select()},[o.status]);let u=o.status!=="rendering";return Kt.jsx("div",{className:"export-overlay",onClick:u?i:void 0,children:Kt.jsxs("div",{className:`glass export-card${o.status==="error"?" error":""}`,onClick:(D)=>D.stopPropagation(),children:[o.status==="rendering"&&Kt.jsxs(Kt.Fragment,{children:[Kt.jsx("span",{children:"Preparing the link preview…"}),Kt.jsx("div",{className:"progress",children:Kt.jsx("div",{style:{transform:`scaleX(${o.progress})`}})}),Kt.jsxs("div",{className:"export-meta",children:[Kt.jsxs("span",{children:[Math.round(o.progress*100),"%"]}),Kt.jsx("button",{type:"button",className:"text-button",onClick:o.cancel,children:"Cancel"})]})]}),o.status==="done"&&Kt.jsxs(Kt.Fragment,{children:[Kt.jsx("span",{children:"Link copied. Anyone who opens it sees this view."}),Kt.jsx("input",{ref:c,className:"share-link",readOnly:!0,value:o.url,onFocus:(D)=>D.currentTarget.select()}),Kt.jsxs("div",{className:"export-meta",children:[Kt.jsx("button",{type:"button",className:"text-button",onClick:()=>void navigator.clipboard?.writeText(o.url),children:"Copy again"}),Kt.jsx("button",{type:"button",className:"text-button",onClick:i,children:"Close"})]})]}),o.status==="error"&&Kt.jsx("span",{children:o.message})]})})}var PC=Te(kt(),1);var AC=Te(kt(),1);var Nt=Te(Ft(),1),Cx=2,HC=AC.memo(function({open:i,thumbnails:c,savedView:u,saving:D,onToggle:h,onSelect:A,onSelectSaved:B,onSaveCurrent:L}){let y=Fr.length+1;return Nt.jsxs("div",{className:"gallery",children:[Nt.jsxs("button",{type:"button",className:`glass gallery-toggle${i?" active":""}`,"aria-expanded":i,onClick:h,children:["Gallery",Nt.jsx("span",{className:`chevron${i?"":" flipped"}`,children:Nt.jsx(pD,{})})]}),i&&Nt.jsxs("div",{className:"popover gallery-popover",role:"listbox","aria-label":"Gallery",style:{"--columns":Math.min(Cx,y)},children:[Fr.map(({id:S,name:R,caption:I})=>Nt.jsxs("button",{type:"button",role:"option","aria-selected":!1,className:"gallery-card",onClick:()=>A(S),children:[c[S]?Nt.jsx("img",{className:"gallery-thumb",src:c[S],alt:""}):Nt.jsx("span",{className:"gallery-thumb thumb-empty"}),Nt.jsx("span",{className:"gallery-name",children:R}),Nt.jsx("span",{className:"gallery-caption",children:I})]},S)),u?Nt.jsxs("div",{className:"gallery-saved",children:[Nt.jsxs("button",{type:"button",role:"option","aria-selected":!1,className:"gallery-card",onClick:B,children:[Nt.jsx("img",{className:"gallery-thumb",src:u.thumbnail,alt:""}),Nt.jsx("span",{className:"gallery-name",children:"My view"}),Nt.jsx("span",{className:"gallery-caption",children:"Saved in this browser"})]}),Nt.jsx("button",{type:"button",className:"text-button",disabled:D,onClick:L,children:D?"Saving…":"Replace with current view"})]}):Nt.jsxs("button",{type:"button",className:"gallery-card gallery-placeholder",disabled:D,onClick:L,children:[Nt.jsx("span",{className:"gallery-thumb gallery-placeholder-thumb",children:Nt.jsx(zm,{})}),Nt.jsx("span",{className:"gallery-name",children:D?"Saving…":"Save current view to gallery"}),Nt.jsx("span",{className:"gallery-caption",children:"Kept in this browser"})]})]})]})});var Et=Te(Ft(),1),Fx=[{id:"look",label:"Look",hint:"Drag to look around, scroll to move",icon:Km},{id:"sun",label:"Sun",hint:"Drag to move the sun",icon:jm}],LC=PC.memo(function({mode:i,onMode:c,playing:u,onPlay:D,onResetView:h,onSave:A,onShare:B,onFullscreen:L,onHide:y,gallery:S}){return Et.jsxs("header",{className:"topbar",children:[Et.jsxs("div",{className:"brand",children:[Et.jsx(Um,{}),Et.jsx("span",{children:"Landscape Lab"})]}),Et.jsx("nav",{className:"glass segmented modes","aria-label":"Interaction mode",children:Fx.map(({id:R,label:I,hint:H,icon:N})=>Et.jsxs("button",{type:"button",title:H,"aria-label":I,className:i===R?"active":"",onClick:()=>c(R),children:[Et.jsx(N,{}),Et.jsx("span",{className:"mode-label",children:I})]},R))}),Et.jsxs("div",{className:"top-right",children:[Et.jsxs("div",{className:"glass toolbar",children:[Et.jsx("button",{type:"button",className:"icon-button",title:u?"Pause clouds and birds (Space)":"Play clouds and birds (Space)","aria-label":u?"Pause":"Play","aria-pressed":u,onClick:D,children:u?Et.jsx(lC,{}):Et.jsx(aC,{})}),Et.jsx("button",{type:"button",className:"icon-button",title:"Reset view (R)","aria-label":"Reset view",onClick:h,children:Et.jsx(_m,{})}),Et.jsx("button",{type:"button",className:"icon-button",title:"Save wallpaper (P)","aria-label":"Save wallpaper",onClick:A,children:Et.jsx(Vm,{})}),Et.jsx("button",{type:"button",className:"icon-button",title:"Share a link","aria-label":"Share a link",onClick:B,children:Et.jsx(oC,{})}),Et.jsx("button",{type:"button",className:"icon-button fullscreen-button",title:"Fullscreen (F)","aria-label":"Fullscreen",onClick:L,children:Et.jsx(Zm,{})}),Et.jsx("button",{type:"button",className:"icon-button",title:"Hide controls (H)","aria-label":"Hide controls",onClick:y,children:Et.jsx(km,{})})]}),Et.jsx(HC,{...S})]})]})});var Pe=Te(Ft(),1),Tx=g$.map((o)=>({id:o,name:Fa[o].name,caption:Fa[o].caption})),Rx=M$.map((o)=>({id:o,name:xt[o].name})),yx=28;function Sx(o){let[i]=Fr;return o.length>1||!i?Cr(o):i.view}function IC(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen()}function xx({aspect:o}){let i=innerWidth/innerHeight,c=o>=i?100:o/i*100,u=o>=i?i/o*100:100;return Pe.jsx("div",{className:"crop-frame",style:{width:`${c}%`,height:`${u}%`}})}var Qx=ue.memo(function({store:i,error:c}){let u=ue.useSyncExternalStore(i.subscribe,i.getSnapshot),D=u&&u.total>1&&u.samples<u.total?u.samples/u.total:null,h=D!==null?Math.round(D*100):0;return Pe.jsxs(Pe.Fragment,{children:[D!==null&&Pe.jsxs("div",{className:"refine-status",role:"progressbar","aria-label":"Refining landscape","aria-valuemin":0,"aria-valuemax":100,"aria-valuenow":h,children:[Pe.jsx("div",{className:"refine-bar",style:{transform:`scaleX(${D})`}}),Pe.jsxs("span",{className:"refine-label",children:["Refining ",h,"%"]})]}),!u&&!c&&Pe.jsx("div",{className:"status",children:"Preparing the landscape…"})]})});function EC(){let o=ue.useMemo(()=>Sx(location.hash),[]),[i,c]=ue.useState(o.settings),[u,D]=ue.useState(o.camera),[h,A]=ue.useState("look"),[B,L]=ue.useState(null),[y,S]=ue.useState(!1),[R,I]=ue.useState(!1),H=ue.useRef(null),N=ue.useRef(null),M=ue.useCallback((_)=>{c((Be)=>({...Be,..._}))},[]),{controller:g,earthDem:Y,error:ee,refinementStore:w,mainRefined:V}=qm(H,o,{onSunDrag:M,onCameraChange:D}),re=O8(g,{mainRefined:V,category:B==="gallery"||B==="landscape"||B==="lighting"?B:null,activeLandscape:i.landscape,activeLighting:i.lighting}),le=U8(g,{settings:i,camera:u}),Z=M8(g,N,R),ne=wm(g,{settings:i,camera:u,decorate:Z}),W=Z8(g,{settings:i,camera:u,decorate:Z});ue.useEffect(()=>g?.setSettings(i),[g,i]),ue.useEffect(()=>g?.setMode(h),[g,h]),ue.useEffect(()=>g?.setPlaying(R),[g,R]);let We=ue.useRef(i);We.current=i;let Ye=ue.useRef(u);Ye.current=u;let He=ue.useMemo(()=>{if(!Y)return Yb;if(u.lat!==void 0&&u.lon!==void 0)return Ei(Y,u.lat,u.lon);return Us(Y,i.seed)},[u.lat,u.lon,Y,i.seed]),je=ue.useMemo(()=>{if(u.lat!==void 0&&u.lon!==void 0)return{latDeg:u.lat,lonDeg:u.lon};return Y?{latDeg:He.latDeg,lonDeg:He.lonDeg}:null},[u.lat,u.lon,Y,He.latDeg,He.lonDeg]),z=ue.useRef(je);z.current=je;let be=ue.useRef(He);be.current=He;let fe=ue.useMemo(()=>so(i,He),[i,He]),Ce=ue.useCallback((_)=>{g?.setCamera(_),D(g?.camera??_)},[g]),$e=ue.useCallback((_)=>{let Be=g?g.setView(_.settings,_.camera):_.camera;c(_.settings),D(Be)},[g]),ut=ue.useCallback((_)=>{let Be=g?g.frameScenicView(_.settings,_.camera):_.camera;c(_.settings),D(Be)},[g]);Om({settings:i,camera:u},$e);let J=ue.useCallback((_)=>{let Be=We.current,_e=Ye.current,jt=Y?Us(Y,_):null;if(jt){let f=Rb(Be,z.current?.latDeg??null,jt.latDeg);ut({settings:{...Be,seed:_,water:0,...f},camera:w$(jt,_e.fov)});return}let gt=k0(Be.landscape,_);$e({settings:{...Be,seed:_,water:0},camera:{..._e,x:gt.x,z:gt.z,yaw:gt.yaw}})},[ut,$e,Y]),de=ue.useCallback((_)=>{let Be=R8(We.current,_),_e=zs(_,Be.seed);ut({settings:Be,camera:_e})},[ut]),se=ue.useCallback((_)=>{let Be=y8(We.current,_),_e=xt[_],jt=z.current,gt=jt&&_e.stars<1?G$(jt.latDeg,_e):null,f=gt?{...Be,...gt}:Be;g?.setSettings(f),c(f)},[g]),ce=ue.useCallback((_)=>{let Be=Fr.find((_e)=>_e.id===_);if(!Be)return;$e(Be.view),L(null)},[$e]),ot=ue.useRef(le);ot.current=le;let Ze=ue.useCallback(()=>{let _=ot.current.saved;if(!_)return;$e(_.view),L(null)},[$e]),Ue=ue.useRef(ne);Ue.current=ne;let At=ue.useCallback(()=>{S(!1),L("export"),Ue.current.checkSupport()},[]),Lt=ue.useCallback((_)=>{L((Be)=>Be===_?null:_)},[]),Qt=ue.useCallback(()=>Lt("gallery"),[Lt]),dl=ue.useCallback(()=>Lt("landscape"),[Lt]),sl=ue.useCallback(()=>Lt("lighting"),[Lt]),Fl=ue.useCallback(()=>Lt("adjust"),[Lt]),zl=ue.useCallback(()=>L(null),[]),Jt=ue.useCallback(()=>I((_)=>!_),[]),xa=ue.useCallback(()=>S(!0),[]),uo=ue.useRef(W);uo.current=W;let Wt=ue.useCallback(()=>void uo.current.share(),[]),Jn=ue.useCallback(()=>void ot.current.saveCurrent(),[]),gn=ue.useCallback((_)=>{de(_),L(null)},[de]),Se=ue.useCallback((_)=>{se(_),L(null)},[se]),te=ue.useCallback((_,Be)=>{c((_e)=>({..._e,[_]:Be}))},[]),Mn=ue.useCallback((_)=>{c((Be)=>({...Be,crowns:_}))},[]),ko=ue.useCallback((_)=>{c((Be)=>{if(Be.cloudMode===_)return Be;if(_==="manual"){let _e=so(Be,be.current).derivedCloudLayers;return{...Be,cloudMode:"manual",cloudLayers:_e}}return{...Be,cloudMode:"auto"}})},[]),Wo=ue.useCallback((_,Be)=>{c((_e)=>{let jt=_e.cloudMode==="auto"?so(_e,be.current).derivedCloudLayers:_e.cloudLayers,gt=Ko(_,{...jt[_],...Be});return{..._e,cloudMode:"manual",cloudLayers:{...jt,[_]:gt}}})},[]),$o=ue.useCallback(()=>{c((_)=>({...Fi(_.landscape,_.lighting),seed:_.seed}))},[]),nt=ue.useCallback(()=>{let _=Ye.current,Be=We.current,{lat:_e,lon:jt}=_;if(Y&&_e!==void 0&&jt!==void 0){ut({settings:Be,camera:w$(Ei(Y,_e,jt),_.fov)});return}let gt=k0(Be.landscape,Be.seed);Ce({...gt,lat:_e,lon:jt})},[ut,Y,Ce]),Xn={KeyN:()=>J(vb()),Space:Jt,KeyH:()=>S((_)=>!_),KeyF:IC,KeyP:At,KeyR:nt,Escape:()=>B?L(null):S(!1)},en=ue.useRef(Xn);en.current=Xn,ue.useEffect(()=>{let _=(Be)=>{if(_$(Be.target,Be.code)||Be.ctrlKey||Be.metaKey||Be.altKey)return;let _e=en.current[Be.code];if(!_e)return;Be.preventDefault(),_e()};return addEventListener("keydown",_),()=>removeEventListener("keydown",_)},[]);let yr=ue.useId(),$t=ne.resolution.width/ne.resolution.height,Qi=ue.useCallback((_)=>{let Be=We.current,_e=Ye.current,jt=Rb(Be,z.current?.latDeg??null,_.latDeg),gt={...Be,water:0,...jt},f=_e.altitude>=yx||!Y,Q=f?{..._e,x:0,z:0,lat:_.latDeg,lon:_.lonDeg}:w$(Ei(Y,_.latDeg,_.lonDeg),_e.fov);if(f)$e({settings:gt,camera:Q});else ut({settings:gt,camera:Q})},[ut,$e,Y]),ja=ue.useMemo(()=>({open:B==="gallery",thumbnails:re.gallery,savedView:le.saved,saving:le.saving,onToggle:Qt,onSelect:ce,onSelectSaved:Ze,onSaveCurrent:Jn}),[B,re.gallery,le.saved,le.saving,Qt,ce,Ze,Jn]);return Pe.jsxs("main",{className:`app${y?" ui-hidden":""}`,"data-refined":V,children:[Pe.jsx("canvas",{ref:H,className:"viewport",onDoubleClick:()=>y&&S(!1)}),Pe.jsx("canvas",{ref:N,className:"birds","aria-hidden":"true"}),Pe.jsx(Qx,{store:w,error:ee}),ee&&Pe.jsx("div",{className:"status error",children:ee}),(B==="export"||ne.job)&&Pe.jsx(xx,{aspect:$t}),Pe.jsxs("div",{className:"chrome",children:[Pe.jsx(LC,{mode:h,onMode:A,playing:R,onPlay:Jt,onResetView:nt,onSave:At,onShare:Wt,onFullscreen:IC,onHide:xa,gallery:ja}),B==="adjust"&&Pe.jsx(DC,{settings:i,camera:u,surfaceElevationKm:g?.surfaceElevationKm??0,derivedCloudLayers:fe.derivedCloudLayers,resolvedCloudSystem:fe.cloudSystem,onSetting:te,onCrowns:Mn,onCloudMode:ko,onCloudLayerChange:Wo,onCamera:Ce,onResetLook:$o,onClose:zl}),Pe.jsxs("footer",{className:"dock-area",children:[B==="export"&&Pe.jsx(hC,{resolutions:ne.resolutions,resolution:ne.resolution,qualities:ne.qualityOptions,quality:ne.quality,onResolution:ne.setResolution,onQuality:ne.setQuality,notice:ne.notice,support:ne.support,onSave:()=>void ne.save(),onSaveScreenView:()=>void ne.saveScreenView(),readout:ne.readout,onClose:zl}),Pe.jsxs("div",{className:"glass dock",children:[Pe.jsx(Bf,{label:"Landscape",options:Tx,value:i.landscape,thumbnails:re.landscapes,open:B==="landscape",onToggle:dl,onSelect:gn}),Pe.jsx("span",{className:"divider"}),Pe.jsx(Bf,{label:"Lighting",options:Rx,value:i.lighting,thumbnails:re.lightings,open:B==="lighting",note:"Changes sun position and light mood only.",onToggle:sl,onSelect:Se}),Pe.jsx("span",{className:"divider"}),Pe.jsxs("div",{className:"seed-group",children:[Pe.jsxs("div",{className:"seed",children:[Pe.jsx("label",{className:"picker-label",htmlFor:yr,children:"Seed"}),Pe.jsx("input",{id:yr,type:"number",inputMode:"numeric",min:0,max:99999,value:i.seed,onFocus:(_)=>_.target.select(),onChange:(_)=>J(Number(_.target.value)||0)})]}),Pe.jsx("button",{type:"button",className:"icon-button",title:"Random Earth location (N)","aria-label":"New Earth location",onClick:()=>J(vb()),children:Pe.jsx(Wm,{})})]}),Pe.jsx("span",{className:"divider"}),Pe.jsxs("div",{className:"coords-group",children:[Pe.jsx("span",{className:"picker-label",children:"Coordinates"}),Pe.jsx(pC,{coords:je,onChange:Qi})]}),Pe.jsx("span",{className:"divider"}),Pe.jsxs("button",{type:"button",className:`dock-button${B==="adjust"?" active":""}`,"aria-expanded":B==="adjust",onClick:Fl,children:[Pe.jsx(eC,{}),"Adjust"]})]}),Pe.jsx("p",{className:"attribution",children:"Elevation: AWS Terrain Tiles (Mapzen Terrarium) · Water: Natural Earth (Public Domain) · Stars: NASA/Goddard Space Flight Center Scientific Visualization Studio; Gaia DR2: ESA/Gaia/DPAC · Look: Cloud Lab (MIT)"})]})]}),ne.job&&Pe.jsx("div",{className:"export-overlay",children:Pe.jsxs("div",{className:"glass export-card",children:[Pe.jsxs("span",{children:["Rendering ",ne.job.label]}),Pe.jsx("div",{className:"progress",children:Pe.jsx("div",{style:{transform:`scaleX(${ne.job.progress})`}})}),Pe.jsxs("div",{className:"export-meta",children:[Pe.jsxs("span",{children:[Math.round(ne.job.progress*100),"%"]}),Pe.jsx("button",{type:"button",className:"text-button",onClick:ne.job.cancel,children:"Cancel"})]})]})}),W.state&&Pe.jsx(BC,{state:W.state,onClose:W.close}),ne.error&&Pe.jsx("div",{className:"export-overlay",onClick:ne.clearError,children:Pe.jsxs("div",{className:"glass export-card error",onClick:(_)=>_.stopPropagation(),children:[Pe.jsx("p",{children:ne.error}),Pe.jsxs("div",{className:"export-meta",children:[Pe.jsx("button",{type:"button",className:"text-button",onClick:()=>void ne.saveScreenView(),children:"Save the view on screen instead"}),Pe.jsx("button",{type:"button",className:"text-button",onClick:ne.clearError,children:"Close"})]})]})})]})}var FC=Te(Ft(),1),CC=document.getElementById("root");if(!CC)throw Error("Missing #root element.");mC.createRoot(CC).render(FC.jsx(EC,{}));

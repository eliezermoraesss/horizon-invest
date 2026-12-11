import { a as getServerFnById, i as TSS_SERVER_FUNCTION, r as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-DqSpEAUz.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/planos.functions-D9naKfBQ.js
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var simularPublico = createServerFn({ method: "POST" }).validator((input) => input).handler(createSsrRpc("7bbf753ea5f3a6019dd81a9118eb30e266f7fcdf55d5afbcd0df1673cd363bc7"));
var listarPlanos = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("a1ce90892b406adb4d5998cd439b6479ff6081c420215080597045a25e756c21"));
var obterPlano = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("86d24ece353a73a108072b5f02ce52cbf15f66d62da7f8bc5d8d8e15c335e2e9"));
var criarPlano = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("e7e25eb1bcdebf8a8873271c27b665968a2c94e08f8e35764a867b4dd08b939f"));
var excluirPlano = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("d2dec344402fc968fa50f61f4d5da7aa9ec6c7b40450ca9d30569773401d7af3"));
var salvarLancamento = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("d0607fd895dfe304e0ac62cc58c29f44e33f1405aba7fbdd0965bd57305affcc"));
var excluirLancamento = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("8ffeaf378e5bf3205d8bd8cc30126ba33465a71c6f0135b12e02778104a30f2d"));
var obterConta = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("780f81d27efb7f22c15d33f5fac0503579625faa260c84994351b41cb4b7f97d"));
var excluirConta = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("932fde1f73622759d2302468402adfe04aaea66db0ffa23f7ade8a0c6f8106b0"));
//#endregion
export { listarPlanos as a, salvarLancamento as c, excluirPlano as i, simularPublico as l, excluirConta as n, obterConta as o, excluirLancamento as r, obterPlano as s, criarPlano as t };

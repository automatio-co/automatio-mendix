// A stand-in for the Automatio API, for the tests.
import { createServer } from 'node:http'

const tasks = new Map()
let busy = 0
createServer(async (request, response) => {
	let text = ''
	for await (const part of request) text += part
	const answer = (code, body) => {
		response.writeHead(code, { 'content-type': 'application/json' })
		response.end(JSON.stringify(body))
	}
	console.log(request.method, request.url, text)
	if (request.headers.authorization !== 'Bearer good-key') return answer(401, { error: 'Invalid API key' })
	const body = text ? JSON.parse(text) : {}
	const path = request.url.replace('/api/v1/', '')
	if (path === 'me') return answer(200, { ok: true })
	if (path === 'agent') {
		if (!body.idempotencyKey) return answer(400, { error: 'idempotencyKey is required' })
		// The first two tries of this task find the service busy, the third works.
		if (body.goal === 'BUSY' && busy++ < 2) return answer(503, { error: 'Busy' })
		if (body.goal === 'BROKEN') return answer(422, { error: 'This key has no "Agent runs"', remedy: {} })
		if (![...tasks.values()].some((task) => task.key === body.idempotencyKey))
			tasks.set(`job-${tasks.size + 1}`, { key: body.idempotencyKey, goal: body.goal, looks: 0 })
		return answer(202, { jobId: `job-${tasks.size}`, status: 'running' })
	}
	if (path.startsWith('agent/')) {
		const task = tasks.get(path.slice(6))
		if (!task) return answer(404, { error: 'Job not found' })
		if (task.goal === 'SLOW' || ++task.looks < 2) return answer(200, { jobId: path.slice(6), status: 'running', result: null, creditsSpent: 1 })
		if (task.goal === 'ASK') return answer(200, { jobId: path.slice(6), status: 'awaiting_input', result: null, creditsSpent: 2 })
		return answer(200, { jobId: path.slice(6), status: 'completed', result: `Did: ${task.goal}`, creditsSpent: 12.5, conversationId: 'c' })
	}
	if (path === 'tools/web_search') {
		const results = body.query === 'nothing' ? [] : ['first', 'second'].map((title) => ({ title, url: `https://example.com/${title}`, description: body.query, content: '' }))
		return answer(200, { success: true, data: { query_used: body.query, total_results: results.length, results }, metadata: {}, automatio: { credits_charged: 1 } })
	}
	if (path === 'tools/web_read_url')
		return answer(200, { success: true, data: { url: body.url, title: 'Example Domain', content: '# Example', length: 9, published_time: 'x' }, images: [], automatio: { credits_charged: 1 } })
	answer(404, { error: 'Not found' })
}).listen(8099, '127.0.0.1')

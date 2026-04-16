import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { repoUrl } = await request.json()

    // Extract owner/repo from GitHub URL
    const match = repoUrl.match(/github\.com\/([^/]+)\/([^/]+)/)
    if (!match) {
      return NextResponse.json({ error: 'Invalid GitHub URL' }, { status: 400 })
    }

    const [, owner, repo] = match
    const repoName = repo.replace(/\.git$/, '')

    // Fetch repo info, file tree, README, and package.json in parallel
    const headers = { Accept: 'application/vnd.github.v3+json' }

    const [treeRes, readmeRes, pkgRes] = await Promise.all([
      fetch(`https://api.github.com/repos/${owner}/${repoName}/git/trees/HEAD?recursive=1`, { headers }),
      fetch(`https://api.github.com/repos/${owner}/${repoName}/readme`, { headers }),
      fetch(`https://raw.githubusercontent.com/${owner}/${repoName}/HEAD/package.json`),
    ])

    let fileTree = ''
    if (treeRes.ok) {
      const treeData = await treeRes.json()
      fileTree = (treeData.tree ?? [])
        .filter((f: { type: string }) => f.type === 'blob')
        .map((f: { path: string }) => f.path)
        .slice(0, 100)
        .join('\n')
    }

    let readme = ''
    if (readmeRes.ok) {
      const readmeData = await readmeRes.json()
      readme = Buffer.from(readmeData.content ?? '', 'base64').toString('utf-8').slice(0, 3000)
    }

    let packageJson = ''
    if (pkgRes.ok) {
      packageJson = (await pkgRes.text()).slice(0, 2000)
    }

    if (!fileTree && !readme) {
      return NextResponse.json({ error: 'Could not fetch repo data. Make sure it is a public repository.' }, { status: 400 })
    }

    const apiKey = process.env.ANTHROPIC_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'API key not configured' }, { status: 500 })
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: 'You are a vibe code judge. Analyze this repo and score it from 0-100 on how "vibe coded" it is. Criteria: Was it clearly built fast with AI? Does it have chaotic file naming? Is the README either nonexistent or way too polished? Are there massive single-file components? Is it deployed but barely works? Are dependencies wildly random? Give a score, a one-line verdict like "Pure vibes zero tests" or "Corporate energy disguised as indie", and 3 bullet points explaining the score. Keep it funny and relatable. Respond in JSON with fields: score (number), verdict (string), bullets (array of 3 strings).',
        messages: [
          {
            role: 'user',
            content: `Analyze this GitHub repo:\n\nFile tree:\n${fileTree}\n\nREADME:\n${readme}\n\npackage.json:\n${packageJson}`,
          },
        ],
      }),
    })

    if (!response.ok) {
      return NextResponse.json({ error: 'AI request failed' }, { status: 500 })
    }

    const data = await response.json()
    const text = data.content?.[0]?.text ?? '{}'

    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      return NextResponse.json({ error: 'Failed to parse response' }, { status: 500 })
    }

    const result = JSON.parse(jsonMatch[0])
    return NextResponse.json(result)
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Something went wrong' },
      { status: 500 }
    )
  }
}

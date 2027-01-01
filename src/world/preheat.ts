import type { WebGLRenderer } from 'three'

/**
 * Call after renderer.compile(). Three r180's compileAsync timer follows
 * material.currentProgram even after a scene is disposed. The atlas may be
 * left at any point, so only poll programs the renderer still owns. This is
 * speculative: a slow driver may finish on the normal draw path instead.
 */
export function programsReady(r: WebGLRenderer): Promise<boolean> {
  const gl = r.getContext()
  const ext = gl.getExtension('KHR_parallel_shader_compile')
  if (!ext) return Promise.resolve(false)
  const until = performance.now() + 2400
  return new Promise((resolve) => {
    const check = () => {
      if (gl.isContextLost() || performance.now() > until || !r.info.programs) return resolve(false)
      const loading = r.info.programs.some(
        ({ program }) => program && !gl.getProgramParameter(program, ext.COMPLETION_STATUS_KHR)
      )
      if (!loading) return resolve(true)
      window.setTimeout(check, 18)
    }
    check()
  })
}

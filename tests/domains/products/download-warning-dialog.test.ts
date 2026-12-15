import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import MacosDownloadWarningDialog from '~/domains/products/components/MacosDownloadWarningDialog.vue'

afterEach(() => {
  document.body.innerHTML = ''
})

describe('MacosDownloadWarningDialog', () => {
  it('renders on the body, above the page, and reports both answers', async () => {
    const wrapper = mount(MacosDownloadWarningDialog, {
      props: { title: 'Before you download', message: 'Right-click to open.' },
    })
    const dialog = document.body.querySelector('[role="dialog"]')
    expect(dialog?.parentElement).toBe(document.body)
    expect(dialog?.textContent).toContain('Right-click to open.')

    const [cancel, download] = dialog!.querySelectorAll('button')
    cancel!.click()
    download!.click()
    expect(wrapper.emitted('close')).toHaveLength(1)
    expect(wrapper.emitted('confirm')).toHaveLength(1)
    wrapper.unmount()
  })
})

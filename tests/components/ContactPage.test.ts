import { computed, defineComponent, h, onBeforeUnmount, reactive, ref, Suspense } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, expect, it, vi } from 'vitest'
import ContactPage from '~/pages/contact.vue'
import { contactPage } from '~/data/console-homepage'
import { useHomepageUi } from '~/composables/useHomepageUi'

vi.mock('~/composables/useHomepageConversion', () => ({ trackHomepageHref: vi.fn() }))

afterEach(() => {
  contactPage.directSubmissionEnabled = false
  vi.unstubAllGlobals()
})

async function renderContact(direct: boolean) {
  contactPage.directSubmissionEnabled = direct
  const globals = {
    computed, reactive, ref, onBeforeUnmount, useHomepageUi,
    useRuntimeConfig: () => ({ public: {} }),
    usePageSeo: vi.fn(),
    requirePortfolio: async () => ({ homepage: { contact: { links: [] } } }),
  }
  for (const [key, value] of Object.entries(globals)) vi.stubGlobal(key, value)
  const wrapper = mount(defineComponent({ render: () => h(Suspense, null, { default: () => h(ContactPage) }) }), {
    global: { stubs: { ConsolePage: { template: '<div><slot /></div>' } } },
  })
  await flushPromises()
  await wrapper.get('input[value="part-time"]').setValue()
  await wrapper.get('textarea').setValue('Join us for 15 hours?')
  return wrapper
}

it('offers a populated email draft while Directus is disabled', async () => {
  const wrapper = await renderContact(false)
  expect(wrapper.find('input[type="email"]').exists()).toBe(false)
  expect(wrapper.find('button[type="submit"]').exists()).toBe(false)
  const uri = new URL(wrapper.get('a').attributes('href')!)
  expect(uri.searchParams.get('subject')).toContain('Join my team part-time')
  expect(uri.searchParams.get('body')).toContain('Join us for 15 hours?')
  wrapper.unmount()
})

it('preserves failed messages and confirms only an acknowledged submission', async () => {
  const send = vi.fn().mockResolvedValueOnce(new Response('', { status: 503 })).mockResolvedValueOnce(Response.json({ ok: true }))
  vi.stubGlobal('fetch', send)
  const wrapper = await renderContact(true)
  await wrapper.get('input[type="email"]').setValue('client@example.com')
  await wrapper.get('form').trigger('submit')
  await flushPromises()
  expect(wrapper.get('[role="alert"]').text()).toContain('couldn’t confirm')
  expect(wrapper.get('textarea').element.value).toBe('Join us for 15 hours?')
  expect(JSON.parse(send.mock.calls[0]![1].body)).toMatchObject({
    topic: 'Join my team part-time', email: 'client@example.com', message: 'Join us for 15 hours?',
  })
  await wrapper.get('form').trigger('submit')
  await flushPromises()
  expect(wrapper.text()).toContain('Message received')
  wrapper.unmount()
})

import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AddTaskForm } from './AddTaskForm'

function renderForm() {
  const qc = new QueryClient()
  qc.setQueryData(['projects'], [])
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={qc}>{children}</QueryClientProvider>
  )
  const onAdd = vi.fn()
  render(<AddTaskForm onAdd={onAdd} onCancel={() => {}} />, { wrapper })
  return {
    onAdd,
    title: screen.getAllByRole('textbox')[0],
    notes: screen.getAllByRole('textbox')[1],
  }
}

describe('AddTaskForm', () => {
  it('submits with Ctrl+Enter from the description', async () => {
    const user = userEvent.setup()
    const { onAdd, notes } = renderForm()
    await user.keyboard('Buy milk')
    await user.click(notes)
    await user.keyboard('two litres{Control>}{Enter}{/Control}')
    expect(onAdd).toHaveBeenCalledTimes(1)
    expect(onAdd.mock.calls[0][0]).toMatchObject({ title: 'Buy milk', notes: 'two litres' })
  })

  it('submits with Cmd+Enter from the description', async () => {
    const user = userEvent.setup()
    const { onAdd, notes } = renderForm()
    await user.keyboard('Buy milk')
    await user.click(notes)
    await user.keyboard('{Meta>}{Enter}{/Meta}')
    expect(onAdd).toHaveBeenCalledTimes(1)
  })

  it('keeps plain Enter in the description as a newline', async () => {
    const user = userEvent.setup()
    const { onAdd, notes } = renderForm()
    await user.keyboard('Buy milk')
    await user.click(notes)
    await user.keyboard('one{Enter}two')
    expect(onAdd).not.toHaveBeenCalled()
    expect(notes).toHaveValue('one\ntwo')
  })

  it('submits once with Ctrl+Enter from the title', async () => {
    const user = userEvent.setup()
    const { onAdd } = renderForm()
    await user.keyboard('Buy milk{Control>}{Enter}{/Control}')
    expect(onAdd).toHaveBeenCalledTimes(1)
  })

  it('submits with plain Enter from the title', async () => {
    const user = userEvent.setup()
    const { onAdd } = renderForm()
    await user.keyboard('Buy milk{Enter}')
    expect(onAdd).toHaveBeenCalledTimes(1)
  })
})

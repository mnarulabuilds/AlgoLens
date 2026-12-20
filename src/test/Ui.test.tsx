import React, { useState } from "react"
import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import * as UI from "common/components/Ui"

describe("shared controls", () => {
  it("connects labels to fields and forwards refs and layout styles", async () => {
    const user = userEvent.setup()
    const ref = React.createRef<HTMLInputElement>()
    const { container } = render(
      <UI.Container>
        <UI.Row>
          <UI.Col xs={12} sm={6} md={3} lg={9} style={{ padding: 2 }}>
            <UI.Card>
              <UI.CardHeader>
                <UI.CardTitle>Settings</UI.CardTitle>
              </UI.CardHeader>
              <UI.CardBody>
                <UI.FormGroup>
                  <UI.Label for="speed">Speed</UI.Label>
                  <UI.InputGroup>
                    <UI.Input ref={ref} id="speed" />
                    <UI.InputGroupAddon>
                      <UI.InputGroupText>ms</UI.InputGroupText>
                    </UI.InputGroupAddon>
                  </UI.InputGroup>
                </UI.FormGroup>
              </UI.CardBody>
            </UI.Card>
          </UI.Col>
          <UI.Col>
            <UI.Label htmlFor="other">Other</UI.Label>
            <UI.Input id="other" />
          </UI.Col>
        </UI.Row>
      </UI.Container>
    )
    expect(screen.getByRole("heading", { name: "Settings" })).toBeVisible()
    expect(container.querySelector("[style]")).toHaveStyle({
      padding: "2px",
      "--col-sm": "50%",
    })
    await user.click(screen.getByText("Speed"))
    expect(ref.current).toHaveFocus()
    expect(screen.getByLabelText("Other")).not.toHaveFocus()
  })

  it("only renders active alerts and keeps non-submit actions safe inside forms", async () => {
    const user = userEvent.setup()
    const toggle = vi.fn()
    render(
      <form>
        <UI.Alert isOpen={false}>Hidden</UI.Alert>
        <UI.Alert toggle={toggle}>Saved</UI.Alert>
        <UI.Button primary outline>
          Reset
        </UI.Button>
        <UI.Button type="submit">Save</UI.Button>
      </form>
    )
    expect(screen.getByRole("alert")).toHaveTextContent("Saved")
    expect(screen.getByText("Reset")).toHaveAttribute("type", "button")
    expect(screen.getByText("Save")).toHaveAttribute("type", "submit")
    await user.click(screen.getByRole("button", { name: "Close" }))
    expect(toggle).toHaveBeenCalledOnce()
  })

  it("exposes dropdown state and supports closing with Escape", async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    function Dropdown() {
      const [open, setOpen] = useState(false)
      return (
        <UI.InputGroupButtonDropdown
          isOpen={open}
          toggle={() => setOpen(!open)}
        >
          <UI.DropdownToggle caret onClick={onClick}>
            Options
          </UI.DropdownToggle>
          <UI.DropdownMenu>
            <UI.DropdownItem>First</UI.DropdownItem>
            <UI.DropdownItem divider />
            <UI.DropdownItem disabled>Last</UI.DropdownItem>
          </UI.DropdownMenu>
        </UI.InputGroupButtonDropdown>
      )
    }
    render(<Dropdown />)
    const trigger = screen.getByRole("button", { name: "Options" })
    expect(trigger).toHaveAttribute("aria-expanded", "false")
    await user.click(trigger)
    expect(onClick).toHaveBeenCalledOnce()
    expect(trigger).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByRole("separator")).toBeVisible()
    expect(screen.getByText("Last")).toBeDisabled()
    await user.tab()
    expect(screen.getByText("First")).toHaveFocus()
    await user.keyboard("{Escape}")
    expect(screen.queryByText("First")).toBeNull()
    expect(trigger).toHaveFocus()
  })
})

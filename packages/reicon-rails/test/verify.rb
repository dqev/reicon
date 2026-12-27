# frozen_string_literal: true

require "open3"
require "rexml/document"

PKG_DIR = File.expand_path("..", __dir__)

def assert(condition, message)
  return if condition

  warn "FAIL: #{message}"
  exit 1
end

def assert_equal(expected, actual, message)
  return if expected == actual

  warn "FAIL: #{message}\n  expected: #{expected.inspect}\n  actual:   #{actual.inspect}"
  exit 1
end

def check_no_duplicate_attrs(svg, label)
  open_tag = svg[/\A<svg\b[^>]*>/i]
  assert(!open_tag.nil?, "#{label}: missing opening <svg> tag")
  names = open_tag.scan(/\s+([a-zA-Z_:][a-zA-Z0-9_.:-]*)=/).flatten.map(&:downcase)
  dupes = names.select { |n| names.count(n) > 1 }.uniq
  assert(dupes.empty?, "#{label}: duplicate attributes found: #{dupes.join(', ')} in #{open_tag}")
  dupes
end

# 1. Syntax-check every .rb file in the gem
rb_files = Dir.glob(File.join(PKG_DIR, "{lib,test}", "**", "*.rb")).sort
assert(!rb_files.empty?, "Expected Ruby files under lib/ and test/")
rb_files.each do |file|
  stdout, stderr, status = Open3.capture3("ruby", "-c", file)
  assert(status.success?, "ruby -c failed for #{file}:\n#{stdout}#{stderr}")
end
puts "OK: syntax-checked #{rb_files.length} Ruby files"

# 2. Validate gemspec
gemspec_path = File.join(PKG_DIR, "reicon-rails.gemspec")
spec = nil
Dir.chdir(PKG_DIR) do
  spec = Gem::Specification.load(gemspec_path)
end
assert(!spec.nil?, "Failed to load reicon-rails.gemspec")
assert_equal("reicon-rails", spec.name, "gemspec name")
assert_equal("1.0.0", spec.version.to_s, "gemspec version")
assert_equal("MIT", spec.license, "gemspec license")
assert(spec.required_ruby_version.satisfied_by?(Gem::Version.new("2.6.0")), "gemspec must allow Ruby >= 2.6.0")
deps = spec.runtime_dependencies
assert_equal(1, deps.length, "Expected exactly 1 runtime dependency (railties)")
assert_equal("railties", deps[0].name, "Expected runtime dependency to be railties")
assert(deps[0].requirement.satisfied_by?(Gem::Version.new("6.1.0")), "railties requirement must allow 6.1")
svg_files_in_spec = spec.files.select { |f| f.start_with?("lib/reicon/rails/svg/") && f.end_with?(".svg") }
assert_equal(5334, svg_files_in_spec.length, "Expected 5334 SVGs in gemspec files")
assert(spec.files.include?("lib/reicon/rails.rb"), "gemspec must include lib/reicon/rails.rb")
assert(spec.files.include?("lib/reicon/rails/engine.rb"), "gemspec must include lib/reicon/rails/engine.rb")
assert(spec.files.include?("lib/reicon/rails/helper.rb"), "gemspec must include lib/reicon/rails/helper.rb")
assert(spec.files.include?("lib/reicon/rails/version.rb"), "gemspec must include lib/reicon/rails/version.rb")
assert(spec.files.include?("README.md"), "gemspec must include README.md")
puts "OK: validated gemspec (#{spec.files.length} files, #{svg_files_in_spec.length} SVGs)"

# 3. Load standalone entrypoint & helper
require_relative "../lib/reicon/rails"

class ViewContext
  include Reicon::Rails::Helper
end

view = ViewContext.new

# 4. Outline render (default and explicit string/symbol)
outline = view.reicon("home")
assert(outline.start_with?("<svg "), "outline must start with <svg ")
assert(outline.end_with?("</svg>"), "outline must end with </svg>")
assert(outline.include?('xmlns="http://www.w3.org/2000/svg"'), "outline missing xmlns")
assert(outline.include?('viewBox="0 0 24 24"'), "outline missing viewBox")
assert(outline.include?('fill="none"'), "outline missing fill=\"none\"")
assert(outline.include?('width="24"'), "outline missing default width")
assert(outline.include?('height="24"'), "outline missing default height")
assert(outline.include?('class="reicon"'), "outline missing class=\"reicon\"")
assert(outline.include?('aria-hidden="true"'), "outline missing aria-hidden=\"true\"")
check_no_duplicate_attrs(outline, "outline")
REXML::Document.new(outline)

outline_str_weight = view.reicon("home", weight: "Outline")
assert_equal(outline, outline_str_weight, "weight: 'Outline' should match default :outline")

# 5. Filled render (symbol and string)
filled = view.reicon("home", weight: :filled)
filled_str = view.reicon("home", weight: "Filled")
assert(filled.start_with?("<svg ") && filled.end_with?("</svg>"), "filled render malformed")
assert_equal(filled, filled_str, "weight: :filled and 'Filled' should match")
assert(filled != outline, "filled home should differ from outline home")
check_no_duplicate_attrs(filled, "filled")
REXML::Document.new(filled)

# 6. Fallback to outline when filled variant is missing (e.g. amazon logo)
amazon_outline = view.reicon("amazon", weight: :outline)
amazon_filled = view.reicon("amazon", weight: :filled)
assert(!amazon_outline.empty?, "amazon outline should exist")
assert_equal(amazon_outline, amazon_filled, "filled fallback should return outline when filled SVG missing")
check_no_duplicate_attrs(amazon_filled, "amazon fallback")
REXML::Document.new(amazon_filled)

# 7. Custom size, color, class, style, stroke_width, data-* attributes
custom = view.reicon(
  "arrow",
  size: 32,
  color: "#9B8AFB",
  stroke_width: 2,
  class: "w-8 h-8 text-primary",
  style: "margin-right:4px;",
  :"data-testid" => "nav-arrow",
  data: { controller: "tooltip" },
  aria: { label: "Arrow" }
)
assert(custom.include?('width="32"'), "custom width missing")
assert(custom.include?('height="32"'), "custom height missing")
assert(custom.include?('class="reicon w-8 h-8 text-primary"'), "merged class missing")
assert(custom.include?('style="color:#9B8AFB;margin-right:4px;"'), "merged style missing")
assert(custom.include?('stroke-width="2"'), "custom stroke-width missing")
assert(!custom.include?('stroke-width="1.5"'), "inner stroke-width should be updated")
assert(custom.include?('data-testid="nav-arrow"'), "data-testid missing")
assert(custom.include?('data-controller="tooltip"'), "nested data-controller missing")
assert(custom.include?('aria-label="Arrow"'), "nested aria-label missing")
check_no_duplicate_attrs(custom, "custom")
REXML::Document.new(custom)

# 8. Zero duplicate viewBox / fill when caller overrides them
override = view.reicon("home", viewBox: "0 0 32 32", fill: "currentColor", viewbox: "0 0 16 16")
check_no_duplicate_attrs(override, "override")
assert(override.include?('fill="currentColor"'), "fill override should take effect")
assert_equal(1, override[/\A<svg\b[^>]*>/i].scan(/viewbox=/i).length, "must have exactly one viewBox attr")
assert_equal(1, override[/\A<svg\b[^>]*>/i].scan(/\bfill=/i).length, "must have exactly one fill attr on <svg>")
REXML::Document.new(override)

# 9. XSS escaping + CSS injection neutralization + regex backreference safety
xss = view.reicon(
  "home",
  color: 'red;background:url(javascript:alert(1))"',
  class: '"><script>alert(1)</script>',
  style: '" onmouseover="alert(1)',
  title: 'Test \1 \& <script>alert("xss")</script>',
  :"data-raw" => "a'b\"c<d>&e"
)
assert(!xss.include?("<script>"), "XSS script tag leaked into output")
assert(!xss.include?('onmouseover="alert(1)'), "XSS event handler leaked into output")
assert(xss.include?("&lt;script&gt;"), "XSS angle brackets must be escaped")
assert(xss.include?("style=\"color:redbackground:url(javascript:alert(1))"), "color semicolons must be stripped")
assert(xss.include?('title="Test \1 \&amp; &lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;"'), "backreferences and HTML entities must be preserved/escaped safely")
assert(xss.include?('data-raw="a&#39;b&quot;c&lt;d&gt;&amp;e"'), "data-raw escaping failed")
check_no_duplicate_attrs(xss, "xss")

# 9b. Malicious attribute name injection dropped
bad_key = view.reicon("home", :'onclick="alert(1)" data-x' => "1")
assert(!bad_key.include?("onclick"), "malicious attribute name must be rejected")
check_no_duplicate_attrs(bad_key, "bad_key")

# 10. Path traversal blocked
assert_equal("", view.reicon("../../etc/passwd"), "traversal ../../etc/passwd must return empty string")
assert_equal("", view.reicon("../../../etc/hosts"), "traversal ../../../etc/hosts must return empty string")
assert_equal("", view.reicon("../home"), "traversal ../home must return empty string")
assert_equal("", view.reicon('..\\home'), "backslash traversal must return empty string")
assert_equal("", view.reicon("home\0"), "null byte traversal must return empty string")

# 11. Unknown icon & empty name return empty string
assert_equal("", view.reicon("definitely-does-not-exist-xyz"), "unknown icon must return empty string")
assert_equal("", view.reicon(""), "empty icon name must return empty string")
assert_equal("", view.reicon("!!!"), "only-invalid-chars icon name must return empty string")

# 12. Cache works (same frozen string returned / repeated lookup succeeds)
assert_equal(view.reicon("home"), view.reicon("home"), "cached render must be deterministic")

# 13. Engine file defines Engine when ::Rails::Engine is stubbed
module FakeRails
  class Engine
    def self.initializer(_name, &block)
      @initializers ||= []
      @initializers << block
    end

    def self.initializers
      @initializers || []
    end
  end
end

# 14. Optional html_safe integration check (simulated ActiveSupport SafeBuffer-like method)
class FakeSafeString < String
  attr_reader :marked_safe

  def html_safe
    @marked_safe = true
    self
  end
end

safe_helper = Class.new(ViewContext) do
  define_method(:mark_html_safe) do |str|
    super(FakeSafeString.new(str))
  end
end.new
safe_result = safe_helper.reicon("home")
assert(safe_result.marked_safe == true, "mark_html_safe should call html_safe when available")

# 15. Verify Engine wires ActiveSupport.on_load(:action_view)
Object.const_set(:Rails, FakeRails) unless defined?(::Rails)
module FakeActiveSupport
  def self.on_load(hook, &block)
    @hooks ||= {}
    @hooks[hook] = block
  end

  def self.hooks
    @hooks || {}
  end
end
Object.const_set(:ActiveSupport, FakeActiveSupport) unless defined?(::ActiveSupport)
require_relative "../lib/reicon/rails/engine"
assert(Reicon::Rails::Engine.ancestors.include?(::Rails::Engine), "Engine must inherit from ::Rails::Engine")
Reicon::Rails::Engine.initializers.each(&:call)
assert(FakeActiveSupport.hooks.key?(:action_view), "Engine must hook ActiveSupport.on_load(:action_view)")
fake_action_view = Class.new
fake_action_view.class_eval(&FakeActiveSupport.hooks[:action_view])
assert(fake_action_view.include?(Reicon::Rails::Helper), "on_load(:action_view) must include Reicon::Rails::Helper")

puts "reicon-rails verification PASSED (all helper, security, caching, engine, and gemspec checks)"

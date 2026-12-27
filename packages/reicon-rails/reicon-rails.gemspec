# frozen_string_literal: true

require_relative "lib/reicon/rails/version"

Gem::Specification.new do |spec|
  spec.name = "reicon-rails"
  spec.version = Reicon::Rails::VERSION
  spec.authors = ["Dev Chauhan"]
  spec.email = ["dev@devc.in"]

  spec.summary = "Official Reicon SVG icon helper for Ruby on Rails"
  spec.description = "Official Reicon helper for Ruby on Rails with 2,700+ handcrafted Outline and Filled SVG icons (5,300+ SVGs). Zero runtime dependencies beyond railties."
  spec.homepage = "https://reicon.dev"
  spec.license = "MIT"
  spec.required_ruby_version = ">= 2.6.0"

  spec.metadata = {
    "homepage_uri" => spec.homepage,
    "source_code_uri" => "https://github.com/dqev/reicon-rails",
    "bug_tracker_uri" => "https://github.com/dqev/reicon-rails/issues"
  }

  spec.files = Dir.glob([
    "lib/**/*.rb",
    "lib/reicon/rails/svg/*.svg",
    "README.md",
    "reicon-rails.gemspec"
  ]).select { |path| File.file?(path) }.sort

  spec.require_paths = ["lib"]

  spec.add_dependency "railties", ">= 6.1"
end
